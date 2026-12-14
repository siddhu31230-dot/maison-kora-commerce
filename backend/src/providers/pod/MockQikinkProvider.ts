import {
  PODCreateOrderRequest,
  PODCreateOrderResult,
  PODProvider,
  PODShippingAddress,
  PODOrderLineItem,
  PODStatusSyncResult,
  PODValidationResult,
} from "./PODProvider.js";

/**
 * Development / Testing POD Provider.
 *
 * IMPORTANT:
 * This provider runs locally in development & test environments when live
 * Qikink Merchant Open API credentials or verified merchant fulfilment endpoints
 * are not configured. It NEVER pretends an order was sent to Qikink's live
 * factory: every record explicitly stores `provider: "mock_qikink"` and
 * `isSimulated: true`.
 */
export class MockQikinkProvider implements PODProvider {
  public readonly name = "mock_qikink";
  public readonly isSimulated = true;
  public readonly integrationStatus = "MOCK_DEVELOPMENT" as const;

  private readonly simulatedOrders = new Map<
    string,
    {
      createdAtMs: number;
      orderNumber: string;
      stageIndex: number;
    }
  >();

  async validateAddress(address: PODShippingAddress): Promise<PODValidationResult> {
    if (!/^[1-9][0-9]{5}$/.test(address.pincode.trim())) {
      return { valid: false, reason: "Invalid 6-digit Indian pincode" };
    }
    if (!/^[6-9][0-9]{9}$/.test(address.phone.replace(/\D/g, "").slice(-10))) {
      return { valid: false, reason: "Invalid 10-digit Indian mobile number" };
    }
    if (!address.line1.trim() || !address.city.trim() || !address.state.trim()) {
      return { valid: false, reason: "Incomplete shipping address" };
    }
    return { valid: true };
  }

  async validateSkuMapping(item: PODOrderLineItem): Promise<PODValidationResult> {
    if (!item.externalSku || item.externalSku.trim().length < 3) {
      return {
        valid: false,
        reason: `Missing Qikink SKU mapping for internal SKU ${item.internalSku}`,
      };
    }
    if (item.externalSku.toUpperCase().includes("FAIL")) {
      return {
        valid: false,
        reason: `Simulated SKU rejection for ${item.externalSku}`,
      };
    }
    return { valid: true };
  }

  async createOrder(payload: PODCreateOrderRequest): Promise<PODCreateOrderResult> {
    // Allow explicit deterministic failure test via special pincode 999999 or FAIL sku
    if (payload.shippingAddress.pincode === "999999") {
      throw new Error("MOCK_QIKINK_SERVICEABILITY_ERROR: Pincode 999999 flagged unserviceable in test");
    }

    const externalOrderId = `MOCK-QK-${payload.orderNumber}`;
    const externalReference = `SIM-${payload.idempotencyKey.slice(0, 12).toUpperCase()}`;

    this.simulatedOrders.set(externalOrderId, {
      createdAtMs: Date.now(),
      orderNumber: payload.orderNumber,
      stageIndex: 0,
    });

    const requestPayload = {
      mode: "MOCK_DEVELOPMENT",
      orderReference: payload.orderNumber,
      recipient: {
        name: payload.shippingAddress.fullName,
        pincode: payload.shippingAddress.pincode,
        city: payload.shippingAddress.city,
        state: payload.shippingAddress.state,
      },
      items: payload.items.map((i) => ({
        internalSku: i.internalSku,
        mappedExternalSku: i.externalSku,
        quantity: i.quantity,
      })),
    };

    const responseBody = {
      simulated: true,
      warning: "Development Mock Provider only — NOT transmitted to live Qikink API.",
      externalOrderId,
      externalReference,
      acceptedAt: new Date().toISOString(),
    };

    return {
      provider: this.name,
      isSimulated: true,
      externalOrderId,
      externalReference,
      status: "SENT_TO_PRODUCTION",
      httpStatus: 202,
      requestPayload,
      responseBody,
    };
  }

  async syncOrderStatus(externalOrderId: string): Promise<PODStatusSyncResult> {
    const existing = this.simulatedOrders.get(externalOrderId);
    const nextStage = existing ? Math.min(existing.stageIndex + 1, 4) : 1;
    if (existing) {
      existing.stageIndex = nextStage;
    }

    const now = new Date().toISOString();
    const eta = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString();

    if (nextStage <= 1) {
      return {
        provider: this.name,
        isSimulated: true,
        externalOrderId,
        status: "PRODUCTION_ACCEPTED",
        checkpoints: [
          {
            status: "PRODUCTION_ACCEPTED",
            location: "Mock Print Studio (Dev)",
            timestamp: now,
            note: "Simulated print-on-demand production accepted in development mode",
          },
        ],
        rawResponse: { simulated: true, stage: "PRODUCTION_ACCEPTED" },
      };
    }

    if (nextStage === 2) {
      return {
        provider: this.name,
        isSimulated: true,
        externalOrderId,
        status: "SHIPPED",
        carrier: "Mock Delhivery Surface",
        trackingNumber: `MOCKAWB${externalOrderId.replace(/[^A-Z0-9]/g, "").slice(-8)}`,
        trackingUrl: "https://example.invalid/mock-tracking",
        estimatedDelivery: eta,
        checkpoints: [
          {
            status: "PRODUCTION_ACCEPTED",
            location: "Mock Print Studio (Dev)",
            timestamp: now,
            note: "Simulated garment print & QC complete",
          },
          {
            status: "SHIPPED",
            location: "Tiruppur Hub (Simulated)",
            timestamp: now,
            note: "Simulated carrier pickup scan",
          },
        ],
        rawResponse: { simulated: true, stage: "SHIPPED" },
      };
    }

    if (nextStage === 3) {
      return {
        provider: this.name,
        isSimulated: true,
        externalOrderId,
        status: "IN_TRANSIT",
        carrier: "Mock Delhivery Surface",
        trackingNumber: `MOCKAWB${externalOrderId.replace(/[^A-Z0-9]/g, "").slice(-8)}`,
        trackingUrl: "https://example.invalid/mock-tracking",
        estimatedDelivery: eta,
        checkpoints: [
          {
            status: "SHIPPED",
            location: "Tiruppur Hub (Simulated)",
            timestamp: now,
            note: "Simulated dispatch",
          },
          {
            status: "IN_TRANSIT",
            location: "Bengaluru Linehaul (Simulated)",
            timestamp: now,
            note: "Simulated linehaul transit scan",
          },
        ],
        rawResponse: { simulated: true, stage: "IN_TRANSIT" },
      };
    }

    return {
      provider: this.name,
      isSimulated: true,
      externalOrderId,
      status: "DELIVERED",
      carrier: "Mock Delhivery Surface",
      trackingNumber: `MOCKAWB${externalOrderId.replace(/[^A-Z0-9]/g, "").slice(-8)}`,
      trackingUrl: "https://example.invalid/mock-tracking",
      estimatedDelivery: eta,
      checkpoints: [
        {
          status: "DELIVERED",
          location: "Customer City (Simulated)",
          timestamp: now,
          note: "Simulated delivery confirmation",
        },
      ],
      rawResponse: { simulated: true, stage: "DELIVERED" },
    };
  }
}
