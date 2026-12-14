import crypto from "crypto";
import { env } from "../../config/env.js";
import { logger } from "../../config/logger.js";
import {
  PODCreateOrderRequest,
  PODCreateOrderResult,
  PODOrderLineItem,
  PODProvider,
  PODShippingAddress,
  PODStatusSyncResult,
  PODValidationResult,
} from "./PODProvider.js";

/**
 * Qikink Open API Provider Adapter.
 *
 * Integration Verification Note:
 * Inspected https://server.qikink.com/doc/api/ (Swagger UI OpenAPI v3 spec "Qikink v1.0").
 * That public Swagger specification covers Qikink's creator-store platform endpoints
 * (e.g. GET /api/addresses/postal-code/{pincode}, POST /api/auth/login, etc.), whereas
 * direct Merchant Fulfillment Open API credentials (QIKINK_CLIENT_ID / QIKINK_CLIENT_SECRET)
 * and merchant-specific order-push contract require active Qikink merchant API onboarding.
 *
 * Per strict integration rules:
 * - No Qikink fulfilment endpoints or request fields are invented here.
 * - Live order submission throws an explicit configuration/integration error unless
 *   valid merchant credentials are supplied and verified against Qikink merchant docs.
 */
export class QikinkProvider implements PODProvider {
  public readonly name = "qikink";
  public readonly isSimulated = false;

  public get integrationStatus(): "LIVE_CONFIGURED" | "UNCONFIGURED" {
    return env.QIKINK_CLIENT_ID && env.QIKINK_CLIENT_SECRET
      ? "LIVE_CONFIGURED"
      : "UNCONFIGURED";
  }

  async validateAddress(address: PODShippingAddress): Promise<PODValidationResult> {
    if (!/^[1-9][0-9]{5}$/.test(address.pincode.trim())) {
      return { valid: false, reason: "Invalid 6-digit Indian pincode" };
    }

    // Verified public endpoint from https://server.qikink.com/doc/api/ :
    // GET /api/addresses/postal-code/{pincode}
    if (env.QIKINK_CLIENT_ID && env.QIKINK_BASE_URL) {
      try {
        const res = await fetch(
          `${env.QIKINK_BASE_URL}/api/addresses/postal-code/${encodeURIComponent(address.pincode)}`,
          { method: "GET", signal: AbortSignal.timeout(5000) }
        );
        logger.info("Qikink postal-code lookup executed", {
          pincode: address.pincode,
          httpStatus: res.status,
        });
      } catch (err) {
        logger.warn("Qikink postal-code lookup unreachable; falling back to structural validation", {
          error: err instanceof Error ? err.message : "unknown",
        });
      }
    }

    return { valid: true };
  }

  async validateSkuMapping(item: PODOrderLineItem): Promise<PODValidationResult> {
    if (!item.externalSku || item.externalSku.trim().length === 0) {
      return {
        valid: false,
        reason: `Variant SKU ${item.internalSku} has no mapped Qikink SKU`,
      };
    }
    return { valid: true };
  }

  async createOrder(_payload: PODCreateOrderRequest): Promise<PODCreateOrderResult> {
    if (!env.QIKINK_CLIENT_ID || !env.QIKINK_CLIENT_SECRET) {
      throw new Error(
        "QIKINK_UNCONFIGURED: QIKINK_CLIENT_ID and QIKINK_CLIENT_SECRET are not set. " +
          "Set POD_PROVIDER=mock_qikink for development or configure verified Qikink Merchant Open API credentials."
      );
    }

    // Official Merchant Open API fulfilment endpoint & payload schema must be verified
    // with Qikink merchant onboarding documentation before enabling live factory pushes.
    throw new Error(
      "QIKINK_MERCHANT_API_PENDING_VERIFICATION: Live Qikink merchant order submission endpoint " +
        "and payload schema must be bound from your Qikink merchant API onboarding kit."
    );
  }

  async syncOrderStatus(_externalOrderId: string): Promise<PODStatusSyncResult> {
    throw new Error(
      "QIKINK_MERCHANT_API_PENDING_VERIFICATION: Live Qikink status sync requires merchant API onboarding credentials."
    );
  }

  verifyWebhookSignature(rawBody: string, signatureHeader: string): boolean {
    if (!env.QIKINK_WEBHOOK_SECRET || !signatureHeader) {
      return false;
    }
    const expected = crypto
      .createHmac("sha256", env.QIKINK_WEBHOOK_SECRET)
      .update(rawBody)
      .digest("hex");

    try {
      return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
    } catch {
      return false;
    }
  }
}
