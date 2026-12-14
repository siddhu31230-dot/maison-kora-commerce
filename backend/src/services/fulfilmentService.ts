import { logger } from "../config/logger.js";
import { db } from "../db/store.js";
import { OrderStatus, ShipmentStatus } from "../db/types.js";
import { getActivePODProvider, getPODProviderByName } from "../providers/pod/index.js";
import { PODNormalizedStatus, PODOrderLineItem } from "../providers/pod/PODProvider.js";

function mapPODStatusToOrderStatus(status: PODNormalizedStatus): OrderStatus {
  switch (status) {
    case "SENT_TO_PRODUCTION":
      return "SENT_TO_PRODUCTION";
    case "PRODUCTION_ACCEPTED":
      return "PRODUCTION_ACCEPTED";
    case "SHIPPED":
      return "SHIPPED";
    case "IN_TRANSIT":
      return "IN_TRANSIT";
    case "DELIVERED":
      return "DELIVERED";
    case "CANCELLED":
      return "CANCELLED";
    case "FAILED":
    default:
      return "FULFILMENT_FAILED";
  }
}

function mapPODStatusToShipmentStatus(status: PODNormalizedStatus): ShipmentStatus {
  switch (status) {
    case "SHIPPED":
      return "SHIPPED";
    case "IN_TRANSIT":
      return "IN_TRANSIT";
    case "DELIVERED":
      return "DELIVERED";
    default:
      return "LABEL_CREATED";
  }
}

const inFlightFulfilments = new Map<
  string,
  Promise<{ success: boolean; status: string; error?: string }>
>();

export function processOrderFulfilmentJob(orderId: string): Promise<{
  success: boolean;
  status: string;
  error?: string;
}> {
  const activeRun = inFlightFulfilments.get(orderId);
  if (activeRun) {
    return activeRun;
  }

  const run = executeOrderFulfilmentJob(orderId).finally(() => {
    inFlightFulfilments.delete(orderId);
  });
  inFlightFulfilments.set(orderId, run);
  return run;
}

