"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Product } from "@/types";
import { ProductCard } from "./ProductCard";
import { QuickViewModal } from "./QuickViewModal";

export interface CollectionQuickTab {
  label: string;
  category?: string;
  collection?: string;
  sort?: "newest" | "bestseller" | "price_asc" | "price_desc";
}

interface CollectionBrowserProps {
  initialProducts: Product[];
  defaultCategory?: string;
  defaultCollection?: string;
  quickTabs?: CollectionQuickTab[];
  emptyHref?: string;
}

const DEFAULT_SIZE_OPTIONS = [
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "One Size",
  "330ml",
  "A3",
  "iPhone 15",
  "iPhone 15 Pro",
  "iPhone 16 Pro",
  "UK 7",
  "UK 8",
  "UK 9",
  "UK 10",
  "UK 11",
];

export function CollectionBrowser({
  initialProducts,
  defaultCategory = "",
  defaultCollection = "",
  quickTabs,
  emptyHref = "/shop",
}: CollectionBrowserProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(initialProducts.length === 0);
  const [loadError, setLoadError] = useState("");
  const [retryTick, setRetryTick] = useState(0);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState(defaultCategory);
  const [activeCollection, setActiveCollection] = useState(defaultCollection);
  const [activeTabLabel, setActiveTabLabel] = useState(quickTabs?.[0]?.label ?? "");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<"newest" | "bestseller" | "price_asc" | "price_desc">("newest");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const isPristine =
    !search.trim() &&
    activeCategory === defaultCategory &&
    activeCollection === defaultCollection &&
    !selectedSize &&
    !selectedColor &&
    !maxPrice &&
    sort === "newest";

  const sizeOptions = useMemo(() => {
    const source = initialProducts.length > 0 ? initialProducts : products;
    const derived = Array.from(
      new Set(source.flatMap((p) => p.variants.filter((v) => v.isActive).map((v) => v.size)))
    );
    return derived.length > 0 ? derived : DEFAULT_SIZE_OPTIONS;
  }, [initialProducts, products]);

  const colorOptions = useMemo(() => {
    const source = initialProducts.length > 0 ? initialProducts : products;
    return Array.from(
      new Set(source.flatMap((p) => p.variants.filter((v) => v.isActive).map((v) => v.colorName)))
    );
  }, [initialProducts, products]);

  useEffect(() => {
    if (isPristine && initialProducts.length > 0 && retryTick === 0) {
      Promise.resolve().then(() => {
        setProducts(initialProducts);
        setLoading(false);
        setLoadError("");
      });
      return;
    }

    let cancelled = false;
    const timer = setTimeout(() => {
      setLoading(true);
      setLoadError("");
      const qs = new URLSearchParams();
      qs.set("limit", "24");
      qs.set("sort", sort);
      if (search.trim()) qs.set("search", search.trim());
      if (activeCategory) qs.set("category", activeCategory);
      if (activeCollection) qs.set("collection", activeCollection);
      if (selectedSize) qs.set("size", selectedSize);
      if (selectedColor) qs.set("color", selectedColor);
      if (maxPrice) qs.set("maxPrice", maxPrice);

      apiFetch<{ items: Product[] }>(`/catalog/products?${qs.toString()}`)
        .then((res) => {
          if (!cancelled) setProducts(Array.isArray(res.items) ? res.items : []);
        })
        .catch((err) => {
          if (!cancelled) {
            setLoadError(
              err instanceof Error ? err.message : "Unable to load collection catalogue."
            );
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    isPristine,
    initialProducts,
    retryTick,
    search,
    activeCategory,
    activeCollection,
    selectedSize,
    selectedColor,
    maxPrice,
    sort,
  ]);

  function handleQuickTab(tab: CollectionQuickTab) {
    setActiveTabLabel(tab.label);
    setActiveCategory(tab.category ?? "");
    setActiveCollection(tab.collection ?? "");
    if (tab.sort) setSort(tab.sort);
  }

  function resetFilters() {
    setSearch("");
    setActiveCategory(defaultCategory);
    setActiveCollection(defaultCollection);
    setActiveTabLabel(quickTabs?.[0]?.label ?? "");
    setSelectedSize("");
    setSelectedColor("");
    setMaxPrice("");
    setSort("newest");
    setLoadError("");
  }

  return (
    <div>
      {quickTabs && quickTabs.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {quickTabs.map((tab) => {
            const active = activeTabLabel === tab.label;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => handleQuickTab(tab)}
                className={`border px-4 py-2 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors ${
                  active
                    ? "border-[#111111] bg-[#111111] text-[#F7F4EE]"
                    : "border-[#DFD6C7] bg-[#F7F4EE] text-[#111111] hover:border-[#111111]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Filter & Sort Controls */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border border-[#DFD6C7] bg-[#F7F4EE] p-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#A69A89]" />
            <input
              type="search"
              aria-label="Search within collection"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search silhouettes..."
              className="w-full border border-[#DFD6C7] bg-white py-2 pr-3 pl-9 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by size"
            value={selectedSize}
            onChange={(e) => setSelectedSize(e.target.value)}
            className="border border-[#DFD6C7] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
          >
            <option value="">All Sizes</option>
            {sizeOptions.map((sz) => (
              <option key={sz} value={sz}>
                Size: {sz}
              </option>
            ))}
          </select>

          {colorOptions.length > 0 && (
            <select
              aria-label="Filter by colour"
              value={selectedColor}
              onChange={(e) => setSelectedColor(e.target.value)}
              className="border border-[#DFD6C7] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              <option value="">All Colours</option>
              {colorOptions.map((c) => (
                <option key={c} value={c}>
                  Colour: {c}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label="Filter by max price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="border border-[#DFD6C7] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
          >
            <option value="">Any Price</option>
            <option value="1500">Under ₹1,500</option>
            <option value="3500">Under ₹3,500</option>
            <option value="5500">Under ₹5,500</option>
            <option value="8000">Under ₹8,000</option>
          </select>

          {!isPristine && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#541C27] underline uppercase"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#A69A89]" />
          <select
            aria-label="Sort collection pieces"
            value={sort}
            onChange={(e) =>
              setSort(e.target.value as "newest" | "bestseller" | "price_asc" | "price_desc")
            }
            className="border border-[#DFD6C7] bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="bestseller">Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-[#A69A89]">Updating curation...</p>
      ) : loadError ? (
        <div className="border border-red-200 bg-red-50/70 p-10 text-center">
          <p className="text-sm font-medium text-red-900">
            Unable to load pieces right now ({loadError}).
          </p>
          <button
            type="button"
            onClick={() => setRetryTick((t) => t + 1)}
            className="mt-4 inline-flex items-center gap-2 border border-[#111111] bg-white px-5 py-2.5 text-[11px] font-semibold tracking-[0.16em] uppercase hover:bg-[#111111] hover:text-[#F7F4EE]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="border border-[#DFD6C7] bg-[#F7F4EE] p-10 text-center">
          <p className="text-sm text-[#242424]">No pieces match these filter criteria.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="border border-[#111111] px-5 py-2.5 text-[11px] font-semibold tracking-[0.16em] uppercase hover:bg-[#111111] hover:text-[#F7F4EE]"
            >
              Reset Filters
            </button>
            <Link
              href={emptyHref}
              className="bg-[#111111] px-6 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-[#F7F4EE] uppercase"
            >
              Explore Full Storefront
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:gap-8 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              showQuickAdd
              onQuickView={(item) => setQuickViewProduct(item)}
            />
          ))}
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
