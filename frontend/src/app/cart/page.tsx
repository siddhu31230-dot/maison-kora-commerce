"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { formatINR } from "@/lib/format";
import { useStore } from "@/lib/store-context";

export default function CartPage() {
  const { cart, cartLoading, updateCartQty, removeCartItem, applyCoupon, pushToast } = useStore();
  const [couponInput, setCouponInput] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const items = cart?.items ?? [];
  const summary = cart?.summary;

  async function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    try {
      await applyCoupon(couponInput.trim());
      setCouponInput("");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Invalid coupon");
    } finally {
      setApplyingCoupon(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#D9D2C7] pb-6">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9B8B72] uppercase">
          Your Selection
        </p>
        <h1 className="font-editorial mt-1 text-4xl font-normal">Shopping Bag</h1>
      </div>

      {cartLoading && !cart ? (
        <div className="py-16 text-center text-sm text-[#77716A]">Loading your bag...</div>
      ) : items.length === 0 ? (
        <div className="my-12 border border-[#D9D2C7] bg-white p-14 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#9B8B72]" />
          <h2 className="font-editorial mt-4 text-2xl font-normal">Your shopping bag is empty</h2>
          <p className="mt-2 text-sm text-[#77716A]">
            Explore our considered essentials made to order in India.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 bg-[#171717] px-7 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#F5F2EC] uppercase hover:bg-[#2F2F2F]"
          >
            Explore Collection
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ul className="divide-y divide-[#D9D2C7] border-y border-[#D9D2C7]">
              {items.map((item) => (
                <li key={item.id} className="flex gap-5 py-6">
                  <Link
                    href={`/product/${item.product.slug}`}
                    className="h-32 w-24 shrink-0 overflow-hidden border border-[#D9D2C7] bg-[#EAE5DC]"
                  >
                    <img
                      src={item.product.image || "/images/cat-oversized-tee.png"}
                      alt={item.product.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link
                          href={`/product/${item.product.slug}`}
                          className="font-editorial text-xl font-normal text-[#171717] hover:text-[#9B8B72]"
                        >
                          {item.product.name}
                        </Link>
                        <p className="mt-1 text-xs text-[#77716A]">
                          {item.colorName} • Size {item.size}
                        </p>
                        <p className="font-mono-tech mt-0.5 text-[11px] text-[#77716A]">
                          SKU: {item.sku}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void removeCartItem(item.id)}
                        className="inline-flex items-center gap-1 text-xs text-[#77716A] hover:text-[#171717]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-4">
                      <div className="inline-flex items-center border border-[#D9D2C7] bg-white">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => void updateCartQty(item.variantId, item.quantity - 1)}
                          className="p-2 hover:bg-[#EAE5DC]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-4 text-xs font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => void updateCartQty(item.variantId, item.quantity + 1)}
                          className="p-2 hover:bg-[#EAE5DC]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-[#171717]">
                          {formatINR(item.lineTotalPaise)}
                        </p>
                        <p className="text-[11px] text-[#77716A]">
                          {formatINR(item.unitPricePaise)} each
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-4">
            <div className="border border-[#D9D2C7] bg-white p-6">
              <h2 className="font-editorial text-2xl font-normal">Order Summary</h2>

              {/* Promotional Code */}
              <form onSubmit={handleApplyCoupon} className="mt-4 flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#77716A]" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Promo code (e.g. NOWEAR10)"
                    className="w-full border border-[#D9D2C7] py-2 pr-3 pl-8 text-xs uppercase focus:border-[#171717] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={applyingCoupon}
                  className="border border-[#171717] px-4 py-2 text-[11px] font-semibold tracking-wider uppercase hover:bg-[#171717] hover:text-[#F5F2EC]"
                >
                  Apply
                </button>
              </form>

              {cart?.couponCode && (
                <div className="mt-2 flex items-center justify-between text-xs text-[#9B8B72]">
                  <span>Applied: {cart.couponCode}</span>
                  <button
                    type="button"
                    onClick={() => void applyCoupon(null)}
                    className="underline"
                  >
                    Remove
                  </button>
                </div>
              )}

              {summary && (
                <div className="mt-6 space-y-2.5 border-t border-[#D9D2C7] pt-4 text-sm">
                  <div className="flex justify-between text-[#77716A]">
                    <span>Subtotal</span>
                    <span>{formatINR(summary.subtotalPaise)}</span>
                  </div>
                  {summary.discountPaise > 0 && (
                    <div className="flex justify-between text-[#9B8B72]">
                      <span>Code Discount</span>
                      <span>-{formatINR(summary.discountPaise)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#77716A]">
                    <span>Shipping</span>
                    <span>
                      {summary.shippingPaise === 0
                        ? "Complimentary"
                        : formatINR(summary.shippingPaise)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-[#77716A]">
                    <span>Included GST (5%)</span>
                    <span>{formatINR(summary.taxPaise)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#D9D2C7] pt-3 text-base font-medium text-[#171717]">
                    <span>Total Payable</span>
                    <span>{formatINR(summary.totalPaise)}</span>
                  </div>
                </div>
              )}

              <Link
                href="/checkout"
                className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#171717] px-6 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#F5F2EC] uppercase hover:bg-[#2F2F2F]"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
