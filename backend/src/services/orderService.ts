import crypto from "crypto";
import { db, OrderWithDetails } from "../db/store.js";
import { PaymentMethod, ShippingAddressSnapshot } from "../db/types.js";
import { AppError } from "../middleware/errorHandler.js";
import { enqueueFulfilmentJob } from "../queue/fulfilmentQueue.js";
import { logger } from "../config/logger.js";
import {
  computeDevGatewaySignature,
  createGatewayPaymentOrder,
  issueGatewayRefund,
  verifyGatewayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from "./paymentService.js";
import { calculateCouponDiscountPaise, calculateOrderTotals } from "./pricing.js";
import { processOrderFulfilmentJob, syncOrderFulfilmentFromProvider } from "./fulfilmentService.js";

function generateOrderNumber(): string {
  const d = new Date();
  const datePart = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(
    d.getUTCDate()
  ).padStart(2, "0")}`;
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `KR-${datePart}-${rand}`;
}

export interface CheckoutInput {
  userId?: string | null;
  sessionId?: string | null;
  idempotencyKey: string;
  paymentMethod: PaymentMethod;
  couponCode?: string | null;
  notes?: string | null;
  shippingAddress: ShippingAddressSnapshot;
  directItem?: {
    variantId: string;
    quantity: number;
  };
}

export async function createCheckoutOrder(input: CheckoutInput) {
  // 1. Idempotency check
  const existingOrder = await db.findOrderByIdempotencyKey(input.idempotencyKey);
  if (existingOrder) {
    const payment = existingOrder.payments[0];
    return {
      order: existingOrder,
      paymentSession: {
        provider: payment.provider,
        mode: payment.provider === "razorpay" ? ("razorpay" as const) : ("dev_test_gateway" as const),
        gatewayOrderId: payment.gatewayOrderId,
        amountPaise: payment.amountPaise,
        currency: payment.currency,
        keyId: process.env.RAZORPAY_KEY_ID || null,
      },
    };
  }

  // 2. Resolve line items from direct Buy Now item OR active cart
  let clearCartId: string | undefined;
  const resolvedItems: Array<{
    variantId: string;
    productName: string;
    productSlug: string;
    sku: string;
    size: string;
    colorName: string;
    colorHex: string;
    imageUrl: string | null;
    unitPricePaise: number;
    quantity: number;
    totalPricePaise: number;
  }> = [];

  if (input.directItem) {
    const variant = await db.findVariantById(input.directItem.variantId);
    if (!variant || !variant.isActive || !variant.product.isActive) {
      throw new AppError(404, "VARIANT_NOT_FOUND", "Product variant is unavailable");
    }
    const qty = Math.max(1, Math.min(20, input.directItem.quantity));
    resolvedItems.push({
      variantId: variant.id,
      productName: variant.product.name,
      productSlug: variant.product.slug,
      sku: variant.sku,
      size: variant.size,
      colorName: variant.colorName,
      colorHex: variant.colorHex,
      imageUrl: variant.product.images[0] ?? null,
      unitPricePaise: variant.pricePaise,
      quantity: qty,
      totalPricePaise: variant.pricePaise * qty,
    });
  } else {
    const cart = await db.getOrCreateCart({
      userId: input.userId ?? null,
      sessionId: input.sessionId ?? null,
    });
    if (cart.items.length === 0) {
      throw new AppError(400, "EMPTY_CART", "Your cart is empty");
    }
    clearCartId = cart.id;
    for (const ci of cart.items) {
      if (!ci.variant.isActive || !ci.variant.product.isActive) {
        throw new AppError(400, "ITEM_UNAVAILABLE", `${ci.variant.product.name} is no longer available`);
      }
      resolvedItems.push({
        variantId: ci.variantId,
        productName: ci.variant.product.name,
        productSlug: ci.variant.product.slug,
        sku: ci.variant.sku,
        size: ci.variant.size,
        colorName: ci.variant.colorName,
        colorHex: ci.variant.colorHex,
        imageUrl: ci.variant.product.images[0] ?? null,
        unitPricePaise: ci.variant.pricePaise,
        quantity: ci.quantity,
        totalPricePaise: ci.variant.pricePaise * ci.quantity,
      });
    }
    if (!input.couponCode && cart.couponCode) {
      input.couponCode = cart.couponCode;
    }
  }

  // 3. Authoritative server-side pricing & coupon validation
  const subtotalPaise = resolvedItems.reduce((sum, item) => sum + item.totalPricePaise, 0);
  const coupon = input.couponCode ? await db.findCouponByCode(input.couponCode) : null;
  if (input.couponCode && !coupon) {
    throw new AppError(400, "INVALID_COUPON", "Invalid coupon code");
  }
  if (coupon) {
    const check = calculateCouponDiscountPaise(coupon, subtotalPaise);
    if (!check.valid) {
      throw new AppError(400, "COUPON_INELIGIBLE", check.reason ?? "Coupon cannot be applied");
    }
  }

  const totals = calculateOrderTotals(subtotalPaise, coupon);
  const orderNumber = generateOrderNumber();

  // 4. Create Razorpay / Dev Test payment order
  const gatewayOrder = await createGatewayPaymentOrder({
    orderNumber,
    amountPaise: totals.totalPaise,
    method: input.paymentMethod,
  });

  // 5. Persist Order + OrderItems + Payment transactionally
  const order = await db.createOrderWithPayment({
    orderNumber,
    userId: input.userId ?? null,
    customerEmail: input.shippingAddress.email.trim().toLowerCase(),
    customerPhone: input.shippingAddress.phone.trim(),
    customerName: input.shippingAddress.fullName.trim(),
    shippingAddress: input.shippingAddress,
    subtotalPaise: totals.subtotalPaise,
    shippingPaise: totals.shippingPaise,
    discountPaise: totals.discountPaise,
    taxPaise: totals.taxPaise,
    totalPaise: totals.totalPaise,
    couponId: coupon?.id ?? null,
    couponCode: coupon?.code ?? null,
    idempotencyKey: input.idempotencyKey,
    notes: input.notes?.trim() || null,
    items: resolvedItems,
    payment: {
      provider: gatewayOrder.provider,
      method: input.paymentMethod,
      amountPaise: totals.totalPaise,
      gatewayOrderId: gatewayOrder.gatewayOrderId,
    },
    clearCartId,
  });

  return {
    order,
    paymentSession: {
      provider: gatewayOrder.provider,
      mode: gatewayOrder.mode,
      gatewayOrderId: gatewayOrder.gatewayOrderId,
      amountPaise: totals.totalPaise,
      currency: "INR",
      keyId: gatewayOrder.keyId,
    },
  };
}

export async function verifyAndConfirmPayment(input: {
  gatewayOrderId: string;
  gatewayPaymentId: string;
  gatewaySignature: string;
  triggerSyncFulfilment?: boolean;
}) {
  const payment = await db.findPaymentByGatewayOrderId(input.gatewayOrderId);
  if (!payment) {
    throw new AppError(404, "PAYMENT_NOT_FOUND", "Payment session not found");
  }

  // Idempotent return if already captured
  if (payment.status === "CAPTURED") {
    const order = await db.findOrderById(payment.orderId);
    return { order, alreadyConfirmed: true };
  }

  const validSignature = verifyGatewayPaymentSignature({
    provider: payment.provider,
    gatewayOrderId: input.gatewayOrderId,
    gatewayPaymentId: input.gatewayPaymentId,
    gatewaySignature: input.gatewaySignature,
  });

  if (!validSignature) {
    await db.updatePayment(payment.id, {
      status: "FAILED",
      failureReason: "Invalid payment signature",
    });
    await db.updateOrderStatus(payment.orderId, "PAYMENT_FAILED");
    throw new AppError(400, "INVALID_SIGNATURE", "Payment signature verification failed");
  }

  await db.updatePayment(payment.id, {
    status: "CAPTURED",
    gatewayPaymentId: input.gatewayPaymentId,
    gatewaySignature: input.gatewaySignature,
    verifiedAt: new Date(),
  });

  const existingOrder = await db.findOrderById(payment.orderId);
  if (existingOrder?.couponId) {
    await db.incrementCouponUsage(existingOrder.couponId);
  }

  await db.updateOrderStatus(payment.orderId, "CONFIRMED", new Date());

  // Enqueue POD fulfilment job (await deterministically in test suite)
  if (input.triggerSyncFulfilment || process.env.NODE_ENV === "test") {
    await processOrderFulfilmentJob(payment.orderId);
  } else {
    await enqueueFulfilmentJob(payment.orderId);
  }

  const confirmedOrder = await db.findOrderById(payment.orderId);
  return { order: confirmedOrder, alreadyConfirmed: false };
}

export async function simulateDevPaymentAndConfirm(gatewayOrderId: string) {
  const payment = await db.findPaymentByGatewayOrderId(gatewayOrderId);
  if (!payment) {
    throw new AppError(404, "PAYMENT_NOT_FOUND", "Payment session not found");
  }
  if (payment.provider !== "dev_test_gateway") {
    throw new AppError(
      400,
      "LIVE_GATEWAY_REQUIRED",
      "Dev test verification is disabled when live Razorpay gateway is active"
    );
  }
  const devPaymentId = `pay_dev_${crypto.randomBytes(6).toString("hex")}`;
  const signature = computeDevGatewaySignature(gatewayOrderId, devPaymentId);
  return verifyAndConfirmPayment({
    gatewayOrderId,
    gatewayPaymentId: devPaymentId,
    gatewaySignature: signature,
    triggerSyncFulfilment: true,
  });
}

export async function processRazorpayWebhook(rawBody: string, signatureHeader: string) {
  const validSig = verifyRazorpayWebhookSignature(rawBody, signatureHeader);
  const payload = JSON.parse(rawBody) as {
    event?: string;
    payload?: {
      payment?: {
        entity?: { id?: string; order_id?: string; status?: string; error_description?: string };
      };
    };
  };

  const eventType = payload.event ?? "unknown";
  const paymentEntity = payload.payload?.payment?.entity;
  const eventId = `${eventType}:${paymentEntity?.id ?? crypto.createHash("sha256").update(rawBody).digest("hex")}`;

  const { event, alreadyProcessed } = await db.recordWebhookEvent({
    provider: "razorpay",
    eventId,
    eventType,
    signatureValid: validSig,
    payload: payload as Record<string, unknown>,
    processed: false,
    processedAt: null,
    errorMessage: null,
  });

  if (!validSig) {
    await db.markWebhookProcessed(event.id, "Invalid webhook signature");
    throw new AppError(401, "INVALID_WEBHOOK_SIGNATURE", "Webhook signature verification failed");
  }

  if (alreadyProcessed) {
    return { status: "already_processed" };
  }

  try {
    if (eventType === "payment.captured" && paymentEntity?.order_id && paymentEntity.id) {
      const payment = await db.findPaymentByGatewayOrderId(paymentEntity.order_id);
      if (payment && payment.status !== "CAPTURED") {
        await db.updatePayment(payment.id, {
          status: "CAPTURED",
          gatewayPaymentId: paymentEntity.id,
          verifiedAt: new Date(),
          rawPayload: payload as Record<string, unknown>,
        });
        await db.updateOrderStatus(payment.orderId, "CONFIRMED", new Date());
        await enqueueFulfilmentJob(payment.orderId);
      }
    } else if (eventType === "payment.failed" && paymentEntity?.order_id) {
      const payment = await db.findPaymentByGatewayOrderId(paymentEntity.order_id);
      if (payment && payment.status !== "CAPTURED") {
        await db.updatePayment(payment.id, {
          status: "FAILED",
          failureReason: paymentEntity.error_description ?? "Payment failed",
        });
        await db.updateOrderStatus(payment.orderId, "PAYMENT_FAILED");
      }
    }
    await db.markWebhookProcessed(event.id);
    return { status: "processed" };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Webhook processing error";
    await db.markWebhookProcessed(event.id, msg);
    logger.error("Razorpay webhook processing failed", { eventId, error: msg });
    throw err;
  }
}

export function buildVerifiedTrackingTimeline(order: OrderWithDetails) {
  const paymentCaptured = order.payments.some((p) => p.status === "CAPTURED");
  const ful = order.fulfilment;
  const shipment = order.shipments[0] ?? null;

  const milestones = [
    {
      key: "ORDER_CONFIRMED",
      label: "Order confirmed",
      completed: Boolean(order.confirmedAt) || [
        "CONFIRMED",
        "SENT_TO_PRODUCTION",
        "PRODUCTION_ACCEPTED",
        "SHIPPED",
        "IN_TRANSIT",
        "DELIVERED",
      ].includes(order.status),
      timestamp: order.confirmedAt?.toISOString() ?? null,
    },
    {
      key: "PAYMENT_CONFIRMED",
      label: "Payment confirmed",
      completed: paymentCaptured,
      timestamp: order.payments.find((p) => p.status === "CAPTURED")?.verifiedAt?.toISOString() ?? null,
    },
    {
      key: "SENT_TO_PRODUCTION",
      label: "Sent to production",
      completed: Boolean(ful?.submittedAt) || [
        "SENT_TO_PRODUCTION",
        "PRODUCTION_ACCEPTED",
        "SHIPPED",
        "IN_TRANSIT",
        "DELIVERED",
      ].includes(order.status),
      timestamp: ful?.submittedAt?.toISOString() ?? null,
    },
    {
      key: "PRODUCTION_ACCEPTED",
      label: "Production accepted",
      completed: Boolean(ful?.acceptedAt) || [
        "PRODUCTION_ACCEPTED",
        "SHIPPED",
        "IN_TRANSIT",
        "DELIVERED",
      ].includes(order.status),
      timestamp: ful?.acceptedAt?.toISOString() ?? null,
    },
    {
      key: "SHIPPED",
      label: "Shipped",
      completed: Boolean(shipment?.shippedAt) || ["SHIPPED", "IN_TRANSIT", "DELIVERED"].includes(order.status),
      timestamp: shipment?.shippedAt?.toISOString() ?? null,
    },
    {
      key: "IN_TRANSIT",
      label: "In transit",
      completed: ["IN_TRANSIT", "DELIVERED"].includes(order.status),
      timestamp: null,
    },
    {
      key: "DELIVERED",
      label: "Delivered",
      completed: Boolean(shipment?.deliveredAt) || order.status === "DELIVERED",
      timestamp: shipment?.deliveredAt?.toISOString() ?? null,
    },
  ];

  return {
    orderNumber: order.orderNumber,
    status: order.status,
    provider: ful?.provider ?? null,
    isSimulatedFulfilment: ful?.isSimulated ?? false,
    externalOrderId: ful?.externalOrderId ?? null,
    fulfilmentError: ful?.lastError ?? null,
    milestones,
    shipment,
  };
}

export async function getOrderTrackingPublic(orderNumber: string, emailOrPhone: string) {
  const order = await db.findOrderByNumber(orderNumber.trim());
  if (!order) {
    throw new AppError(404, "ORDER_NOT_FOUND", "Order not found");
  }

  const normalized = emailOrPhone.trim().toLowerCase();
  const phoneDigits = order.customerPhone.replace(/\D/g, "").slice(-10);
  const inputDigits = normalized.replace(/\D/g, "").slice(-10);

  if (
    order.customerEmail.toLowerCase() !== normalized &&
    (!inputDigits || phoneDigits !== inputDigits)
  ) {
    throw new AppError(403, "VERIFICATION_FAILED", "Email or phone does not match this order");
  }

  return {
    order,
    tracking: buildVerifiedTrackingTimeline(order),
  };
}

export async function createCustomerReturnRequest(input: {
  orderId: string;
  userId: string;
  type: "RETURN" | "REPLACEMENT";
  reason: string;
  details?: string;
}) {
  const order = await db.findOrderById(input.orderId);
  if (!order || order.userId !== input.userId) {
    throw new AppError(404, "ORDER_NOT_FOUND", "Order not found");
  }

  if (!["DELIVERED", "SHIPPED", "IN_TRANSIT", "PRODUCTION_ACCEPTED", "SENT_TO_PRODUCTION"].includes(order.status)) {
    throw new AppError(
      400,
      "RETURN_INELIGIBLE",
      "Return or replacement requests can only be created for confirmed orders"
    );
  }

  const returnReq = await db.createReturnRequest({
    orderId: order.id,
    userId: input.userId,
    type: input.type,
    status: "REQUESTED",
    reason: input.reason.trim(),
    details: input.details?.trim() || null,
    adminNotes: null,
  });

  await db.updateOrderStatus(order.id, "RETURN_REQUESTED");
  return returnReq;
}

export async function processOrderRefund(input: {
  orderId: string;
  amountPaise?: number;
  reason: string;
}) {
  const order = await db.findOrderById(input.orderId);
  if (!order) throw new AppError(404, "ORDER_NOT_FOUND", "Order not found");

  const capturedPayment = order.payments.find((p) => p.status === "CAPTURED");
  if (!capturedPayment) {
    throw new AppError(400, "NO_CAPTURED_PAYMENT", "Order has no captured payment to refund");
  }

  const refundAmount = input.amountPaise ?? capturedPayment.amountPaise;
  if (refundAmount <= 0 || refundAmount > capturedPayment.amountPaise) {
    throw new AppError(400, "INVALID_REFUND_AMOUNT", "Refund amount exceeds captured payment");
  }

  const gatewayRes = await issueGatewayRefund({
    provider: capturedPayment.provider,
    gatewayPaymentId: capturedPayment.gatewayPaymentId,
    amountPaise: refundAmount,
    reason: input.reason,
  });

  const refund = await db.createRefund({
    orderId: order.id,
    paymentId: capturedPayment.id,
    amountPaise: refundAmount,
    reason: input.reason.trim(),
    status: "PROCESSED",
    gatewayRefundId: gatewayRes.gatewayRefundId,
    processedAt: new Date(),
  });

  await db.updatePayment(capturedPayment.id, {
    status: refundAmount === capturedPayment.amountPaise ? "REFUNDED" : "PARTIALLY_REFUNDED",
  });
  await db.updateOrderStatus(order.id, "REFUNDED");

  return refund;
}

export { syncOrderFulfilmentFromProvider };
