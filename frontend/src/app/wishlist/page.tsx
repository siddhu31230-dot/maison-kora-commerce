"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useStore } from "@/lib/store-context";
import { Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";
import { ProductGridSkeleton } from "@/components/LoadingSkeleton";

export default function WishlistPage() {
  const { wishlistSlugs } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ items: Product[] }>("/catalog/products?limit=48")
      .then((res) => {
        if (active) setProducts(res.items);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const savedProducts = products.filter((p) => wishlistSlugs.includes(p.slug));

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D9D2C7] pb-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9B8B72] uppercase">
            Saved Wardrobe
          </p>
          <h1 className="font-editorial mt-1 text-4xl font-normal">Wishlist</h1>
        </div>
        <span className="text-xs text-[#77716A]">
          Saved locally in your browser ({savedProducts.length}{" "}
          {savedProducts.length === 1 ? "piece" : "pieces"})
        </span>
      </div>

      {loading ? (
        <div className="mt-10">
          <ProductGridSkeleton count={4} />
        </div>
      ) : savedProducts.length === 0 ? (
        <div className="my-12 border border-[#D9D2C7] bg-white p-14 text-center">
          <Heart className="mx-auto h-9 w-9 text-[#9B8B72]" />
          <h2 className="font-editorial mt-4 text-2xl font-normal">Your wishlist is empty</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#77716A]">
            Tap the heart icon on any silhouette to curate your personal shortlist.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 bg-[#171717] px-7 py-3 text-[11px] font-semibold tracking-[0.18em] text-[#F5F2EC] uppercase hover:bg-[#2A2A2A]"
          >
            Explore Catalogue
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-5 sm:gap-8 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} showQuickAdd />
          ))}
        </div>
      )}
    </div>
  );
}
