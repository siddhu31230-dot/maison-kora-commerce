export type UserRole = "CUSTOMER" | "ADMIN";

export interface User {
  id: string;
  email: string;
  phone: string | null;
  name: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface Address {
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
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface PODMapping {
  id: string;
  variantId: string;
  provider: string;
  externalProductId: string | null;
  externalSku: string;
  externalPrintTypeId: string | null;
  isActive: boolean;
}

export interface ProductVariant {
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
  podMappings?: PODMapping[];
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  city: string | null;
  rating: number;
  title: string;
  comment: string;
  isVerified: boolean;
  isDemoData: boolean;
  createdAt: string;
}

export interface Product {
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
  category: Category;
  variants: ProductVariant[];
  reviews: Review[];
}

export interface CartItem {
  id: string;
  variantId: string;
  quantity: number;
  unitPricePaise: number;
  lineTotalPaise: number;
  sku: string;
  size: string;
  colorName: string;
  colorHex: string;
  product: {
    id: string;
    name: string;
    slug: string;
    image: string | null;
  };
}

export interface Cart {
  id: string;
  sessionId: string | null;
  couponCode: string | null;
  items: CartItem[];
  summary: {
    subtotalPaise: number;
    shippingPaise: number;
    discountPaise: number;
    taxPaise: number;
    totalPaise: number;
    freeShippingThresholdPaise: number;
    amountToFreeShippingPaise: number;
    itemCount: number;
  };
}

export interface TrackingMilestone {
  key: string;
  label: string;
  completed: boolean;
  timestamp: string | null;
}

export interface Shipment {
  id: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl: string | null;
  status: string;
  estimatedDelivery: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  events: Array<{ status: string; location: string; timestamp: string; note: string }>;
}

export interface OrderTracking {
  orderNumber: string;
  status: string;
  provider: string | null;
  isSimulatedFulfilment: boolean;
  externalOrderId: string | null;
  fulfilmentError: string | null;
  milestones: TrackingMilestone[];
  shipment: Shipment | null;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerEmail: string;
  customerPhone: string;
  customerName: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    email: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  status: string;
  subtotalPaise: number;
  shippingPaise: number;
  discountPaise: number;
  taxPaise: number;
  totalPaise: number;
  couponCode: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    productSlug: string;
    sku: string;
    size: string;
    colorName: string;
    imageUrl: string | null;
    unitPricePaise: number;
    quantity: number;
    totalPricePaise: number;
  }>;
  payments: Array<{
    id: string;
    provider: string;
    method: string;
    status: string;
    amountPaise: number;
    gatewayOrderId: string;
    gatewayPaymentId: string | null;
  }>;
  fulfilment: {
    id: string;
    provider: string;
    isSimulated: boolean;
    status: string;
    externalOrderId: string | null;
    externalReference: string | null;
    lastError: string | null;
    attempts: Array<{
      id: string;
      attemptNumber: number;
      success: boolean;
      errorMessage: string | null;
      createdAt: string;
    }>;
  } | null;
  shipments: Shipment[];
  tracking?: OrderTracking;
}
