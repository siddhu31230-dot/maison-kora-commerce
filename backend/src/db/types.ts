export type UserRole = "CUSTOMER" | "ADMIN";

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAYMENT_FAILED"
  | "CONFIRMED"
  | "SENT_TO_PRODUCTION"
  | "PRODUCTION_ACCEPTED"
  | "FULFILMENT_FAILED"
  | "SHIPPED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURN_REQUESTED"
  | "REFUNDED";

export type PaymentStatus =
  | "CREATED"
  | "AUTHORIZED"
  | "CAPTURED"
  | "FAILED"
  | "REFUNDED"
  | "PARTIALLY_REFUNDED";

export type PaymentMethod =
  | "RAZORPAY_UPI"
  | "RAZORPAY_CARD"
  | "RAZORPAY_NETBANKING"
  | "DEV_TEST_GATEWAY";

export type FulfilmentStatus =
  | "QUEUED"
  | "VALIDATING"
  | "SUBMITTED"
  | "PRODUCTION_ACCEPTED"
  | "FAILED"
  | "SHIPPED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "CANCELLED";

export type ShipmentStatus =
  | "LABEL_CREATED"
  | "SHIPPED"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "RETURN_TO_ORIGIN";

export type ReturnType = "RETURN" | "REPLACEMENT";
export type ReturnStatus = "REQUESTED" | "APPROVED" | "REJECTED" | "COMPLETED";
export type RefundStatus = "PENDING" | "PROCESSED" | "FAILED";
export type DiscountType = "PERCENTAGE" | "FLAT_PAISE";

export interface UserRecord {
  id: string;
  email: string;
  phone: string | null;
  name: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AddressRecord {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductRecord {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  subtitle: string | null;
  description: string;
  fabricDetails: string | null;
  careInstructions: string | null;
  basePricePaise: number;
  compareAtPaise: number | null;
  images: string[];
  tags: string[];
  collection: string | null;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestseller: boolean;
  isActive: boolean;
  isDemoData: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductVariantRecord {
  id: string;
  productId: string;
  sku: string;
  size: string;
  colorName: string;
  colorHex: string;
  pricePaise: number;
  stockStatus: string;
  isActive: boolean;
  weightGrams: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface DesignRecord {
  id: string;
  productId: string;
  name: string;
  artworkUrl: string;
  printType: string;
  placement: string;
  widthMm: number | null;
  heightMm: number | null;
  dpi: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PODMappingRecord {
  id: string;
  variantId: string;
  designId: string | null;
  provider: string;
  externalProductId: string | null;
  externalSku: string;
  externalPrintTypeId: string | null;
  isActive: boolean;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartRecord {
  id: string;
  userId: string | null;
  sessionId: string | null;
  couponCode: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItemRecord {
  id: string;
  cartId: string;
  variantId: string;
  quantity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CouponRecord {
  id: string;
  code: string;
  description: string | null;
  discountType: DiscountType;
  discountValue: number;
  minOrderPaise: number;
  maxDiscountPaise: number | null;
  usageLimit: number | null;
  usedCount: number;
  startsAt: Date | null;
  expiresAt: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ShippingAddressSnapshot {
  fullName: string;
  phone: string;
  email: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerEmail: string;
  customerPhone: string;
  customerName: string;
  shippingAddress: ShippingAddressSnapshot;
  status: OrderStatus;
  currency: string;
  subtotalPaise: number;
  shippingPaise: number;
  discountPaise: number;
  taxPaise: number;
  totalPaise: number;
  couponId: string | null;
  couponCode: string | null;
  idempotencyKey: string;
  notes: string | null;
  confirmedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItemRecord {
  id: string;
  orderId: string;
  variantId: string | null;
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
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  provider: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amountPaise: number;
  currency: string;
  gatewayOrderId: string;
  gatewayPaymentId: string | null;
  gatewaySignature: string | null;
  verifiedAt: Date | null;
  failureReason: string | null;
  rawPayload: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface FulfilmentRecord {
  id: string;
  orderId: string;
  provider: string;
  isSimulated: boolean;
  status: FulfilmentStatus;
  externalOrderId: string | null;
  externalReference: string | null;
  lastError: string | null;
  submittedAt: Date | null;
  acceptedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface FulfilmentAttemptRecord {
  id: string;
  fulfilmentId: string;
  attemptNumber: number;
  provider: string;
  requestPayload: Record<string, unknown> | null;
  responseBody: Record<string, unknown> | null;
  httpStatus: number | null;
  success: boolean;
  errorMessage: string | null;
  durationMs: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ShipmentCheckpoint {
  status: string;
  location: string;
  timestamp: string;
  note: string;
}

export interface ShipmentRecord {
  id: string;
  orderId: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl: string | null;
  status: ShipmentStatus;
  estimatedDelivery: Date | null;
  shippedAt: Date | null;
  deliveredAt: Date | null;
  events: ShipmentCheckpoint[];
  createdAt: Date;
  updatedAt: Date;
}

export interface WebhookEventRecord {
  id: string;
  provider: string;
  eventId: string;
  eventType: string;
  signatureValid: boolean;
  payload: Record<string, unknown>;
  processed: boolean;
  processedAt: Date | null;
  errorMessage: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReturnRequestRecord {
  id: string;
  orderId: string;
  userId: string;
  type: ReturnType;
  status: ReturnStatus;
  reason: string;
  details: string | null;
  adminNotes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface RefundRecord {
  id: string;
  orderId: string;
  paymentId: string;
  amountPaise: number;
  reason: string;
  status: RefundStatus;
  gatewayRefundId: string | null;
  processedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewRecord {
  id: string;
  productId: string;
  userId: string | null;
  authorName: string;
  city: string | null;
  rating: number;
  title: string;
  comment: string;
  isVerified: boolean;
  isDemoData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewsletterSubscriberRecord {
  id: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}
