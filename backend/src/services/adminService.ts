import { db } from "../db/store.js";
import { AppError } from "../middleware/errorHandler.js";
import { getActivePODProvider } from "../providers/pod/index.js";
import { processOrderFulfilmentJob, syncOrderFulfilmentFromProvider } from "./fulfilmentService.js";
import { processOrderRefund } from "./orderService.js";

export async function getAdminDashboardAnalytics() {
  const [orders, products, users, returns, refunds] = await Promise.all([
    db.listOrders(),
    db.listProducts(true),
    db.listUsers(),
    db.listReturns(),
    db.listRefunds(),
  ]);

  const paidOrders = orders.filter((o) => o.payments.some((p) => p.status === "CAPTURED"));
  const totalSalesPaise = paidOrders
    .filter((o) => o.status !== "REFUNDED")
    .reduce((sum, o) => sum + o.totalPaise, 0);

  const pendingOrdersCount = orders.filter((o) =>
    ["PENDING_PAYMENT", "CONFIRMED", "SENT_TO_PRODUCTION", "PRODUCTION_ACCEPTED"].includes(o.status)
  ).length;

  const fulfilmentFailuresCount = orders.filter(
    (o) => o.status === "FULFILMENT_FAILED" || o.fulfilment?.status === "FAILED"
  ).length;

  // Daily revenue aggregation from real orders
  const dailyMap = new Map<string, { date: string; revenuePaise: number; orders: number }>();
  for (const order of paidOrders) {
    const date = order.createdAt.toISOString().slice(0, 10);
    const cur = dailyMap.get(date) ?? { date, revenuePaise: 0, orders: 0 };
    if (order.status !== "REFUNDED") {
      cur.revenuePaise += order.totalPaise;
    }
    cur.orders += 1;
    dailyMap.set(date, cur);
  }

  // Bestsellers aggregation from real order items
  const productSales = new Map<
    string,
    { productName: string; productSlug: string; unitsSold: number; revenuePaise: number }
  >();
  for (const order of paidOrders) {
    if (order.status === "REFUNDED") continue;
    for (const item of order.items) {
      const cur = productSales.get(item.productSlug) ?? {
        productName: item.productName,
        productSlug: item.productSlug,
        unitsSold: 0,
        revenuePaise: 0,
      };
      cur.unitsSold += item.quantity;
      cur.revenuePaise += item.totalPricePaise;
      productSales.set(item.productSlug, cur);
    }
  }

  const activeProvider = getActivePODProvider();

  return {
    metrics: {
      totalSalesPaise,
      totalOrders: orders.length,
      paidOrders: paidOrders.length,
      pendingOrders: pendingOrdersCount,
      fulfilmentFailures: fulfilmentFailuresCount,
      totalCustomers: users.filter((u) => u.role === "CUSTOMER").length,
      totalProducts: products.length,
      openReturns: returns.filter((r) => r.status === "REQUESTED").length,
      totalRefundsCount: refunds.length,
    },
    podProviderStatus: {
      activeProvider: activeProvider.name,
      isSimulated: activeProvider.isSimulated,
      integrationStatus: activeProvider.integrationStatus,
    },
    revenueSeries: Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
    bestsellingProducts: Array.from(productSales.values())
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 8),
  };
}

