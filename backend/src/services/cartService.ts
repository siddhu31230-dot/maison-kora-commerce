import { CartWithItems, db } from "../db/store.js";
import { AppError } from "../middleware/errorHandler.js";
import {
  calculateCouponDiscountPaise,
  calculateOrderTotals,
  FREE_SHIPPING_THRESHOLD_PAISE,
} from "./pricing.js";

async function formatCartResponse(cart: CartWithItems) {
  const subtotalPaise = cart.items.reduce(
    (sum, item) => sum + item.variant.pricePaise * item.quantity,
    0
  );

  const coupon = cart.couponCode ? await db.findCouponByCode(cart.couponCode) : null;
  const totals = calculateOrderTotals(subtotalPaise, coupon);

  return {
    id: cart.id,
    sessionId: cart.sessionId,
    couponCode: totals.discountPaise > 0 ? cart.couponCode : null,
    items: cart.items.map((item) => ({
      id: item.id,
      variantId: item.variantId,
      quantity: item.quantity,
      unitPricePaise: item.variant.pricePaise,
      lineTotalPaise: item.variant.pricePaise * item.quantity,
      sku: item.variant.sku,
      size: item.variant.size,
      colorName: item.variant.colorName,
      colorHex: item.variant.colorHex,
      product: {
        id: item.variant.product.id,
        name: item.variant.product.name,
        slug: item.variant.product.slug,
        image: item.variant.product.images[0] ?? null,
      },
    })),
    summary: {
      ...totals,
      freeShippingThresholdPaise: FREE_SHIPPING_THRESHOLD_PAISE,
      amountToFreeShippingPaise: Math.max(0, FREE_SHIPPING_THRESHOLD_PAISE - subtotalPaise),
      itemCount: cart.items.reduce((sum, i) => sum + i.quantity, 0),
    },
  };
}

export async function getCart(identity: { userId?: string; sessionId?: string }) {
  const cart = await db.getOrCreateCart(identity);
  return formatCartResponse(cart);
}

export async function addOrUpdateCartItem(
  identity: { userId?: string; sessionId?: string },
  variantId: string,
  quantity: number
) {
  const variant = await db.findVariantById(variantId);
  if (!variant || !variant.isActive || !variant.product.isActive) {
    throw new AppError(404, "VARIANT_NOT_FOUND", "Selected product variant is unavailable");
  }
  if (quantity < 0 || quantity > 20) {
    throw new AppError(400, "INVALID_QUANTITY", "Quantity must be between 0 and 20");
  }

  const cart = await db.getOrCreateCart(identity);
  const existing = cart.items.find((i) => i.variantId === variantId);
  const nextQuantity = existing ? Math.min(20, existing.quantity + quantity) : quantity;
  const updated = await db.upsertCartItem(cart.id, variantId, nextQuantity);
  return formatCartResponse(updated);
}

export async function setCartItemQuantity(
  identity: { userId?: string; sessionId?: string },
  variantId: string,
  quantity: number
) {
  if (quantity < 0 || quantity > 20) {
    throw new AppError(400, "INVALID_QUANTITY", "Quantity must be between 0 and 20");
  }
  const cart = await db.getOrCreateCart(identity);
  const updated = await db.upsertCartItem(cart.id, variantId, quantity);
  return formatCartResponse(updated);
}

export async function removeCartItem(
  identity: { userId?: string; sessionId?: string },
  itemId: string
) {
  const cart = await db.getOrCreateCart(identity);
  const updated = await db.removeCartItem(cart.id, itemId);
  return formatCartResponse(updated);
}

export async function applyCouponToCart(
  identity: { userId?: string; sessionId?: string },
  couponCode: string | null
) {
  const cart = await db.getOrCreateCart(identity);
  if (!couponCode) {
    const updated = await db.setCartCoupon(cart.id, null);
    return formatCartResponse(updated);
  }

  const coupon = await db.findCouponByCode(couponCode.trim().toUpperCase());
  if (!coupon) {
    throw new AppError(404, "INVALID_COUPON", "Coupon code not found");
  }

  const subtotalPaise = cart.items.reduce(
    (sum, item) => sum + item.variant.pricePaise * item.quantity,
    0
  );
  const check = calculateCouponDiscountPaise(coupon, subtotalPaise);
  if (!check.valid) {
    throw new AppError(400, "COUPON_INELIGIBLE", check.reason ?? "Coupon cannot be applied");
  }

  const updated = await db.setCartCoupon(cart.id, coupon.code);
  return formatCartResponse(updated);
}
