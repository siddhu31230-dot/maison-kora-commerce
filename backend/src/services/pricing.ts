import { CouponRecord } from "../db/types.js";

export const FREE_SHIPPING_THRESHOLD_PAISE = 149900; // ₹1,499
export const STANDARD_SHIPPING_PAISE = 9900; // ₹99

export interface PriceBreakdown {
  subtotalPaise: number;
  shippingPaise: number;
  discountPaise: number;
  taxPaise: number; // GST included in MRP (5% apparel / 12-18% objects informational breakdown)
  totalPaise: number;
}

export function calculateShippingPaise(subtotalPaise: number): number {
  if (subtotalPaise <= 0) return 0;
  return subtotalPaise >= FREE_SHIPPING_THRESHOLD_PAISE ? 0 : STANDARD_SHIPPING_PAISE;
}

export function calculateCouponDiscountPaise(
  coupon: CouponRecord | null,
  subtotalPaise: number
): { discountPaise: number; valid: boolean; reason?: string } {
  if (!coupon) return { discountPaise: 0, valid: true };
  if (!coupon.isActive) return { discountPaise: 0, valid: false, reason: "Coupon is inactive" };

  const now = new Date();
  if (coupon.startsAt && now < coupon.startsAt) {
    return { discountPaise: 0, valid: false, reason: "Coupon is not active yet" };
  }
  if (coupon.expiresAt && now > coupon.expiresAt) {
    return { discountPaise: 0, valid: false, reason: "Coupon has expired" };
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return { discountPaise: 0, valid: false, reason: "Coupon usage limit reached" };
  }
  if (subtotalPaise < coupon.minOrderPaise) {
    return {
      discountPaise: 0,
      valid: false,
      reason: `Minimum order of ₹${Math.ceil(coupon.minOrderPaise / 100)} required`,
    };
  }

  let discount =
    coupon.discountType === "PERCENTAGE"
      ? Math.round((subtotalPaise * coupon.discountValue) / 100)
      : coupon.discountValue;

  if (coupon.maxDiscountPaise !== null) {
    discount = Math.min(discount, coupon.maxDiscountPaise);
  }
  discount = Math.min(discount, subtotalPaise);

  return { discountPaise: Math.max(0, discount), valid: true };
}

export function calculateOrderTotals(
  subtotalPaise: number,
  coupon: CouponRecord | null
): PriceBreakdown {
  const { discountPaise } = calculateCouponDiscountPaise(coupon, subtotalPaise);
  const netSubtotal = Math.max(0, subtotalPaise - discountPaise);
  const shippingPaise = calculateShippingPaise(netSubtotal);
  const totalPaise = netSubtotal + shippingPaise;
  // GST-inclusive pricing (5% informational tax share)
  const taxPaise = Math.round((netSubtotal * 5) / 105);

  return {
    subtotalPaise,
    shippingPaise,
    discountPaise,
    taxPaise,
    totalPaise,
  };
}