export async function adminCreateProduct(input: {
  categoryId: string;
  name: string;
  slug: string;
  subtitle?: string;
  description: string;
  fabricDetails?: string;
  careInstructions?: string;
  basePricePaise: number;
  compareAtPaise?: number | null;
  images: string[];
  tags?: string[];
  collection?: string | null;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestseller?: boolean;
  variants: Array<{
    sku: string;
    size: string;
    colorName: string;
    colorHex: string;
    pricePaise: number;
    externalQikinkSku?: string;
  }>;
}) {
  const existing = await db.findProductBySlug(input.slug, true);
  if (existing) {
    throw new AppError(409, "SLUG_EXISTS", "A product with this slug already exists");
  }

  const product = await db.createProduct({
    categoryId: input.categoryId,
    name: input.name.trim(),
    slug: input.slug.trim().toLowerCase(),
    subtitle: input.subtitle?.trim() || null,
    description: input.description.trim(),
    fabricDetails: input.fabricDetails?.trim() || null,
    careInstructions: input.careInstructions?.trim() || null,
    basePricePaise: input.basePricePaise,
    compareAtPaise: input.compareAtPaise ?? null,
    images: input.images.length > 0 ? input.images : ["/images/cat-oversized-tee.png"],
    tags: input.tags ?? [],
    collection: input.collection ?? null,
    isFeatured: Boolean(input.isFeatured),
    isNewArrival: Boolean(input.isNewArrival),
    isBestseller: Boolean(input.isBestseller),
    isActive: true,
    isDemoData: false,
    seoTitle: input.name.trim(),
    seoDescription: input.description.trim().slice(0, 155),
  });

  for (const v of input.variants) {
    const variant = await db.createVariant({
      productId: product.id,
      sku: v.sku.trim(),
      size: v.size.trim(),
      colorName: v.colorName.trim(),
      colorHex: v.colorHex.trim(),
      pricePaise: v.pricePaise,
      stockStatus: "IN_STOCK",
      isActive: true,
      weightGrams: 250,
    });

    if (v.externalQikinkSku?.trim()) {
      await db.upsertPODMapping({
        variantId: variant.id,
        provider: "qikink",
        externalSku: v.externalQikinkSku.trim(),
        externalPrintTypeId: "DTG",
        isActive: true,
      });
    }
  }

  return db.findProductById(product.id);
}

export async function adminUpdateProduct(
  productId: string,
  patch: {
    name?: string;
    basePricePaise?: number;
    isActive?: boolean;
    isFeatured?: boolean;
    isNewArrival?: boolean;
    isBestseller?: boolean;
    description?: string;
    images?: string[];
  }
) {
  const updated = await db.updateProduct(productId, patch);
  if (!updated) throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");
  return db.findProductById(productId);
}

export async function adminMapVariantToQikink(input: {
  variantId: string;
  externalSku: string;
  externalProductId?: string;
  externalPrintTypeId?: string;
  provider?: string;
}) {
  const variant = await db.findVariantById(input.variantId);
  if (!variant) throw new AppError(404, "VARIANT_NOT_FOUND", "Variant not found");

  return db.upsertPODMapping({
    variantId: variant.id,
    provider: input.provider ?? "qikink",
    externalProductId: input.externalProductId ?? null,
    externalSku: input.externalSku.trim(),
    externalPrintTypeId: input.externalPrintTypeId ?? "DTG",
    isActive: true,
  });
}

export async function adminRetryFulfilment(orderId: string) {
  const order = await db.findOrderById(orderId);
  if (!order) throw new AppError(404, "ORDER_NOT_FOUND", "Order not found");

  if (!order.payments.some((p) => p.status === "CAPTURED")) {
    throw new AppError(400, "UNPAID_ORDER", "Cannot retry fulfilment on an unpaid order");
  }
  if (
    order.fulfilment?.externalOrderId &&
    ["SUBMITTED", "PRODUCTION_ACCEPTED", "SHIPPED", "IN_TRANSIT", "DELIVERED"].includes(
      order.fulfilment.status
    )
  ) {
    throw new AppError(409, "ALREADY_SUBMITTED", "Order was already submitted to POD provider");
  }

  const result = await processOrderFulfilmentJob(orderId);
  const updatedOrder = await db.findOrderById(orderId);
  return { result, order: updatedOrder };
}

export async function adminSyncOrderTracking(orderId: string) {
  return syncOrderFulfilmentFromProvider(orderId);
}

export async function adminProcessRefund(input: {
  orderId: string;
  amountPaise?: number;
  reason: string;
}) {
  return processOrderRefund(input);
}

export async function adminListCustomers() {
  const [users, orders] = await Promise.all([db.listUsers(), db.listOrders()]);
  return users
    .filter((u) => u.role === "CUSTOMER")
    .map((u) => {
      const custOrders = orders.filter((o) => o.userId === u.id);
      const totalSpentPaise = custOrders
        .filter((o) => o.payments.some((p) => p.status === "CAPTURED") && o.status !== "REFUNDED")
        .reduce((sum, o) => sum + o.totalPaise, 0);

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        isActive: u.isActive,
        createdAt: u.createdAt,
        orderCount: custOrders.length,
        totalSpentPaise,
      };
    });
}
