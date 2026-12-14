import crypto from "crypto";
import { Prisma } from "@prisma/client";
import { env } from "../config/env.js";
import { getPrismaClient } from "./prismaClient.js";
import { buildSeedSnapshot } from "./seedData.js";
import {
  AddressRecord,
  CartItemRecord,
  CartRecord,
  CategoryRecord,
  CouponRecord,
  DesignRecord,
  FulfilmentAttemptRecord,
  FulfilmentRecord,
  NewsletterSubscriberRecord,
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  PODMappingRecord,
  PaymentRecord,
  ProductRecord,
  ProductVariantRecord,
  RefundRecord,
  ReturnRequestRecord,
  ReviewRecord,
  ShipmentRecord,
  ShippingAddressSnapshot,
  UserRecord,
  WebhookEventRecord,
} from "./types.js";

function cuidLike(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

export interface ProductWithDetails extends ProductRecord {
  category: CategoryRecord;
  variants: (ProductVariantRecord & { podMappings: PODMappingRecord[] })[];
  reviews: ReviewRecord[];
}

export interface CartWithItems extends CartRecord {
  items: (CartItemRecord & {
    variant: ProductVariantRecord & {
      product: ProductRecord;
    };
  })[];
}

export interface OrderWithDetails extends OrderRecord {
  items: OrderItemRecord[];
  payments: PaymentRecord[];
  fulfilment: (FulfilmentRecord & { attempts: FulfilmentAttemptRecord[] }) | null;
  shipments: ShipmentRecord[];
  returnRequests: ReturnRequestRecord[];
  refunds: RefundRecord[];
}

export interface CreateOrderTransactionInput {
  orderNumber: string;
  userId: string | null;
  customerEmail: string;
  customerPhone: string;
  customerName: string;
  shippingAddress: ShippingAddressSnapshot;
  subtotalPaise: number;
  shippingPaise: number;
  discountPaise: number;
  taxPaise: number;
  totalPaise: number;
  couponId: string | null;
  couponCode: string | null;
  idempotencyKey: string;
  notes: string | null;
  items: Array<{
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
  }>;
  payment: {
    provider: string;
    method: PaymentRecord["method"];
    amountPaise: number;
    gatewayOrderId: string;
  };
  clearCartId?: string;
}

export interface DataStore {
  // Users & Addresses
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<UserRecord | null>;
  listUsers(): Promise<UserRecord[]>;
  createUser(input: Omit<UserRecord, "id" | "createdAt" | "updatedAt">): Promise<UserRecord>;
  updateUser(id: string, patch: Partial<Pick<UserRecord, "name" | "phone" | "isActive">>): Promise<UserRecord | null>;

  listAddressesByUser(userId: string): Promise<AddressRecord[]>;
  createAddress(input: Omit<AddressRecord, "id" | "createdAt" | "updatedAt">): Promise<AddressRecord>;
  deleteAddress(userId: string, addressId: string): Promise<boolean>;

  // Categories & Products
  listCategories(includeInactive?: boolean): Promise<CategoryRecord[]>;
  createCategory(input: Omit<CategoryRecord, "id" | "createdAt" | "updatedAt">): Promise<CategoryRecord>;
  updateCategory(id: string, patch: Partial<CategoryRecord>): Promise<CategoryRecord | null>;
  listProducts(includeInactive?: boolean): Promise<ProductWithDetails[]>;
  findProductBySlug(slug: string, includeInactive?: boolean): Promise<ProductWithDetails | null>;
  findProductById(id: string): Promise<ProductWithDetails | null>;
  createProduct(input: Omit<ProductRecord, "id" | "createdAt" | "updatedAt">): Promise<ProductRecord>;
  updateProduct(id: string, patch: Partial<ProductRecord>): Promise<ProductRecord | null>;
  findVariantById(id: string): Promise<(ProductVariantRecord & { product: ProductRecord; podMappings: PODMappingRecord[] }) | null>;
  createVariant(input: Omit<ProductVariantRecord, "id" | "createdAt" | "updatedAt">): Promise<ProductVariantRecord>;
  updateVariant(id: string, patch: Partial<ProductVariantRecord>): Promise<ProductVariantRecord | null>;
  upsertPODMapping(input: {
    variantId: string;
    provider: string;
    externalProductId?: string | null;
    externalSku: string;
    externalPrintTypeId?: string | null;
    isActive?: boolean;
  }): Promise<PODMappingRecord>;

  // Coupons
  findCouponByCode(code: string): Promise<CouponRecord | null>;
  listCoupons(): Promise<CouponRecord[]>;
  createCoupon(input: Omit<CouponRecord, "id" | "usedCount" | "createdAt" | "updatedAt">): Promise<CouponRecord>;
  updateCoupon(id: string, patch: Partial<CouponRecord>): Promise<CouponRecord | null>;
  incrementCouponUsage(couponId: string): Promise<void>;

  // Cart
  getOrCreateCart(params: { userId?: string | null; sessionId?: string | null }): Promise<CartWithItems>;
  upsertCartItem(cartId: string, variantId: string, quantity: number): Promise<CartWithItems>;
  removeCartItem(cartId: string, itemId: string): Promise<CartWithItems>;
  clearCart(cartId: string): Promise<void>;
  setCartCoupon(cartId: string, couponCode: string | null): Promise<CartWithItems>;
  mergeSessionCartToUser(sessionId: string, userId: string): Promise<void>;

  // Orders & Payments (Transactional)
  findOrderByIdempotencyKey(idempotencyKey: string): Promise<OrderWithDetails | null>;
  findOrderById(orderId: string): Promise<OrderWithDetails | null>;
  findOrderByNumber(orderNumber: string): Promise<OrderWithDetails | null>;
  listOrders(filter?: { userId?: string; status?: OrderStatus }): Promise<OrderWithDetails[]>;
  createOrderWithPayment(input: CreateOrderTransactionInput): Promise<OrderWithDetails>;
  updateOrderStatus(orderId: string, status: OrderStatus, confirmedAt?: Date): Promise<OrderRecord | null>;

  findPaymentByGatewayOrderId(gatewayOrderId: string): Promise<PaymentRecord | null>;
  findPaymentById(paymentId: string): Promise<PaymentRecord | null>;
  updatePayment(id: string, patch: Partial<PaymentRecord>): Promise<PaymentRecord | null>;

  // Fulfilment & Shipments
  getOrCreateFulfilment(orderId: string, provider: string, isSimulated: boolean): Promise<FulfilmentRecord>;
  updateFulfilment(id: string, patch: Partial<FulfilmentRecord>): Promise<FulfilmentRecord | null>;
  createFulfilmentAttempt(
    input: Omit<FulfilmentAttemptRecord, "id" | "createdAt" | "updatedAt">
  ): Promise<FulfilmentAttemptRecord>;
  listFulfilmentAttempts(fulfilmentId: string): Promise<FulfilmentAttemptRecord[]>;

  upsertShipment(
    orderId: string,
    input: Omit<ShipmentRecord, "id" | "orderId" | "createdAt" | "updatedAt">
  ): Promise<ShipmentRecord>;

  // Webhooks
  recordWebhookEvent(
    input: Omit<WebhookEventRecord, "id" | "createdAt" | "updatedAt">
  ): Promise<{ event: WebhookEventRecord; alreadyProcessed: boolean }>;
  markWebhookProcessed(id: string, errorMessage?: string | null): Promise<void>;

  // Returns & Refunds
  createReturnRequest(input: Omit<ReturnRequestRecord, "id" | "createdAt" | "updatedAt">): Promise<ReturnRequestRecord>;
  listReturns(userId?: string): Promise<ReturnRequestRecord[]>;
  updateReturnRequest(id: string, patch: Partial<ReturnRequestRecord>): Promise<ReturnRequestRecord | null>;

  createRefund(input: Omit<RefundRecord, "id" | "createdAt" | "updatedAt">): Promise<RefundRecord>;
  updateRefund(id: string, patch: Partial<RefundRecord>): Promise<RefundRecord | null>;
  listRefunds(): Promise<RefundRecord[]>;

  // Newsletter & Reviews
  subscribeNewsletter(email: string): Promise<NewsletterSubscriberRecord>;
  listNewsletterSubscribers(): Promise<NewsletterSubscriberRecord[]>;
  createReview(input: Omit<ReviewRecord, "id" | "createdAt" | "updatedAt">): Promise<ReviewRecord>;
}

export class MemoryStore implements DataStore {
  private users: UserRecord[] = [];
  private addresses: AddressRecord[] = [];
  private categories: CategoryRecord[] = [];
  private products: ProductRecord[] = [];
  private variants: ProductVariantRecord[] = [];
  private designs: DesignRecord[] = [];
  private podMappings: PODMappingRecord[] = [];
  private carts: CartRecord[] = [];
  private cartItems: CartItemRecord[] = [];
  private coupons: CouponRecord[] = [];
  private orders: OrderRecord[] = [];
  private orderItems: OrderItemRecord[] = [];
  private payments: PaymentRecord[] = [];
  private fulfilments: FulfilmentRecord[] = [];
  private fulfilmentAttempts: FulfilmentAttemptRecord[] = [];
  private shipments: ShipmentRecord[] = [];
  private webhookEvents: WebhookEventRecord[] = [];
  private returns: ReturnRequestRecord[] = [];
  private refunds: RefundRecord[] = [];
  private reviews: ReviewRecord[] = [];
  private newsletterSubscribers: NewsletterSubscriberRecord[] = [];

  constructor() {
    this.resetWithSeed();
  }

  public resetWithSeed() {
    const seed = buildSeedSnapshot(env.BCRYPT_ROUNDS);
    this.users = [...seed.users];
    this.addresses = [];
    this.categories = [...seed.categories];
    this.products = [...seed.products];
    this.variants = [...seed.variants];
    this.designs = [...seed.designs];
    this.podMappings = [...seed.podMappings];
    this.carts = [];
    this.cartItems = [];
    this.coupons = [...seed.coupons];
    this.orders = [];
    this.orderItems = [];
    this.payments = [];
    this.fulfilments = [];
    this.fulfilmentAttempts = [];
    this.shipments = [];
    this.webhookEvents = [];
    this.returns = [];
    this.refunds = [];
    this.reviews = [...seed.reviews];
    this.newsletterSubscribers = [];
  }

  private hydrateProduct(p: ProductRecord): ProductWithDetails {
    const category = this.categories.find((c) => c.id === p.categoryId)!;
    const variants = this.variants
      .filter((v) => v.productId === p.id)
      .map((v) => ({
        ...v,
        podMappings: this.podMappings.filter((m) => m.variantId === v.id),
      }));
    const reviews = this.reviews.filter((r) => r.productId === p.id);
    return { ...p, category, variants, reviews };
  }

  private hydrateCart(cart: CartRecord): CartWithItems {
    const items = this.cartItems
      .filter((ci) => ci.cartId === cart.id)
      .map((ci) => {
        const variant = this.variants.find((v) => v.id === ci.variantId)!;
        const product = this.products.find((p) => p.id === variant.productId)!;
        return { ...ci, variant: { ...variant, product } };
      })
      .filter((item) => Boolean(item.variant && item.variant.product));
    return { ...cart, items };
  }

  private hydrateOrder(order: OrderRecord): OrderWithDetails {
    const items = this.orderItems.filter((oi) => oi.orderId === order.id);
    const payments = this.payments.filter((p) => p.orderId === order.id);
    const ful = this.fulfilments.find((f) => f.orderId === order.id);
    const fulfilment = ful
      ? {
          ...ful,
          attempts: this.fulfilmentAttempts
            .filter((a) => a.fulfilmentId === ful.id)
            .sort((a, b) => a.attemptNumber - b.attemptNumber),
        }
      : null;
    const shipments = this.shipments.filter((s) => s.orderId === order.id);
    const returnRequests = this.returns.filter((r) => r.orderId === order.id);
    const refunds = this.refunds.filter((rf) => rf.orderId === order.id);
    return { ...order, items, payments, fulfilment, shipments, returnRequests, refunds };
  }

  async findUserByEmail(email: string) {
    return this.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
  }

  async findUserById(id: string) {
    return this.users.find((u) => u.id === id) ?? null;
  }

  async listUsers() {
    return [...this.users].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createUser(input: Omit<UserRecord, "id" | "createdAt" | "updatedAt">) {
    const now = new Date();
    const record: UserRecord = { ...input, id: cuidLike("usr"), createdAt: now, updatedAt: now };
    this.users.push(record);
    return record;
  }

  async updateUser(id: string, patch: Partial<Pick<UserRecord, "name" | "phone" | "isActive">>) {
    const u = this.users.find((x) => x.id === id);
    if (!u) return null;
    Object.assign(u, patch, { updatedAt: new Date() });
    return u;
  }

  async listAddressesByUser(userId: string) {
    return this.addresses.filter((a) => a.userId === userId);
  }

  async createAddress(input: Omit<AddressRecord, "id" | "createdAt" | "updatedAt">) {
    const now = new Date();
    if (input.isDefault) {
      for (const a of this.addresses) {
        if (a.userId === input.userId) a.isDefault = false;
      }
    }
    const addr: AddressRecord = { ...input, id: cuidLike("adr"), createdAt: now, updatedAt: now };
    this.addresses.push(addr);
    return addr;
  }

  async deleteAddress(userId: string, addressId: string) {
    const idx = this.addresses.findIndex((a) => a.id === addressId && a.userId === userId);
    if (idx === -1) return false;
    this.addresses.splice(idx, 1);
    return true;
  }

  async listCategories(includeInactive = false) {
    return this.categories
      .filter((c) => includeInactive || c.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async createCategory(input: Omit<CategoryRecord, "id" | "createdAt" | "updatedAt">) {
    const now = new Date();
    const cat: CategoryRecord = { ...input, id: cuidLike("cat"), createdAt: now, updatedAt: now };
    this.categories.push(cat);
    return cat;
  }

  async updateCategory(id: string, patch: Partial<CategoryRecord>) {
    const cat = this.categories.find((c) => c.id === id);
    if (!cat) return null;
    Object.assign(cat, patch, { updatedAt: new Date() });
    return cat;
  }

  async listProducts(includeInactive = false) {
    return this.products
      .filter((p) => includeInactive || p.isActive)
      .map((p) => this.hydrateProduct(p));
  }

  async findProductBySlug(slug: string, includeInactive = false) {
    const normalizedSlug =
      slug === "kora-sculpted-court-sneaker" ? "nowear-sculpted-court-sneaker" : slug;
    const p = this.products.find(
      (x) => (x.slug === slug || x.slug === normalizedSlug) && (includeInactive || x.isActive)
    );
    return p ? this.hydrateProduct(p) : null;
  }

  async findProductById(id: string) {
    const p = this.products.find((x) => x.id === id);
    return p ? this.hydrateProduct(p) : null;
  }

  async createProduct(input: Omit<ProductRecord, "id" | "createdAt" | "updatedAt">) {
    const now = new Date();
    const prod: ProductRecord = { ...input, id: cuidLike("prod"), createdAt: now, updatedAt: now };
    this.products.push(prod);
    return prod;
  }

  async updateProduct(id: string, patch: Partial<ProductRecord>) {
    const prod = this.products.find((x) => x.id === id);
    if (!prod) return null;
    Object.assign(prod, patch, { updatedAt: new Date() });
    return prod;
  }

  async findVariantById(id: string) {
    const v = this.variants.find((x) => x.id === id);
    if (!v) return null;
    const product = this.products.find((p) => p.id === v.productId)!;
    const podMappings = this.podMappings.filter((m) => m.variantId === v.id);
    return { ...v, product, podMappings };
  }

  async createVariant(input: Omit<ProductVariantRecord, "id" | "createdAt" | "updatedAt">) {
    const now = new Date();
    const variant: ProductVariantRecord = {
      ...input,
      id: cuidLike("var"),
      createdAt: now,
      updatedAt: now,
    };
    this.variants.push(variant);
    return variant;
  }

  async updateVariant(id: string, patch: Partial<ProductVariantRecord>) {
    const v = this.variants.find((x) => x.id === id);
    if (!v) return null;
    Object.assign(v, patch, { updatedAt: new Date() });
    return v;
  }

  async upsertPODMapping(input: {
    variantId: string;
    provider: string;
    externalProductId?: string | null;
    externalSku: string;
    externalPrintTypeId?: string | null;
    isActive?: boolean;
  }) {
    const existing = this.podMappings.find(
      (m) => m.variantId === input.variantId && m.provider === input.provider
    );
    const now = new Date();
    if (existing) {
      existing.externalSku = input.externalSku;
      if (input.externalProductId !== undefined) existing.externalProductId = input.externalProductId;
      if (input.externalPrintTypeId !== undefined) {
        existing.externalPrintTypeId = input.externalPrintTypeId;
      }
      if (input.isActive !== undefined) existing.isActive = input.isActive;
      existing.updatedAt = now;
      return existing;
    }
    const created: PODMappingRecord = {
      id: cuidLike("map"),
      variantId: input.variantId,
      designId: null,
      provider: input.provider,
      externalProductId: input.externalProductId ?? null,
      externalSku: input.externalSku,
      externalPrintTypeId: input.externalPrintTypeId ?? "DTG",
      isActive: input.isActive ?? true,
      metadata: null,
      createdAt: now,
      updatedAt: now,
    };
    this.podMappings.push(created);
    return created;
  }

  async findCouponByCode(code: string) {
    return this.coupons.find((c) => c.code.toUpperCase() === code.toUpperCase()) ?? null;
  }

  async listCoupons() {
    return [...this.coupons];
  }

  async createCoupon(input: Omit<CouponRecord, "id" | "usedCount" | "createdAt" | "updatedAt">) {
    const now = new Date();
    const coupon: CouponRecord = {
      ...input,
      code: input.code.toUpperCase(),
      id: cuidLike("coup"),
      usedCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    this.coupons.push(coupon);
    return coupon;
  }

  async updateCoupon(id: string, patch: Partial<CouponRecord>) {
    const c = this.coupons.find((x) => x.id === id);
    if (!c) return null;
    Object.assign(c, patch, { updatedAt: new Date() });
    return c;
  }

  async incrementCouponUsage(couponId: string) {
    const c = this.coupons.find((x) => x.id === couponId);
    if (c) {
      c.usedCount += 1;
      c.updatedAt = new Date();
    }
  }

  async getOrCreateCart(params: { userId?: string | null; sessionId?: string | null }) {
    let cart = params.userId
      ? this.carts.find((c) => c.userId === params.userId)
      : params.sessionId
        ? this.carts.find((c) => c.sessionId === params.sessionId)
        : undefined;

    if (!cart) {
      const now = new Date();
      cart = {
        id: cuidLike("crt"),
        userId: params.userId ?? null,
        sessionId: params.userId ? null : (params.sessionId ?? cuidLike("sess")),
        couponCode: null,
        createdAt: now,
        updatedAt: now,
      };
      this.carts.push(cart);
    }

    return this.hydrateCart(cart);
  }

  async upsertCartItem(cartId: string, variantId: string, quantity: number) {
    const existing = this.cartItems.find((i) => i.cartId === cartId && i.variantId === variantId);
    const now = new Date();
    if (quantity <= 0) {
      this.cartItems = this.cartItems.filter((i) => !(i.cartId === cartId && i.variantId === variantId));
    } else if (existing) {
      existing.quantity = quantity;
      existing.updatedAt = now;
    } else {
      this.cartItems.push({
        id: cuidLike("ci"),
        cartId,
        variantId,
        quantity,
        createdAt: now,
        updatedAt: now,
      });
    }
    const cart = this.carts.find((c) => c.id === cartId)!;
    return this.hydrateCart(cart);
  }

  async removeCartItem(cartId: string, itemId: string) {
    this.cartItems = this.cartItems.filter((i) => !(i.cartId === cartId && i.id === itemId));
    const cart = this.carts.find((c) => c.id === cartId)!;
    return this.hydrateCart(cart);
  }

  async clearCart(cartId: string) {
    this.cartItems = this.cartItems.filter((i) => i.cartId !== cartId);
    const cart = this.carts.find((c) => c.id === cartId);
    if (cart) cart.couponCode = null;
  }

  async setCartCoupon(cartId: string, couponCode: string | null) {
    const cart = this.carts.find((c) => c.id === cartId)!;
    cart.couponCode = couponCode;
    cart.updatedAt = new Date();
    return this.hydrateCart(cart);
  }

  async mergeSessionCartToUser(sessionId: string, userId: string) {
    const sessionCart = this.carts.find((c) => c.sessionId === sessionId);
    if (!sessionCart) return;
    const userCart = await this.getOrCreateCart({ userId });
    const sessionItems = this.cartItems.filter((i) => i.cartId === sessionCart.id);
    for (const sItem of sessionItems) {
      const existing = this.cartItems.find(
        (i) => i.cartId === userCart.id && i.variantId === sItem.variantId
      );
      if (existing) {
        existing.quantity += sItem.quantity;
      } else {
        this.cartItems.push({
          ...sItem,
          id: cuidLike("ci"),
          cartId: userCart.id,
        });
      }
    }
    this.cartItems = this.cartItems.filter((i) => i.cartId !== sessionCart.id);
    this.carts = this.carts.filter((c) => c.id !== sessionCart.id);
  }

  async findOrderByIdempotencyKey(idempotencyKey: string) {
    const o = this.orders.find((x) => x.idempotencyKey === idempotencyKey);
    return o ? this.hydrateOrder(o) : null;
  }

  async findOrderById(orderId: string) {
    const o = this.orders.find((x) => x.id === orderId);
    return o ? this.hydrateOrder(o) : null;
  }

  async findOrderByNumber(orderNumber: string) {
    const o = this.orders.find((x) => x.orderNumber.toUpperCase() === orderNumber.toUpperCase());
    return o ? this.hydrateOrder(o) : null;
  }

  async listOrders(filter?: { userId?: string; status?: OrderStatus }) {
    return this.orders
      .filter((o) => {
        if (filter?.userId && o.userId !== filter.userId) return false;
        if (filter?.status && o.status !== filter.status) return false;
        return true;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((o) => this.hydrateOrder(o));
  }

  async createOrderWithPayment(input: CreateOrderTransactionInput) {
    const existing = await this.findOrderByIdempotencyKey(input.idempotencyKey);
    if (existing) return existing;

    const now = new Date();
    const order: OrderRecord = {
      id: cuidLike("ord"),
      orderNumber: input.orderNumber,
      userId: input.userId,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      customerName: input.customerName,
      shippingAddress: input.shippingAddress,
      status: "PENDING_PAYMENT",
      currency: "INR",
      subtotalPaise: input.subtotalPaise,
      shippingPaise: input.shippingPaise,
      discountPaise: input.discountPaise,
      taxPaise: input.taxPaise,
      totalPaise: input.totalPaise,
      couponId: input.couponId,
      couponCode: input.couponCode,
      idempotencyKey: input.idempotencyKey,
      notes: input.notes,
      confirmedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    this.orders.push(order);

    for (const item of input.items) {
      this.orderItems.push({
        id: cuidLike("oi"),
        orderId: order.id,
        variantId: item.variantId,
        productName: item.productName,
        productSlug: item.productSlug,
        sku: item.sku,
        size: item.size,
        colorName: item.colorName,
        colorHex: item.colorHex,
        imageUrl: item.imageUrl,
        unitPricePaise: item.unitPricePaise,
        quantity: item.quantity,
        totalPricePaise: item.totalPricePaise,
        createdAt: now,
        updatedAt: now,
      });
    }

    this.payments.push({
      id: cuidLike("pay"),
      orderId: order.id,
      provider: input.payment.provider,
      method: input.payment.method,
      status: "CREATED",
      amountPaise: input.payment.amountPaise,
      currency: "INR",
      gatewayOrderId: input.payment.gatewayOrderId,
      gatewayPaymentId: null,
      gatewaySignature: null,
      verifiedAt: null,
      failureReason: null,
      rawPayload: null,
      createdAt: now,
      updatedAt: now,
    });

    if (input.clearCartId) {
      await this.clearCart(input.clearCartId);
    }

    return this.hydrateOrder(order);
  }

  async updateOrderStatus(orderId: string, status: OrderStatus, confirmedAt?: Date) {
    const o = this.orders.find((x) => x.id === orderId);
    if (!o) return null;
    o.status = status;
    if (confirmedAt) o.confirmedAt = confirmedAt;
    o.updatedAt = new Date();
    return o;
  }

  async findPaymentByGatewayOrderId(gatewayOrderId: string) {
    return this.payments.find((p) => p.gatewayOrderId === gatewayOrderId) ?? null;
  }

  async findPaymentById(paymentId: string) {
    return this.payments.find((p) => p.id === paymentId) ?? null;
  }

  async updatePayment(id: string, patch: Partial<PaymentRecord>) {
    const p = this.payments.find((x) => x.id === id);
    if (!p) return null;
    Object.assign(p, patch, { updatedAt: new Date() });
    return p;
  }

  async getOrCreateFulfilment(orderId: string, provider: string, isSimulated: boolean) {
    let ful = this.fulfilments.find((f) => f.orderId === orderId);
    if (!ful) {
      const now = new Date();
      ful = {
        id: cuidLike("ful"),
        orderId,
        provider,
        isSimulated,
        status: "QUEUED",
        externalOrderId: null,
        externalReference: null,
        lastError: null,
        submittedAt: null,
        acceptedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      this.fulfilments.push(ful);
    }
    return ful;
  }

  async updateFulfilment(id: string, patch: Partial<FulfilmentRecord>) {
    const ful = this.fulfilments.find((f) => f.id === id);
    if (!ful) return null;
    Object.assign(ful, patch, { updatedAt: new Date() });
    return ful;
  }

  async createFulfilmentAttempt(input: Omit<FulfilmentAttemptRecord, "id" | "createdAt" | "updatedAt">) {
    const now = new Date();
    const attempt: FulfilmentAttemptRecord = {
      ...input,
      id: cuidLike("fa"),
      createdAt: now,
      updatedAt: now,
    };
    this.fulfilmentAttempts.push(attempt);
    return attempt;
  }

  async listFulfilmentAttempts(fulfilmentId: string) {
    return this.fulfilmentAttempts
      .filter((a) => a.fulfilmentId === fulfilmentId)
      .sort((a, b) => a.attemptNumber - b.attemptNumber);
  }

  async upsertShipment(
    orderId: string,
    input: Omit<ShipmentRecord, "id" | "orderId" | "createdAt" | "updatedAt">
  ) {
    const existing = this.shipments.find((s) => s.trackingNumber === input.trackingNumber);
    const now = new Date();
    if (existing) {
      Object.assign(existing, input, { updatedAt: now });
      return existing;
    }
    const created: ShipmentRecord = {
      ...input,
      id: cuidLike("shp"),
      orderId,
      createdAt: now,
      updatedAt: now,
    };
    this.shipments.push(created);
    return created;
  }

  async recordWebhookEvent(input: Omit<WebhookEventRecord, "id" | "createdAt" | "updatedAt">) {
    const existing = this.webhookEvents.find(
      (e) => e.provider === input.provider && e.eventId === input.eventId
    );
    if (existing) {
      return { event: existing, alreadyProcessed: existing.processed };
    }
    const now = new Date();
    const event: WebhookEventRecord = {
      ...input,
      id: cuidLike("wh"),
      createdAt: now,
      updatedAt: now,
    };
    this.webhookEvents.push(event);
    return { event, alreadyProcessed: false };
  }

  async markWebhookProcessed(id: string, errorMessage?: string | null) {
    const ev = this.webhookEvents.find((e) => e.id === id);
    if (ev) {
      ev.processed = !errorMessage;
      ev.processedAt = new Date();
      ev.errorMessage = errorMessage ?? null;
      ev.updatedAt = new Date();
    }
  }

  async createReturnRequest(input: Omit<ReturnRequestRecord, "id" | "createdAt" | "updatedAt">) {
    const now = new Date();
    const rr: ReturnRequestRecord = { ...input, id: cuidLike("ret"), createdAt: now, updatedAt: now };
    this.returns.push(rr);
    return rr;
  }

  async listReturns(userId?: string) {
    return this.returns
      .filter((r) => !userId || r.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateReturnRequest(id: string, patch: Partial<ReturnRequestRecord>) {
    const rr = this.returns.find((r) => r.id === id);
    if (!rr) return null;
    Object.assign(rr, patch, { updatedAt: new Date() });
    return rr;
  }

  async createRefund(input: Omit<RefundRecord, "id" | "createdAt" | "updatedAt">) {
    const now = new Date();
    const rf: RefundRecord = { ...input, id: cuidLike("ref"), createdAt: now, updatedAt: now };
    this.refunds.push(rf);
    return rf;
  }

  async updateRefund(id: string, patch: Partial<RefundRecord>) {
    const rf = this.refunds.find((r) => r.id === id);
    if (!rf) return null;
    Object.assign(rf, patch, { updatedAt: new Date() });
    return rf;
  }

  async listRefunds() {
    return [...this.refunds].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async subscribeNewsletter(email: string) {
    const existing = this.newsletterSubscribers.find(
      (n) => n.email.toLowerCase() === email.toLowerCase()
    );
    if (existing) return existing;
    const now = new Date();
    const sub: NewsletterSubscriberRecord = {
      id: cuidLike("nl"),
      email: email.toLowerCase(),
      createdAt: now,
      updatedAt: now,
    };
    this.newsletterSubscribers.push(sub);
    return sub;
  }

  async listNewsletterSubscribers() {
    return [...this.newsletterSubscribers].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async createReview(input: Omit<ReviewRecord, "id" | "createdAt" | "updatedAt">) {
    const now = new Date();
    const rev: ReviewRecord = { ...input, id: cuidLike("rev"), createdAt: now, updatedAt: now };
    this.reviews.push(rev);
    return rev;
  }
}

export class PrismaStore implements DataStore {
  private prisma = getPrismaClient();

  async findUserByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  }
  async findUserById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }
  async listUsers() {
    return this.prisma.user.findMany({ orderBy: { createdAt: "desc" } });
  }
  async createUser(input: Omit<UserRecord, "id" | "createdAt" | "updatedAt">) {
    return this.prisma.user.create({ data: { ...input, email: input.email.toLowerCase() } });
  }
  async updateUser(id: string, patch: Partial<Pick<UserRecord, "name" | "phone" | "isActive">>) {
    return this.prisma.user.update({ where: { id }, data: patch });
  }
  async listAddressesByUser(userId: string) {
    return this.prisma.address.findMany({ where: { userId }, orderBy: { isDefault: "desc" } });
  }
  async createAddress(input: Omit<AddressRecord, "id" | "createdAt" | "updatedAt">) {
    return this.prisma.$transaction(async (tx) => {
      if (input.isDefault) {
        await tx.address.updateMany({ where: { userId: input.userId }, data: { isDefault: false } });
      }
      return tx.address.create({ data: input });
    });
  }
  async deleteAddress(userId: string, addressId: string) {
    const res = await this.prisma.address.deleteMany({ where: { id: addressId, userId } });
    return res.count > 0;
  }
  async listCategories(includeInactive = false) {
    return this.prisma.category.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
  }
  async createCategory(input: Omit<CategoryRecord, "id" | "createdAt" | "updatedAt">) {
    return this.prisma.category.create({ data: input });
  }
  async updateCategory(id: string, patch: Partial<CategoryRecord>) {
    return this.prisma.category.update({ where: { id }, data: patch });
  }
  async listProducts(includeInactive = false) {
    const rows = await this.prisma.product.findMany({
      where: includeInactive ? undefined : { isActive: true },
      include: {
        category: true,
        variants: { include: { podMappings: true } },
        reviews: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return rows as unknown as ProductWithDetails[];
  }
  async findProductBySlug(slug: string, includeInactive = false) {
    const normalizedSlug =
      slug === "kora-sculpted-court-sneaker" ? "nowear-sculpted-court-sneaker" : slug;
    const row = await this.prisma.product.findFirst({
      where: {
        slug: { in: Array.from(new Set([slug, normalizedSlug])) },
        ...(includeInactive ? {} : { isActive: true }),
      },
      include: {
        category: true,
        variants: { include: { podMappings: true } },
        reviews: true,
      },
    });
    return (row as unknown as ProductWithDetails) ?? null;
  }
  async findProductById(id: string) {
    const row = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        variants: { include: { podMappings: true } },
        reviews: true,
      },
    });
    return (row as unknown as ProductWithDetails) ?? null;
  }
  async createProduct(input: Omit<ProductRecord, "id" | "createdAt" | "updatedAt">) {
    return this.prisma.product.create({ data: input });
  }
  async updateProduct(id: string, patch: Partial<ProductRecord>) {
    return this.prisma.product.update({ where: { id }, data: patch });
  }
  async findVariantById(id: string) {
    const row = await this.prisma.productVariant.findUnique({
      where: { id },
      include: { product: true, podMappings: true },
    });
    return (row as unknown as ProductVariantRecord & {
      product: ProductRecord;
      podMappings: PODMappingRecord[];
    }) ?? null;
  }
  async createVariant(input: Omit<ProductVariantRecord, "id" | "createdAt" | "updatedAt">) {
    return this.prisma.productVariant.create({ data: input });
  }
  async updateVariant(id: string, patch: Partial<ProductVariantRecord>) {
    return this.prisma.productVariant.update({ where: { id }, data: patch });
  }
  async upsertPODMapping(input: {
    variantId: string;
    provider: string;
    externalProductId?: string | null;
    externalSku: string;
    externalPrintTypeId?: string | null;
    isActive?: boolean;
  }) {
    const row = await this.prisma.pODMapping.upsert({
      where: { variantId_provider: { variantId: input.variantId, provider: input.provider } },
      update: {
        externalSku: input.externalSku,
        externalProductId: input.externalProductId,
        externalPrintTypeId: input.externalPrintTypeId,
        isActive: input.isActive ?? true,
      },
      create: {
        variantId: input.variantId,
        provider: input.provider,
        externalProductId: input.externalProductId ?? null,
        externalSku: input.externalSku,
        externalPrintTypeId: input.externalPrintTypeId ?? "DTG",
        isActive: input.isActive ?? true,
      },
    });
    return row as unknown as PODMappingRecord;
  }
  async findCouponByCode(code: string) {
    return this.prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
  }
  async listCoupons() {
    return this.prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  }
  async createCoupon(input: Omit<CouponRecord, "id" | "usedCount" | "createdAt" | "updatedAt">) {
    return this.prisma.coupon.create({
      data: { ...input, code: input.code.toUpperCase() },
    });
  }
  async updateCoupon(id: string, patch: Partial<CouponRecord>) {
    return this.prisma.coupon.update({ where: { id }, data: patch });
  }
  async incrementCouponUsage(couponId: string) {
    await this.prisma.coupon.update({
      where: { id: couponId },
      data: { usedCount: { increment: 1 } },
    });
  }
  async getOrCreateCart(params: { userId?: string | null; sessionId?: string | null }) {
    let cart = params.userId
      ? await this.prisma.cart.findUnique({
          where: { userId: params.userId },
          include: { items: { include: { variant: { include: { product: true } } } } },
        })
      : params.sessionId
        ? await this.prisma.cart.findUnique({
            where: { sessionId: params.sessionId },
            include: { items: { include: { variant: { include: { product: true } } } } },
          })
        : null;

    if (!cart) {
      cart = await this.prisma.cart.create({
        data: {
          userId: params.userId ?? null,
          sessionId: params.userId ? null : (params.sessionId ?? cuidLike("sess")),
        },
        include: { items: { include: { variant: { include: { product: true } } } } },
      });
    }
    return cart as unknown as CartWithItems;
  }
  async upsertCartItem(cartId: string, variantId: string, quantity: number) {
    if (quantity <= 0) {
      await this.prisma.cartItem.deleteMany({ where: { cartId, variantId } });
    } else {
      await this.prisma.cartItem.upsert({
        where: { cartId_variantId: { cartId, variantId } },
        update: { quantity },
        create: { cartId, variantId, quantity },
      });
    }
    const cart = await this.prisma.cart.findUniqueOrThrow({
      where: { id: cartId },
      include: { items: { include: { variant: { include: { product: true } } } } },
    });
    return cart as unknown as CartWithItems;
  }
  async removeCartItem(cartId: string, itemId: string) {
    await this.prisma.cartItem.deleteMany({ where: { id: itemId, cartId } });
    const cart = await this.prisma.cart.findUniqueOrThrow({
      where: { id: cartId },
      include: { items: { include: { variant: { include: { product: true } } } } },
    });
    return cart as unknown as CartWithItems;
  }
  async clearCart(cartId: string) {
    await this.prisma.cartItem.deleteMany({ where: { cartId } });
    await this.prisma.cart.update({ where: { id: cartId }, data: { couponCode: null } });
  }
  async setCartCoupon(cartId: string, couponCode: string | null) {
    const cart = await this.prisma.cart.update({
      where: { id: cartId },
      data: { couponCode },
      include: { items: { include: { variant: { include: { product: true } } } } },
    });
    return cart as unknown as CartWithItems;
  }
  async mergeSessionCartToUser(sessionId: string, userId: string) {
    const sessionCart = await this.prisma.cart.findUnique({
      where: { sessionId },
      include: { items: true },
    });
    if (!sessionCart) return;
    const userCart = await this.getOrCreateCart({ userId });
    for (const item of sessionCart.items) {
      const existing = userCart.items.find((x) => x.variantId === item.variantId);
      await this.prisma.cartItem.upsert({
        where: { cartId_variantId: { cartId: userCart.id, variantId: item.variantId } },
        update: { quantity: (existing?.quantity ?? 0) + item.quantity },
        create: { cartId: userCart.id, variantId: item.variantId, quantity: item.quantity },
      });
    }
    await this.prisma.cart.delete({ where: { id: sessionCart.id } });
  }
  async findOrderByIdempotencyKey(idempotencyKey: string) {
    const row = await this.prisma.order.findUnique({
      where: { idempotencyKey },
      include: {
        items: true,
        payments: true,
        fulfilment: { include: { attempts: { orderBy: { attemptNumber: "asc" } } } },
        shipments: true,
        returnRequests: true,
        refunds: true,
      },
    });
    return (row as unknown as OrderWithDetails) ?? null;
  }
  async findOrderById(orderId: string) {
    const row = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        payments: true,
        fulfilment: { include: { attempts: { orderBy: { attemptNumber: "asc" } } } },
        shipments: true,
        returnRequests: true,
        refunds: true,
      },
    });
    return (row as unknown as OrderWithDetails) ?? null;
  }
  async findOrderByNumber(orderNumber: string) {
    const row = await this.prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
        payments: true,
        fulfilment: { include: { attempts: { orderBy: { attemptNumber: "asc" } } } },
        shipments: true,
        returnRequests: true,
        refunds: true,
      },
    });
    return (row as unknown as OrderWithDetails) ?? null;
  }
  async listOrders(filter?: { userId?: string; status?: OrderStatus }) {
    const rows = await this.prisma.order.findMany({
      where: {
        ...(filter?.userId ? { userId: filter.userId } : {}),
        ...(filter?.status ? { status: filter.status } : {}),
      },
      include: {
        items: true,
        payments: true,
        fulfilment: { include: { attempts: { orderBy: { attemptNumber: "asc" } } } },
        shipments: true,
        returnRequests: true,
        refunds: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return rows as unknown as OrderWithDetails[];
  }
  async createOrderWithPayment(input: CreateOrderTransactionInput) {
    const existing = await this.findOrderByIdempotencyKey(input.idempotencyKey);
    if (existing) return existing;

    const created = await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber: input.orderNumber,
          userId: input.userId,
          customerEmail: input.customerEmail,
          customerPhone: input.customerPhone,
          customerName: input.customerName,
          shippingAddress: input.shippingAddress as unknown as Prisma.InputJsonValue,
          subtotalPaise: input.subtotalPaise,
          shippingPaise: input.shippingPaise,
          discountPaise: input.discountPaise,
          taxPaise: input.taxPaise,
          totalPaise: input.totalPaise,
          couponId: input.couponId,
          couponCode: input.couponCode,
          idempotencyKey: input.idempotencyKey,
          notes: input.notes,
          items: { create: input.items },
          payments: {
            create: {
              provider: input.payment.provider,
              method: input.payment.method,
              amountPaise: input.payment.amountPaise,
              gatewayOrderId: input.payment.gatewayOrderId,
            },
          },
        },
        include: {
          items: true,
          payments: true,
          fulfilment: { include: { attempts: true } },
          shipments: true,
          returnRequests: true,
          refunds: true,
        },
      });
      if (input.clearCartId) {
        await tx.cartItem.deleteMany({ where: { cartId: input.clearCartId } });
        await tx.cart.update({ where: { id: input.clearCartId }, data: { couponCode: null } });
      }
      return order;
    });
    return created as unknown as OrderWithDetails;
  }
  async updateOrderStatus(orderId: string, status: OrderStatus, confirmedAt?: Date) {
    const row = await this.prisma.order.update({
      where: { id: orderId },
      data: { status, ...(confirmedAt ? { confirmedAt } : {}) },
    });
    return row as unknown as OrderRecord;
  }
  async findPaymentByGatewayOrderId(gatewayOrderId: string) {
    const row = await this.prisma.payment.findUnique({ where: { gatewayOrderId } });
    return (row as unknown as PaymentRecord) ?? null;
  }
  async findPaymentById(paymentId: string) {
    const row = await this.prisma.payment.findUnique({ where: { id: paymentId } });
    return (row as unknown as PaymentRecord) ?? null;
  }
  async updatePayment(id: string, patch: Partial<PaymentRecord>) {
    const row = await this.prisma.payment.update({
      where: { id },
      data: {
        ...patch,
        rawPayload: patch.rawPayload as unknown as Prisma.InputJsonValue | undefined,
      },
    });
    return row as unknown as PaymentRecord;
  }
  async getOrCreateFulfilment(orderId: string, provider: string, isSimulated: boolean) {
    return this.prisma.fulfilment.upsert({
      where: { orderId },
      update: {},
      create: { orderId, provider, isSimulated, status: "QUEUED" },
    });
  }
  async updateFulfilment(id: string, patch: Partial<FulfilmentRecord>) {
    return this.prisma.fulfilment.update({ where: { id }, data: patch });
  }
  async createFulfilmentAttempt(input: Omit<FulfilmentAttemptRecord, "id" | "createdAt" | "updatedAt">) {
    const row = await this.prisma.fulfilmentAttempt.create({
      data: {
        ...input,
        requestPayload: input.requestPayload as unknown as Prisma.InputJsonValue,
        responseBody: input.responseBody as unknown as Prisma.InputJsonValue,
      },
    });
    return row as unknown as FulfilmentAttemptRecord;
  }
  async listFulfilmentAttempts(fulfilmentId: string) {
    const rows = await this.prisma.fulfilmentAttempt.findMany({
      where: { fulfilmentId },
      orderBy: { attemptNumber: "asc" },
    });
    return rows as unknown as FulfilmentAttemptRecord[];
  }
  async upsertShipment(
    orderId: string,
    input: Omit<ShipmentRecord, "id" | "orderId" | "createdAt" | "updatedAt">
  ) {
    const row = await this.prisma.shipment.upsert({
      where: { trackingNumber: input.trackingNumber },
      update: {
        carrier: input.carrier,
        trackingUrl: input.trackingUrl,
        status: input.status,
        estimatedDelivery: input.estimatedDelivery,
        shippedAt: input.shippedAt,
        deliveredAt: input.deliveredAt,
        events: input.events as unknown as Prisma.InputJsonValue,
      },
      create: {
        orderId,
        carrier: input.carrier,
        trackingNumber: input.trackingNumber,
        trackingUrl: input.trackingUrl,
        status: input.status,
        estimatedDelivery: input.estimatedDelivery,
        shippedAt: input.shippedAt,
        deliveredAt: input.deliveredAt,
        events: input.events as unknown as Prisma.InputJsonValue,
      },
    });
    return row as unknown as ShipmentRecord;
  }
  async recordWebhookEvent(input: Omit<WebhookEventRecord, "id" | "createdAt" | "updatedAt">) {
    const existing = await this.prisma.webhookEvent.findUnique({
      where: { provider_eventId: { provider: input.provider, eventId: input.eventId } },
    });
    if (existing) {
      return {
        event: existing as unknown as WebhookEventRecord,
        alreadyProcessed: existing.processed,
      };
    }
    const created = await this.prisma.webhookEvent.create({
      data: {
        ...input,
        payload: input.payload as unknown as Prisma.InputJsonValue,
      },
    });
    return { event: created as unknown as WebhookEventRecord, alreadyProcessed: false };
  }
  async markWebhookProcessed(id: string, errorMessage?: string | null) {
    await this.prisma.webhookEvent.update({
      where: { id },
      data: {
        processed: !errorMessage,
        processedAt: new Date(),
        errorMessage: errorMessage ?? null,
      },
    });
  }
  async createReturnRequest(input: Omit<ReturnRequestRecord, "id" | "createdAt" | "updatedAt">) {
    return this.prisma.returnRequest.create({ data: input });
  }
  async listReturns(userId?: string) {
    return this.prisma.returnRequest.findMany({
      where: userId ? { userId } : undefined,
      orderBy: { createdAt: "desc" },
    });
  }
  async updateReturnRequest(id: string, patch: Partial<ReturnRequestRecord>) {
    return this.prisma.returnRequest.update({ where: { id }, data: patch });
  }
  async createRefund(input: Omit<RefundRecord, "id" | "createdAt" | "updatedAt">) {
    return this.prisma.refund.create({ data: input });
  }
  async updateRefund(id: string, patch: Partial<RefundRecord>) {
    return this.prisma.refund.update({ where: { id }, data: patch });
  }
  async listRefunds() {
    return this.prisma.refund.findMany({ orderBy: { createdAt: "desc" } });
  }
  async subscribeNewsletter(email: string) {
    return this.prisma.newsletterSubscriber.upsert({
      where: { email: email.toLowerCase() },
      update: {},
      create: { email: email.toLowerCase() },
    });
  }
  async listNewsletterSubscribers() {
    return this.prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } });
  }
  async createReview(input: Omit<ReviewRecord, "id" | "createdAt" | "updatedAt">) {
    return this.prisma.review.create({ data: input });
  }
}

export const memoryStore = new MemoryStore();
const prismaStore = new PrismaStore();

export const db: DataStore = env.STORAGE_MODE === "prisma" ? prismaStore : memoryStore;
