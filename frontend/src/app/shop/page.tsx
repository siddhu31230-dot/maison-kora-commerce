"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Category, Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";
import { ProductGridSkeleton } from "@/components/LoadingSkeleton";
import { QuickViewModal } from "@/components/QuickViewModal";

interface CatalogResponse {
  items: Product[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  facets: {
    sizes: string[];
    colors: Array<{ name: string; hex: string }>;
  };
}

function ShopContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [categories, setCategories] = useState<Category[]>([]);
  const [data, setData] = useState<CatalogResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryTick, setRetryTick] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [desktopCols, setDesktopCols] = useState<3 | 4>(3);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const activeSearch = searchParams.get("search") || "";
  const activeCategory = searchParams.get("category") || "";
  const activeCollection = searchParams.get("collection") || "";
  const activeSize = searchParams.get("size") || "";
  const activeColor = searchParams.get("color") || "";
  const activePrice = searchParams.get("price") || "";
  const activeSort = searchParams.get("sort") || "newest";
  const activePage = Number(searchParams.get("page") || "1");

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (!v) next.delete(k);
        else next.set(k, v);
      }
      if (!("page" in updates)) {
        next.delete("page");
      }
      router.push(`/shop?${next.toString()}`);
    },
    [router, searchParams]
  );

  useEffect(() => {
    apiFetch<{ categories: Category[] }>("/catalog/categories")
      .then((res) => setCategories(res.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams();
    if (activeSearch) qs.set("search", activeSearch);
    if (activeCategory) qs.set("category", activeCategory);
    if (activeCollection) qs.set("collection", activeCollection);
    if (activeSize) qs.set("size", activeSize);
    if (activeColor) qs.set("color", activeColor);
    if (searchParams.get("featured") === "true") qs.set("featured", "true");
    if (searchParams.get("newArrival") === "true") qs.set("newArrival", "true");
    if (activePrice === "under-1500") qs.set("maxPrice", "1500");
    if (activePrice === "1500-4000") {
      qs.set("minPrice", "1500");
      qs.set("maxPrice", "4000");
    }
    if (activePrice === "above-4000") qs.set("minPrice", "4000");
    qs.set("sort", activeSort);
    qs.set("page", String(activePage));
    qs.set("limit", "12");

    Promise.resolve().then(() => {
      if (active) {
        setLoading(true);
        setLoadError("");
      }
    });

    apiFetch<CatalogResponse>(`/catalog/products?${qs.toString()}`)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : "Unable to load catalogue.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [
    searchParams,
    activeSearch,
    activeCategory,
    activeCollection,
    activeSize,
    activeColor,
    activePrice,
    activeSort,
    activePage,
    retryTick,
  ]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParams({ search: searchInput.trim() || null });
  }

  function clearAllFilters() {
    setSearchInput("");
    router.push("/shop");
  }

  const activeChips: Array<{ label: string; clear: () => void }> = [];
  if (activeSearch)
    activeChips.push({ label: `Search: "${activeSearch}"`, clear: () => updateParams({ search: null }) });
  if (activeCategory) {
    const catName = categories.find((c) => c.slug === activeCategory)?.name || activeCategory;
    activeChips.push({ label: catName, clear: () => updateParams({ category: null }) });
  }
  if (activeCollection)
    activeChips.push({
      label: activeCollection.replace(/-/g, " "),
      clear: () => updateParams({ collection: null }),
    });
  if (activePrice)
    activeChips.push({ label: `Price: ${activePrice}`, clear: () => updateParams({ price: null }) });
  if (activeSize)
    activeChips.push({ label: `Size: ${activeSize}`, clear: () => updateParams({ size: null }) });
  if (activeColor)
    activeChips.push({ label: `Colour: ${activeColor}`, clear: () => updateParams({ color: null }) });

  const filterSidebar = (
    <div className="space-y-8 text-sm">
      <div>
        <h3 className="font-sans-ui text-[10px] font-semibold tracking-[0.2em] text-[#77716A] uppercase">
          Category
        </h3>
        <div className="mt-3.5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              updateParams({ category: null });
              setMobileFiltersOpen(false);
            }}
            className={`text-left text-xs ${
              !activeCategory ? "font-semibold text-[#171717]" : "text-[#77716A] hover:text-[#171717]"
            }`}
          >
            All Pieces
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                updateParams({ category: cat.slug });
                setMobileFiltersOpen(false);
              }}
              className={`text-left text-xs ${
                activeCategory === cat.slug
                  ? "font-semibold text-[#171717] underline decoration-[#9B8B72] decoration-2 underline-offset-4"
                  : "text-[#77716A] hover:text-[#171717]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-sans-ui text-[10px] font-semibold tracking-[0.2em] text-[#77716A] uppercase">
          Price (INR)
        </h3>
        <div className="mt-3.5 flex flex-col gap-2.5 text-xs">
          {[
            { id: "", label: "All Prices" },
            { id: "under-1500", label: "Under ₹1,500" },
            { id: "1500-4000", label: "₹1,500 – ₹4,000" },
            { id: "above-4000", label: "Above ₹4,000" },
          ].map((p) => (
            <button
              key={p.id || "all"}
              type="button"
              onClick={() => {
                updateParams({ price: p.id || null });
                setMobileFiltersOpen(false);
              }}
              className={`text-left ${
                activePrice === p.id
                  ? "font-semibold text-[#171717] underline decoration-[#9B8B72] decoration-2 underline-offset-4"
                  : "text-[#77716A] hover:text-[#171717]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {data?.facets.sizes && data.facets.sizes.length > 0 && (
        <div>
          <h3 className="font-sans-ui text-[10px] font-semibold tracking-[0.2em] text-[#77716A] uppercase">
            Size / Variant
          </h3>
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {data.facets.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => updateParams({ size: activeSize === size ? null : size })}
                className={`border px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeSize === size
                    ? "border-[#171717] bg-[#171717] text-[#F5F2EC]"
                    : "border-[#D9D2C7] bg-white text-[#171717] hover:border-[#171717]"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {data?.facets.colors && data.facets.colors.length > 0 && (
        <div>
          <h3 className="font-sans-ui text-[10px] font-semibold tracking-[0.2em] text-[#77716A] uppercase">
            Colour
          </h3>
          <div className="mt-3.5 flex flex-col gap-2.5">
            {data.facets.colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => updateParams({ color: activeColor === c.name ? null : c.name })}
                className="flex items-center gap-2.5 text-left text-xs"
              >
                <span
                  className={`h-3.5 w-3.5 rounded-full border ${
                    activeColor === c.name
                      ? "ring-2 ring-[#9B8B72] ring-offset-1"
                      : "border-[#171717]/30"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
                <span className={activeColor === c.name ? "font-semibold text-[#171717]" : "text-[#77716A]"}>
                  {c.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          clearAllFilters();
          setMobileFiltersOpen(false);
        }}
        className="min-h-[42px] w-full border border-[#D9D2C7] bg-white py-2 text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors hover:border-[#171717]"
      >
        Clear Filters
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header + Search + Sort + Grid Switcher */}
      <div className="flex flex-col justify-between gap-5 border-b border-[#D9D2C7] pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9B8B72] uppercase">
            Catalogue
          </p>
          <h1 className="font-editorial mt-1 text-4xl font-normal sm:text-5xl">
            {activeCategory
              ? categories.find((c) => c.slug === activeCategory)?.name || "Shop"
              : activeCollection
                ? activeCollection.replace(/-/g, " ").toUpperCase()
                : "All Editions"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-64 sm:flex-initial">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search silhouettes..."
              className="min-h-[42px] w-full border border-[#D9D2C7] bg-white py-2 pr-9 pl-3 text-xs text-[#171717] placeholder-[#77716A] focus:border-[#171717] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[#77716A]"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          <select
            aria-label="Sort products"
            value={activeSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="min-h-[42px] border border-[#D9D2C7] bg-white px-3 py-2 text-xs font-medium text-[#171717] focus:border-[#171717] focus:outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="bestseller">Sort: Best Selling</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <div className="hidden items-center border border-[#D9D2C7] bg-white lg:inline-flex">
            <button
              type="button"
              onClick={() => setDesktopCols(3)}
              className={`px-2.5 py-2 text-[11px] font-semibold ${
                desktopCols === 3 ? "bg-[#171717] text-[#F5F2EC]" : "text-[#77716A]"
              }`}
            >
              3 Col
            </button>
            <button
              type="button"
              onClick={() => setDesktopCols(4)}
              className={`px-2.5 py-2 text-[11px] font-semibold ${
                desktopCols === 4 ? "bg-[#171717] text-[#F5F2EC]" : "text-[#77716A]"
              }`}
            >
              4 Col
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#171717] bg-white px-3.5 py-2 text-xs font-semibold tracking-wider uppercase lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </button>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1.5 border border-[#D9D2C7] bg-[#EAE5DC] px-3 py-1 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717]"
            >
              {chip.label}
              <X className="h-3 w-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-medium text-[#77716A] underline hover:text-[#171717]"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main Grid */}
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">{filterSidebar}</aside>

        <div className="lg:col-span-9">
          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : loadError ? (
            <div className="border border-red-200 bg-red-50/70 p-14 text-center">
              <p className="font-editorial text-2xl font-normal text-red-900">
                Unable to load catalogue
              </p>
              <p className="mt-1 text-xs text-red-800">{loadError}</p>
              <button
                type="button"
                onClick={() => setRetryTick((t) => t + 1)}
                className="mt-6 bg-[#171717] px-6 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-[#F5F2EC] uppercase hover:bg-[#2A2A2A]"
              >
                Retry
              </button>
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="border border-[#D9D2C7] bg-white p-14 text-center">
              <Filter className="mx-auto h-8 w-8 text-[#9B8B72]" />
              <p className="font-editorial mt-3 text-2xl font-normal">No matching pieces found</p>
              <p className="mt-1 text-xs text-[#77716A]">
                Try clearing a size, price, or category filter to view more silhouettes.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-6 bg-[#171717] px-6 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-[#F5F2EC] uppercase hover:bg-[#2A2A2A]"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="mb-5 flex items-center justify-between text-xs text-[#77716A]">
                <span>
                  Showing {data.items.length} of {data.pagination.total} pieces
                </span>
              </div>

              <div
                className={`grid grid-cols-2 gap-5 sm:gap-7 ${
                  desktopCols === 4 ? "md:grid-cols-3 lg:grid-cols-4" : "md:grid-cols-3"
                }`}
              >
                {data.items.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    showQuickAdd
                    onQuickView={(p) => setQuickViewProduct(p)}
                  />
                ))}
              </div>

              {data.pagination.totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-2">
                  {Array.from({ length: data.pagination.totalPages }).map((_, idx) => {
                    const p = idx + 1;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => updateParams({ page: String(p) })}
                        className={`h-9 w-9 border text-xs font-semibold ${
                          p === data.pagination.page
                            ? "border-[#171717] bg-[#171717] text-[#F5F2EC]"
                            : "border-[#D9D2C7] bg-white text-[#171717] hover:border-[#171717]"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/45" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative z-10 h-full w-80 max-w-[88vw] overflow-y-auto bg-[#F5F2EC] p-6">
            <div className="mb-6 flex items-center justify-between border-b border-[#D9D2C7] pb-3">
              <span className="text-xs font-semibold tracking-[0.16em] uppercase">
                Filter Catalogue
              </span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {filterSidebar}
          </div>
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <ProductGridSkeleton count={8} />
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