async function executeOrderFulfilmentJob(orderId: string): Promise<{
  success: boolean;
  status: string;
  error?: string;
}> {
  const order = await db.findOrderById(orderId);
  if (!order) {
    return { success: false, status: "ORDER_NOT_FOUND", error: "Order not found" };
  }

  // Only confirmed/paid orders can ever be sent to POD fulfilment
  const hasCapturedPayment = order.payments.some((p) => p.status === "CAPTURED");
  if (!hasCapturedPayment) {
    return {
      success: false,
      status: "PAYMENT_NOT_VERIFIED",
      error: "Cannot fulfil order without verified captured payment",
    };
  }

  const provider = getActivePODProvider();
  const fulfilment = await db.getOrCreateFulfilment(
    order.id,
    provider.name,
    provider.isSimulated
  );

  // Idempotency guard: never re-submit an order already accepted/submitted/validating
  if (
    fulfilment.status === "VALIDATING" ||
    (fulfilment.externalOrderId &&
      ["SUBMITTED", "PRODUCTION_ACCEPTED", "SHIPPED", "IN_TRANSIT", "DELIVERED"].includes(
        fulfilment.status
      ))
  ) {
    return { success: true, status: fulfilment.status };
  }

  await db.updateFulfilment(fulfilment.id, { status: "VALIDATING", lastError: null });

  const existingAttempts = await db.listFulfilmentAttempts(fulfilment.id);
  const attemptNumber = existingAttempts.length + 1;
  const startedAt = Date.now();

  try {
    // 1. Validate shipping address via POD provider adapter
    const addrCheck = await provider.validateAddress(order.shippingAddress);
    if (!addrCheck.valid) {
      throw new Error(addrCheck.reason || "Address validation failed");
    }

    // 2. Resolve and validate Qikink / POD SKU mapping for every line item
    const podItems: PODOrderLineItem[] = [];
    for (const item of order.items) {
      if (!item.variantId) {
        throw new Error(`Order item ${item.sku} is missing variant reference`);
      }
      const variant = await db.findVariantById(item.variantId);
      if (!variant) {
        throw new Error(`Variant ${item.variantId} no longer exists`);
      }
      const mapping =
        variant.podMappings.find(
          (m) => m.isActive && (m.provider === "qikink" || m.provider === provider.name)
        ) ?? null;

      if (!mapping) {
        throw new Error(`No active POD SKU mapping found for ${item.sku}`);
      }

      const lineItem: PODOrderLineItem = {
        internalSku: item.sku,
        externalSku: mapping.externalSku,
        externalProductId: mapping.externalProductId,
        externalPrintTypeId: mapping.externalPrintTypeId,
        quantity: item.quantity,
        unitPricePaise: item.unitPricePaise,
        productName: item.productName,
        size: item.size,
        colorName: item.colorName,
      };

      const skuCheck = await provider.validateSkuMapping(lineItem);
      if (!skuCheck.valid) {
        throw new Error(skuCheck.reason || `Invalid POD SKU mapping for ${item.sku}`);
      }

      podItems.push(lineItem);
    }

    // 3. Submit order to active POD provider
    const result = await provider.createOrder({
      orderId: order.id,
      orderNumber: order.orderNumber,
      idempotencyKey: order.idempotencyKey,
      shippingAddress: order.shippingAddress,
      items: podItems,
      totalPaise: order.totalPaise,
    });

    await db.createFulfilmentAttempt({
      fulfilmentId: fulfilment.id,
      attemptNumber,
      provider: result.provider,
      requestPayload: result.requestPayload,
      responseBody: result.responseBody,
      httpStatus: result.httpStatus,
      success: true,
      errorMessage: null,
      durationMs: Date.now() - startedAt,
    });

    await db.updateFulfilment(fulfilment.id, {
      provider: result.provider,
      isSimulated: result.isSimulated,
      status: "SUBMITTED",
      externalOrderId: result.externalOrderId,
      externalReference: result.externalReference,
      lastError: null,
      submittedAt: new Date(),
    });

    await db.updateOrderStatus(order.id, "SENT_TO_PRODUCTION");

    logger.info("Order submitted to POD provider", {
      orderNumber: order.orderNumber,
      provider: result.provider,
      isSimulated: result.isSimulated,
      externalOrderId: result.externalOrderId,
    });

    return { success: true, status: "SENT_TO_PRODUCTION" };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Fulfilment submission failed";

    await db.createFulfilmentAttempt({
      fulfilmentId: fulfilment.id,
      attemptNumber,
      provider: provider.name,
      requestPayload: { orderNumber: order.orderNumber },
      responseBody: null,
      httpStatus: null,
      success: false,
      errorMessage: message,
      durationMs: Date.now() - startedAt,
    });

    await db.updateFulfilment(fulfilment.id, {
      status: "FAILED",
      lastError: message,
    });

    await db.updateOrderStatus(order.id, "FULFILMENT_FAILED");

    logger.error("POD fulfilment attempt failed", {
      orderNumber: order.orderNumber,
      attemptNumber,
      provider: provider.name,
      error: message,
    });

    return { success: false, status: "FULFILMENT_FAILED", error: message };
  }
}

export async function syncOrderFulfilmentFromProvider(orderId: string) {
  const order = await db.findOrderById(orderId);
  if (!order || !order.fulfilment || !order.fulfilment.externalOrderId) {
    throw new Error("Order has not been submitted to a POD provider yet");
  }

  const provider = getPODProviderByName(order.fulfilment.provider);
  const sync = await provider.syncOrderStatus(order.fulfilment.externalOrderId);

  const nextOrderStatus = mapPODStatusToOrderStatus(sync.status);
  await db.updateFulfilment(order.fulfilment.id, {
    status:
      sync.status === "SENT_TO_PRODUCTION"
        ? "SUBMITTED"
        : sync.status,
    ...(sync.status === "PRODUCTION_ACCEPTED" && !order.fulfilment.acceptedAt
      ? { acceptedAt: new Date() }
      : {}),
  });

  await db.updateOrderStatus(order.id, nextOrderStatus);

  if (sync.trackingNumber && sync.carrier) {
    await db.upsertShipment(order.id, {
      carrier: sync.carrier,
      trackingNumber: sync.trackingNumber,
      trackingUrl: sync.trackingUrl ?? null,
      status: mapPODStatusToShipmentStatus(sync.status),
      estimatedDelivery: sync.estimatedDelivery ? new Date(sync.estimatedDelivery) : null,
      shippedAt: ["SHIPPED", "IN_TRANSIT", "DELIVERED"].includes(sync.status)
        ? new Date()
        : null,
      deliveredAt: sync.status === "DELIVERED" ? new Date() : null,
      events: sync.checkpoints,
    });
  }

  return db.findOrderById(order.id);
}
