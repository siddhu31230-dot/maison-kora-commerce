"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatINR } from "@/lib/format";
import { useStore } from "@/lib/store-context";
import { LUXURY_EASE } from "./MotionPrimitives";

export function CartDrawer() {
  const { cart, isCartOpen, setCartOpen, updateCartQty, removeCartItem } = useStore();

  const items = cart?.items ?? [];
  const summary = cart?.summary;
  const freeThreshold = summary?.freeShippingThresholdPaise ?? 149900;
  const progressPct = summary
    ? Math.min(100, Math.round((summary.subtotalPaise / freeThreshold) * 100))
    : 0;

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={() => setCartOpen(false)}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            className="relative z-10 flex h-full w-full max-w-[100vw] flex-col border-l border-[#DBD3C6] bg-[#F5F2EC] shadow-2xl sm:max-w-md"
          >
            <div className="flex items-center justify-between border-b border-[#DBD3C6] px-6 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-[#171717]" />
                <h2 className="font-sans-ui text-xs font-semibold tracking-[0.18em] uppercase">
                  Shopping Bag ({summary?.itemCount ?? 0})
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close bag"
                onClick={() => setCartOpen(false)}
                className="rounded p-1.5 hover:bg-[#E8E0D5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Complimentary shipping meter */}
            <div className="border-b border-[#DBD3C6] bg-[#E8E0D5] px-6 py-3">
              <p className="text-xs text-[#171717]">
                {summary && summary.amountToFreeShippingPaise === 0 && items.length > 0 ? (
                  <span className="font-medium">Complimentary pan-India shipping unlocked.</span>
                ) : (
                  <>
                    Add{" "}
                    <span className="font-semibold">
                      {formatINR(summary?.amountToFreeShippingPaise ?? freeThreshold)}
                    </span>{" "}
                    more for complimentary shipping.
                  </>
                )}
              </p>
              <div className="mt-2 h-1 w-full overflow-hidden bg-[#DBD3C6]">
                <div
                  className="h-full bg-[#9B8B72] transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-8 w-8 text-[#9B8B72]" />
                  <p className="font-editorial mt-3 text-2xl font-normal">Your bag is empty</p>
                  <p className="mt-1 text-xs text-[#77716A]">
                    Each garment is produced to order once confirmed.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCartOpen(false)}
                    className="mt-6 border border-[#171717] px-6 py-2.5 text-[11px] font-semibold tracking-[0.16em] uppercase hover:bg-[#171717] hover:text-[#F5F2EC]"
                  >
                    Explore Collection
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[#DBD3C6]">
                  {items.map((item) => (
                    <li key={item.id} className="flex gap-4 py-4">
                      <Link
                        href={`/product/${item.product.slug}`}
                        onClick={() => setCartOpen(false)}
                        className="h-24 w-20 shrink-0 overflow-hidden border border-[#DBD3C6] bg-[#E8E0D5]"
                      >
                        <img
                          src={item.product.image || "/images/cat-oversized-tee.png"}
                          alt={item.product.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/product/${item.product.slug}`}
                              onClick={() => setCartOpen(false)}
                              className="text-sm font-medium text-[#171717] hover:text-[#9B8B72]"
                            >
                              {item.product.name}
                            </Link>
                            <button
                              type="button"
                              aria-label="Remove item"
                              onClick={() => void removeCartItem(item.id)}
                              className="text-[#77716A] hover:text-[#171717]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs text-[#77716A]">
                            {item.colorName} • Size {item.size}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="inline-flex items-center border border-[#DBD3C6] bg-white">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => void updateCartQty(item.variantId, item.quantity - 1)}
                              className="p-1.5 hover:bg-[#E8E0D5]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-3 text-xs font-medium">{item.quantity}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => void updateCartQty(item.variantId, item.quantity + 1)}
                              className="p-1.5 hover:bg-[#E8E0D5]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-sm font-medium text-[#171717]">
                            {formatINR(item.lineTotalPaise)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && summary && (
              <div className="border-t border-[#DBD3C6] bg-[#F5F2EC] px-6 py-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#77716A]">
                    <span>Subtotal</span>
                    <span>{formatINR(summary.subtotalPaise)}</span>
                  </div>
                  {summary.discountPaise > 0 && (
                    <div className="flex justify-between text-[#9B8B72]">
                      <span>Code ({cart?.couponCode})</span>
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
                  <div className="flex justify-between border-t border-[#DBD3C6] pt-2 text-base font-medium text-[#171717]">
                    <span>Total</span>
                    <span>{formatINR(summary.totalPaise)}</span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={() => setCartOpen(false)}
                    className="inline-flex min-h-[44px] items-center justify-center border border-[#171717] px-4 py-3 text-[11px] font-semibold tracking-[0.14em] uppercase hover:bg-[#E8E0D5]"
                  >
                    View Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setCartOpen(false)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 bg-[#171717] px-4 py-3 text-[11px] font-semibold tracking-[0.14em] text-[#F5F2EC] uppercase hover:bg-[#2F2F2F]"
                  >
                    Checkout
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
