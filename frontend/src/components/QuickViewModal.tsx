"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShoppingBag, X } from "lucide-react";
import { formatINR } from "@/lib/format";
import { useStore } from "@/lib/store-context";
import { Product } from "@/types";
import { LUXURY_EASE } from "./MotionPrimitives";

export function QuickViewModal({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const { addToCart, pushToast } = useStore();
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [adding, setAdding] = useState(false);

  const colors = useMemo(
    () =>
      product
        ? Array.from(new Map(product.variants.map((v) => [v.colorName, v.colorHex])).entries()).map(
            ([name, hex]) => ({ name, hex })
          )
        : [],
    [product]
  );

  const sizes = useMemo(
    () => (product ? Array.from(new Set(product.variants.map((v) => v.size))) : []),
    [product]
  );

  const activeColor = selectedColor || colors[0]?.name || "";
  const activeSize = selectedSize || sizes[0] || "";

  const selectedVariant = useMemo(() => {
    if (!product) return null;
    return (
      product.variants.find(
        (v) => v.colorName === activeColor && v.size === activeSize && v.isActive
      ) || product.variants[0]
    );
  }, [product, activeColor, activeSize]);

  async function handleAdd() {
    if (!selectedVariant) return;
    setAdding(true);
    try {
      await addToCart(selectedVariant.id, 1);
      onClose();
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Could not add item");
    } finally {
      setAdding(false);
    }
  }

  return (
    <AnimatePresence>
      {product && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view ${product.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            className="relative z-10 grid max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-[#DDD5C7] bg-[#F5F1E9] shadow-2xl sm:grid-cols-12"
          >
            <button
              type="button"
              aria-label="Close quick view"
              onClick={onClose}
              className="absolute top-3 right-3 z-20 rounded-full bg-[#F5F1E9]/90 p-2 text-[#171717] hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="aspect-[3/4] bg-white sm:col-span-6">
              <img
                src={product.images[0] || "/images/cat-oversized-tee.png"}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:col-span-6 sm:p-8">
              <div className="space-y-4">
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#82786B] uppercase">
                  {product.category?.name}
                </p>
                <h2 className="font-editorial text-3xl font-normal text-[#171717]">
                  {product.name}
                </h2>
                <p className="text-lg font-medium text-[#171717]">
                  {formatINR(selectedVariant?.pricePaise ?? product.basePricePaise)}
                </p>
                <p className="text-xs leading-relaxed text-[#82786B]">{product.description}</p>

                {colors.length > 0 && (
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.16em] uppercase">
                      Colour: {activeColor}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {colors.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setSelectedColor(c.name)}
                          className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-xs ${
                            activeColor === c.name
                              ? "border-[#171717] bg-[#171717] text-[#F5F1E9]"
                              : "border-[#DDD5C7] bg-white text-[#171717]"
                          }`}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-white/40"
                            style={{ backgroundColor: c.hex }}
                          />
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {sizes.length > 0 && (
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.16em] uppercase">Size</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`border px-3 py-1.5 text-xs font-medium ${
                            activeSize === sz
                              ? "border-[#171717] bg-[#171717] text-[#F5F1E9]"
                              : "border-[#DDD5C7] bg-white text-[#171717]"
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-2.5 border-t border-[#DDD5C7] pt-5">
                <button
                  type="button"
                  disabled={adding || !selectedVariant}
                  onClick={() => void handleAdd()}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#171717] px-5 py-3 text-[11px] font-semibold tracking-[0.18em] text-[#F5F1E9] uppercase hover:bg-[#2B2B2B] disabled:opacity-50"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  {adding ? "Adding..." : "Add to Bag"}
                </button>
                <Link
                  href={`/product/${product.slug}`}
                  onClick={onClose}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 border border-[#171717] text-[11px] font-semibold tracking-[0.16em] text-[#171717] uppercase hover:bg-white"
                >
                  Full Product Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
