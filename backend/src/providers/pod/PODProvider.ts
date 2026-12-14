export interface PODShippingAddress {
  fullName: string;
  phone: string;
  email: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface PODOrderLineItem {
  internalSku: string;
  externalSku: string;
  externalProductId?: string | null;
  externalPrintTypeId?: string | null;
  quantity: number;
  unitPricePaise: number;
  productName: string;
  size: string;
  colorName: string;
}

export interface PODCreateOrderRequest {
  orderId: string;
  orderNumber: string;
  idempotencyKey: string;
  shippingAddress: PODShippingAddress;
  items: PODOrderLineItem[];
  totalPaise: number;
}

export type PODNormalizedStatus =
  | "SENT_TO_PRODUCTION"
  | "PRODUCTION_ACCEPTED"
  | "SHIPPED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "FAILED"
  | "CANCELLED";

export interface PODTrackingCheckpoint {
  status: string;
  location: string;
  timestamp: string;
  note: string;
}

export interface PODCreateOrderResult {
  provider: string;
  isSimulated: boolean;
  externalOrderId: string;
  externalReference: string;
  status: PODNormalizedStatus;
  httpStatus: number;
  requestPayload: Record<string, unknown>;
  responseBody: Record<string, unknown>;
}

export interface PODStatusSyncResult {
  provider: string;
  isSimulated: boolean;
  externalOrderId: string;
  status: PODNormalizedStatus;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  estimatedDelivery?: string;
  checkpoints: PODTrackingCheckpoint[];
  rawResponse: Record<string, unknown>;
}

export interface PODValidationResult {
  valid: boolean;
  reason?: string;
}

export interface PODProvider {
  readonly name: string;
  readonly isSimulated: boolean;
  readonly integrationStatus: "LIVE_CONFIGURED" | "MOCK_DEVELOPMENT" | "UNCONFIGURED";

  validateAddress(address: PODShippingAddress): Promise<PODValidationResult>;
  validateSkuMapping(item: PODOrderLineItem): Promise<PODValidationResult>;
  createOrder(payload: PODCreateOrderRequest): Promise<PODCreateOrderResult>;
  syncOrderStatus(externalOrderId: string): Promise<PODStatusSyncResult>;
  verifyWebhookSignature?(rawBody: string, signatureHeader: string): boolean;
}
