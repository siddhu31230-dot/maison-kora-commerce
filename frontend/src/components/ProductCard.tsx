"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, Heart, Plus } from "lucide-react";
import { formatINR } from "@/lib/format";
import { useStore } from "@/lib/store-context";
import { Product } from "@/types";

export function ProductCard({
  product,
  showQuickAdd = false,
  onQuickView,
}: {
  product: Product;
  showQuickAdd?: boolean;
  onQuickView?: (product: Product) => void;
}) {
  const { isWishlisted, toggleWishlist, addToCart, pushToast } = useStore();
  const [adding, setAdding] = useState(false);

  const primaryImage = product.images[0] || "/images/cat-oversized-tee.png";
  const secondaryImage =
    typeof product.images[1] === "string" && product.images[1].trim().length > 0
      ? product.images[1]
      : undefined;
  const saved = isWishlisted(product.slug);
  const defaultVariant = product.variants.find((v) => v.isActive) || product.variants[0];

  const uniqueColors = Array.from(
    new Map(product.variants.map((v) => [v.colorName, v.colorHex])).entries()
  );

  async function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!defaultVariant || adding) return;
    setAdding(true);
    try {
      await addToCart(defaultVariant.id, 1);
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Could not add item");
    } finally {
      setAdding(false);
    }
  }

  function handleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.slug, product.name);
  }

  return (
    <div className="group relative flex flex-col">
      {/* Pure borderless edge-to-edge luxury image container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#FFFFFF]">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />

          {secondaryImage && secondaryImage !== primaryImage && (
            <img
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Minimal Wishlist & Quick View Icons */}
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F1E9]/85 text-[#171717] backdrop-blur-sm transition-transform hover:scale-110"
          >
            <motion.span
              key={saved ? "saved" : "unsaved"}
              initial={{ scale: 0.75 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 450, damping: 20 }}
              className="inline-flex"
            >
              <Heart
                className={`h-3.5 w-3.5 transition-colors ${
                  saved ? "fill-[#171717] text-[#171717]" : "text-[#171717]/80 hover:text-[#171717]"
                }`}
              />
            </motion.span>
          </button>

          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label={`Quick view ${product.name}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F1E9]/85 text-[#171717] backdrop-blur-sm transition-all hover:scale-110 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Subtle Quick Add Bar */}
        {showQuickAdd && defaultVariant && (
          <button
            type="button"
            disabled={adding}
            onClick={(e) => void handleQuickAdd(e)}
            className="absolute right-0 bottom-0 left-0 z-10 inline-flex items-center justify-center gap-1.5 bg-[#171717]/90 py-2.5 text-[10px] font-medium tracking-[0.2em] text-[#F5F1E9] uppercase backdrop-blur-sm transition-all duration-300 hover:bg-[#171717] sm:translate-y-full sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
          >
            <Plus className="h-3 w-3" />
            {adding ? "Adding..." : `Quick Add • ${defaultVariant.size}`}
          </button>
        )}
      </div>

      {/* Refined Product Metadata */}
      <Link
        href={`/product/${product.slug}`}
        className="mt-4 block space-y-1.5 transition-transform duration-300 sm:group-hover:-translate-y-0.5"
      >
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-sans-ui text-sm leading-snug font-normal text-[#171717] transition-colors group-hover:text-[#A69A88]">
            {product.name}
          </h3>
          <span className="shrink-0 text-sm font-normal text-[#171717]">
            {formatINR(product.basePricePaise)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] tracking-wide text-[#A69A88]">{product.category?.name}</p>
          {uniqueColors.length > 0 && (
            <div className="flex items-center gap-1.5">
              {uniqueColors.map(([name, hex]) => (
                <span
                  key={name}
                  title={name}
                  className="h-2.5 w-2.5 rounded-full border border-[#171717]/20"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          )}
        </div>
      </Link>
    </div>
  );
}
