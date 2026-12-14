"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShoppingBag, X } from "lucide-react";
import { formatINR } from "@/lib/format";
import { useStore } from "@/lib/store-context";
import { Product } from "@/types";
import { LUXURY_EASE } from "./MotionPrimitives";

function QuickViewContent({ product, onClose }: { product: Product; onClose: () => void }) {
  const { addToCart, pushToast } = useStore();

  const colors = useMemo(
    () =>
      Array.from(new Map(product.variants.map((v) => [v.colorName, v.colorHex])).entries()).map(
        ([name, hex]) => ({ name, hex })
      ),
    [product]
  );

  const sizes = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.size))),
    [product]
  );

  const [selectedColor, setSelectedColor] = useState<string>(colors[0]?.name || "");
  const [selectedSize, setSelectedSize] = useState<string>(sizes[0] || "");
  const [adding, setAdding] = useState(false);

  const selectedVariant = useMemo(() => {
    return (
      product.variants.find(
        (v) => v.colorName === selectedColor && v.size === selectedSize && v.isActive
      ) ||
      product.variants.find((v) => v.colorName === selectedColor && v.isActive) ||
      product.variants.find((v) => v.isActive) ||
      product.variants[0]
    );
  }, [product, selectedColor, selectedSize]);

  function handleColorChange(colorName: string) {
    setSelectedColor(colorName);
    const matches = product.variants.some(
      (v) => v.colorName === colorName && v.size === selectedSize && v.isActive
    );
    if (!matches) {
      const firstValid = product.variants.find((v) => v.colorName === colorName && v.isActive);
      if (firstValid) setSelectedSize(firstValid.size);
    }
  }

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
          <h2 className="font-editorial text-3xl font-normal text-[#171717]">{product.name}</h2>
          <p className="text-lg font-medium text-[#171717]">
            {formatINR(selectedVariant?.pricePaise ?? product.basePricePaise)}
          </p>
          <p className="text-xs leading-relaxed text-[#82786B]">{product.description}</p>

          {colors.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold tracking-[0.16em] uppercase">
                Colour: {selectedColor}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleColorChange(c.name)}
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-xs ${
                      selectedColor === c.name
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
                {sizes.map((sz) => {
                  const available = product.variants.some(
                    (v) => v.colorName === selectedColor && v.size === sz && v.isActive
                  );
                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={!available}
                      onClick={() => setSelectedSize(sz)}
                      className={`border px-3 py-1.5 text-xs font-medium ${
                        selectedSize === sz
                          ? "border-[#171717] bg-[#171717] text-[#F5F1E9]"
                          : available
                            ? "border-[#DDD5C7] bg-white text-[#171717]"
                            : "cursor-not-allowed border-[#DDD5C7]/60 bg-[#EFECE6] text-[#A69A89] line-through opacity-55"
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 space-y-2.5 border-t border-[#DDD5C7] pt-5">
          <button
            type="button"
            disabled={adding || !selectedVariant}
            onClick={() => void handleAdd()}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#171717] px-5 py-3 text-[11px] font-semibold tracking-[0.18em] text-[#F5F1E9] uppercase transition-colors hover:bg-[#2F2F2F] disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {adding ? "Adding..." : "Add to Bag"}
          </button>
          <Link
            href={`/product/${product.slug}`}
            onClick={onClose}
            className="inline-flex w-full items-center justify-center gap-1.5 py-2 text-[11px] font-medium tracking-[0.16em] text-[#171717] uppercase hover:text-[#82786B]"
          >
            View Full Details <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export function QuickViewModal({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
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
          <QuickViewContent key={product.id} product={product} onClose={onClose} />
        </div>
      )}
    </AnimatePresence>
  );
}
