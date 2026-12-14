import crypto from "crypto";
import Razorpay from "razorpay";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { PaymentMethod } from "../db/types.js";

const DEV_GATEWAY_SIGNING_SECRET = "dev-test-gateway-hmac-secret-not-for-prod";

export function isLiveRazorpayConfigured(): boolean {
  return Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
}

function getRazorpayClient(): Razorpay | null {
  if (!isLiveRazorpayConfigured()) return null;
  return new Razorpay({
    key_id: env.RAZORPAY_KEY_ID,
    key_secret: env.RAZORPAY_KEY_SECRET,
  });
}

export async function createGatewayPaymentOrder(input: {
  orderNumber: string;
  amountPaise: number;
  method: PaymentMethod;
}): Promise<{
  provider: string;
  gatewayOrderId: string;
  keyId: string | null;
  mode: "razorpay" | "dev_test_gateway";
}> {
  const client = getRazorpayClient();
  if (client) {
    const rzpOrder = await client.orders.create({
      amount: input.amountPaise,
      currency: "INR",
      receipt: input.orderNumber,
      notes: { orderNumber: input.orderNumber },
    });

    return {
      provider: "razorpay",
      gatewayOrderId: rzpOrder.id,
      keyId: env.RAZORPAY_KEY_ID,
      mode: "razorpay",
    };
  }

  if (env.NODE_ENV === "production") {
    throw new Error("RAZORPAY_CREDENTIALS_MISSING: Live Razorpay keys are required in production");
  }

  const gatewayOrderId = `order_dev_${crypto.randomBytes(8).toString("hex")}`;
  logger.warn("Razorpay keys not configured; created DEV_TEST_GATEWAY payment order", {
    orderNumber: input.orderNumber,
    gatewayOrderId,
  });

  return {
    provider: "dev_test_gateway",
    gatewayOrderId,
    keyId: null,
    mode: "dev_test_gateway",
  };
}

export function computeDevGatewaySignature(gatewayOrderId: string, gatewayPaymentId: string): string {
  return crypto
    .createHmac("sha256", DEV_GATEWAY_SIGNING_SECRET)
    .update(`${gatewayOrderId}|${gatewayPaymentId}`)
    .digest("hex");
}

export function verifyGatewayPaymentSignature(params: {
  provider: string;
  gatewayOrderId: string;
  gatewayPaymentId: string;
  gatewaySignature: string;
}): boolean {
  const secret =
    params.provider === "razorpay" ? env.RAZORPAY_KEY_SECRET : DEV_GATEWAY_SIGNING_SECRET;

  if (!secret || !params.gatewaySignature) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${params.gatewayOrderId}|${params.gatewayPaymentId}`)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(params.gatewaySignature));
  } catch {
    return false;
  }
}

export function verifyRazorpayWebhookSignature(rawBody: string, signatureHeader: string): boolean {
  if (!env.RAZORPAY_WEBHOOK_SECRET || !signatureHeader) return false;
  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
  } catch {
    return false;
  }
}

export async function issueGatewayRefund(params: {
  provider: string;
  gatewayPaymentId: string | null;
  amountPaise: number;
  reason: string;
}): Promise<{ gatewayRefundId: string; simulated: boolean }> {
  const client = getRazorpayClient();
  if (client && params.provider === "razorpay" && params.gatewayPaymentId) {
    const res = await client.payments.refund(params.gatewayPaymentId, {
      amount: params.amountPaise,
      notes: { reason: params.reason },
    });
    return { gatewayRefundId: res.id, simulated: false };
  }

  return {
    gatewayRefundId: `rfnd_dev_${crypto.randomBytes(6).toString("hex")}`,
    simulated: true,
  };
}
