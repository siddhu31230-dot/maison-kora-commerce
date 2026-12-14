"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { useStore } from "@/lib/store-context";
import { Product, Review } from "@/types";
import { LUXURY_EASE } from "./MotionPrimitives";
import { ProductCard } from "./ProductCard";
import { SizeGuideModal } from "./SizeGuideModal";

export function ProductDetailClient({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const touchStartX = useRef<number | null>(null);
  const {
    user,
    addToCart,
    pushToast,
    isWishlisted,
    toggleWishlist,
    recentlyViewedSlugs,
    recordRecentlyViewed,
  } = useStore();

  const colors = useMemo(
    () =>
      Array.from(
        new Map(product.variants.map((v) => [v.colorName, v.colorHex])).entries()
      ).map(([name, hex]) => ({ name, hex })),
    [product.variants]
  );

  const sizes = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.size))),
    [product.variants]
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const [selectedColor, setSelectedColor] = useState(colors[0]?.name || "");
  const [selectedSize, setSelectedSize] = useState(sizes[0] || "");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [openSection, setOpenSection] = useState<"details" | "care" | "delivery" | "returns" | null>("details");
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>(product.reviews ?? []);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewCity, setReviewCity] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    recordRecentlyViewed(product.slug);
    let active = true;
    apiFetch<{ items: Product[] }>("/catalog/products?limit=24")
      .then((res) => {
        if (active) setCatalogProducts(res.items);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [product.slug, recordRecentlyViewed]);

  const selectedVariant = useMemo(() => {
    return (
      product.variants.find(
        (v) => v.colorName === selectedColor && v.size === selectedSize && v.isActive
      ) ||
      product.variants.find((v) => v.colorName === selectedColor && v.isActive) ||
      product.variants.find((v) => v.isActive) ||
      product.variants[0]
    );
  }, [product.variants, selectedColor, selectedSize]);

  function handleColorSelect(colorName: string) {
    setSelectedColor(colorName);
    const hasExactSize = product.variants.some(
      (v) => v.colorName === colorName && v.size === selectedSize && v.isActive
    );
    if (!hasExactSize) {
      const firstValid = product.variants.find((v) => v.colorName === colorName && v.isActive);
      if (firstValid) setSelectedSize(firstValid.size);
    }
  }

  const images =
    product.images.length > 0 ? product.images : ["/images/cat-oversized-tee.png"];

  const activePrice = selectedVariant?.pricePaise ?? product.basePricePaise;
  const saved = isWishlisted(product.slug);

  const completeTheLook = useMemo(() => {
    return catalogProducts
      .filter((p) => p.id !== product.id && p.categoryId !== product.categoryId)
      .slice(0, 4);
  }, [catalogProducts, product.id, product.categoryId]);

  const recentlyViewed = useMemo(() => {
    return recentlyViewedSlugs
      .filter((slug) => slug !== product.slug)
      .map((slug) => catalogProducts.find((p) => p.slug === slug))
      .filter((p): p is Product => Boolean(p))
      .slice(0, 4);
  }, [recentlyViewedSlugs, product.slug, catalogProducts]);

  function handleZoomMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }

  function handleSwipeStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleSwipeEnd(e: React.TouchEvent) {
    if (touchStartX.current === null || images.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 36) return;
    setZoomed(false);
    if (delta < 0) {
      setActiveImageIdx((i) => (i + 1) % images.length);
    } else {
      setActiveImageIdx((i) => (i - 1 + images.length) % images.length);
    }
  }

  async function handleAddToCart() {
    if (!selectedVariant) return;
    setAdding(true);
    try {
      await addToCart(selectedVariant.id, quantity);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1600);
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Could not add item");
    } finally {
      setAdding(false);
    }
  }

  function handleBuyNow() {
    if (!selectedVariant) return;
    router.push(`/checkout?buyNow=${encodeURIComponent(selectedVariant.id)}&qty=${quantity}`);
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewComment.trim()) {
      pushToast("error", "Please add both a headline and your review comment");
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await apiFetch<{ review: Review }>(
        `/catalog/products/${product.slug}/reviews`,
        {
          method: "POST",
          body: JSON.stringify({
            rating: reviewRating,
            title: reviewTitle.trim(),
            comment: reviewComment.trim(),
            city: reviewCity.trim() || undefined,
          }),
        },
      );
      setReviews((prev) => [res.review, ...prev]);
      setReviewTitle("");
      setReviewComment("");
      setReviewCity("");
      setReviewFormOpen(false);
      pushToast("success", "Review published");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Could not submit review");
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-28 sm:px-6 sm:py-12 md:pb-16 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-[#77716A]">
        <Link href="/" className="hover:text-[#171717]">
          Home
        </Link>
        <span>/</span>
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-[#171717]">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="truncate text-[#171717]">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Swipeable Crossfade Gallery with Zoom */}
        <div className="space-y-4 lg:col-span-7">
          <div
            onClick={() => setZoomed((z) => !z)}
            onMouseMove={handleZoomMove}
            onMouseLeave={() => setZoomed(false)}
            onTouchStart={handleSwipeStart}
            onTouchEnd={handleSwipeEnd}
            role="button"
            tabIndex={0}
            aria-label={zoomed ? "Zoom out product image" : "Zoom in product image"}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setZoomed((z) => !z);
            }}
            className={`relative aspect-[3/4] w-full overflow-hidden bg-[#FFFFFF] ${
              zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={images[activeImageIdx] || images[0]}
                src={images[activeImageIdx] || images[0]}
                alt={`${product.name} view ${activeImageIdx + 1}`}
                initial={reduced ? false : { opacity: 0.35 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.2 }}
                transition={{ duration: 0.35, ease: LUXURY_EASE }}
                style={{ transformOrigin: zoomOrigin }}
                className={`h-full w-full object-cover transition-transform duration-300 ease-out ${
                  zoomed ? "scale-[1.75]" : "scale-100"
                }`}
              />
            </AnimatePresence>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomed(false);
                    setActiveImageIdx((i) => (i - 1 + images.length) % images.length);
                  }}
                  className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-[#F5F2EC]/85 p-2 text-[#171717] backdrop-blur-sm transition-colors hover:bg-white sm:hidden"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoomed(false);
                    setActiveImageIdx((i) => (i + 1) % images.length);
                  }}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-[#F5F2EC]/85 p-2 text-[#171717] backdrop-blur-sm transition-colors hover:bg-white sm:hidden"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}

            <span className="pointer-events-none absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 border border-[#DBD3C6] bg-[#F5F2EC]/90 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-[#171717] uppercase backdrop-blur-sm">
              {zoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
              {zoomed ? "Reset Zoom" : "Click to Zoom"}
            </span>
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  aria-label={`View angle ${idx + 1}`}
                  onClick={() => {
                    setActiveImageIdx(idx);
                    setZoomed(false);
                  }}
                  className={`aspect-[3/4] overflow-hidden bg-[#FFFFFF] transition-all duration-200 ${
                    activeImageIdx === idx
                      ? "ring-1 ring-[#171717]"
                      : "opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info, Variant Selectors, Actions & Details */}
        <div className="space-y-6 lg:col-span-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9B8B72] uppercase">
                {product.category.name}
              </p>
              <button
                type="button"
                onClick={() => toggleWishlist(product.slug, product.name)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#77716A] hover:text-[#171717]"
              >
                <Heart
                  className={`h-4 w-4 transition-transform ${
                    saved ? "scale-110 fill-[#9B8B72] text-[#9B8B72]" : "text-[#171717]"
                  }`}
                />
                {saved ? "Saved" : "Save"}
              </button>
            </div>

            <h1 className="font-editorial mt-2 text-3xl leading-tight font-normal text-[#171717] sm:text-4xl">
              {product.name}
            </h1>
            {product.subtitle && (
              <p className="mt-1.5 text-xs tracking-wide text-[#77716A]">{product.subtitle}</p>
            )}

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-medium text-[#171717]">
                {formatINR(activePrice)}
              </span>
              {product.compareAtPaise && product.compareAtPaise > activePrice && (
                <span className="text-sm text-[#77716A] line-through">
                  {formatINR(product.compareAtPaise)}
                </span>
              )}
              <span className="text-xs text-[#77716A]">Inclusive of GST</span>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#5A554E]">{product.description}</p>

          {/* Colour Selection */}
          {colors.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold tracking-[0.14em] uppercase">Colour</span>
                <span className="text-[#77716A]">{selectedColor}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleColorSelect(c.name)}
                    className={`inline-flex min-h-[42px] items-center gap-2 border px-3.5 py-2 text-xs font-medium transition-all duration-200 ${
                      selectedColor === c.name
                        ? "border-[#171717] bg-[#171717] text-[#F5F2EC]"
                        : "border-[#DBD3C6] bg-white text-[#171717] hover:border-[#171717]"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/40"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selection + Smooth Active Transition + Size Guide */}
          {sizes.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold tracking-[0.14em] uppercase">Size</span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 font-medium text-[#171717] underline decoration-[#9B8B72] underline-offset-4 hover:text-[#9B8B72]"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  Size Guide
                </button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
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
                      className={`min-h-[42px] min-w-[3.25rem] border px-3.5 py-2 text-xs font-medium transition-all duration-200 ${
                        selectedSize === sz
                          ? "border-[#171717] bg-[#171717] text-[#F5F2EC] shadow-sm"
                          : available
                            ? "border-[#DBD3C6] bg-white text-[#171717] hover:border-[#171717]"
                            : "cursor-not-allowed border-[#DBD3C6]/60 bg-[#EFECE6] text-[#A69A89] line-through opacity-55"
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Add to Bag + Buy Now */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#DBD3C6] bg-white">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="min-h-[46px] px-3.5 hover:bg-[#E8E0D5]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  className="min-h-[46px] px-3.5 hover:bg-[#E8E0D5]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={adding || !selectedVariant}
                onClick={() => void handleAddToCart()}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 bg-[#171717] px-6 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#F5F2EC] uppercase transition-colors hover:bg-[#2F2F2F] disabled:opacity-50"
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4 text-[#9B8B72]" />
                    Added to Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    {adding ? "Adding..." : "Add to Bag"}
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              disabled={!selectedVariant}
              onClick={handleBuyNow}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#171717] bg-transparent px-6 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#171717] uppercase transition-colors hover:bg-[#E8E0D5]"
            >
              <Zap className="h-3.5 w-3.5 text-[#9B8B72]" />
              Buy Now
            </button>
          </div>

          {/* Product Details, Fabric & Care, Delivery, Returns */}
          <div className="divide-y divide-[#DBD3C6] border-y border-[#DBD3C6]">
            {[
              {
                key: "details" as const,
                title: "Product Details",
                body: (
                  <div className="space-y-1.5 text-xs leading-relaxed text-[#77716A]">
                    <p>{product.description}</p>
                    {selectedVariant && (
                      <p className="font-mono-tech pt-1 text-[11px] text-[#77716A]">
                        Reference SKU: {selectedVariant.sku}
                      </p>
                    )}
                  </div>
                ),
              },
              {
                key: "care" as const,
                title: "Fabric & Care",
                body: (
                  <div className="space-y-1.5 text-xs leading-relaxed text-[#77716A]">
                    <p>
                      <strong className="text-[#171717]">Composition:</strong>{" "}
                      {product.fabricDetails || "Combed cotton / archival studio finish."}
                    </p>
                    <p>
                      <strong className="text-[#171717]">Care:</strong>{" "}
                      {product.careInstructions || "Gentle cold wash inside out. Dry in shade."}
                    </p>
                  </div>
                ),
              },
              {
                key: "delivery" as const,
                title: "Delivery Information",
                body: (
                  <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#77716A]">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#9B8B72]" />
                    <p>
                      Produced on demand within 48 hours of order confirmation; delivered across
                      India in 4–7 business days. Complimentary shipping on orders above ₹1,499.
                    </p>
                  </div>
                ),
              },
              {
                key: "returns" as const,
                title: "Returns Policy",
                body: (
                  <div className="space-y-2 text-xs leading-relaxed text-[#77716A]">
                    <div className="flex items-start gap-2.5">
                      <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-[#9B8B72]" />
                      <p>
                        7-day size replacement or full refund for transit damage or print defects
                        through your Client Account.
                      </p>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9B8B72]" />
                      <p>Protected by Razorpay payment verification.</p>
                    </div>
                  </div>
                ),
              },
            ].map((sec) => (
              <div key={sec.key}>
                <button
                  type="button"
                  aria-expanded={openSection === sec.key}
                  onClick={() => setOpenSection(openSection === sec.key ? null : sec.key)}
                  className="flex w-full items-center justify-between py-4 text-left text-[11px] font-semibold tracking-[0.16em] uppercase"
                >
                  <span>{sec.title}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#A69A88] transition-transform duration-300 ${
                      openSection === sec.key ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openSection === sec.key && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: LUXURY_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="pb-4">{sec.body}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-20 border-t border-[#DBD3C6] pt-14" id="reviews">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9B8B72] uppercase">
              Client Notes
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-normal">
              Customer Reviews ({reviews.length})
            </h2>
          </div>
          {user ? (
            <button
              type="button"
              onClick={() => setReviewFormOpen((o) => !o)}
              className="border border-[#171717] px-5 py-2.5 text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors hover:bg-[#171717] hover:text-[#F5F1E9]"
            >
              {reviewFormOpen ? "Close Review Form" : "Write a Review"}
            </button>
          ) : (
            <Link
              href="/account"
              className="border border-[#DBD3C6] bg-white px-5 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-[#171717] uppercase transition-colors hover:border-[#171717]"
            >
              Sign in to Review
            </Link>
          )}
        </div>

        {reviewFormOpen && (
          <form
            onSubmit={(e) => void handleSubmitReview(e)}
            className="mt-6 grid gap-4 border border-[#DBD3C6] bg-white p-6 sm:grid-cols-2"
          >
            <div>
              <label className="block text-[10px] font-semibold tracking-[0.16em] text-[#77716A] uppercase">
                Rating
              </label>
              <div className="mt-2 flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} out of 5`}
                    onClick={() => setReviewRating(star)}
                    className="p-1"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        star <= reviewRating
                          ? "fill-[#171717] text-[#171717]"
                          : "text-[#DBD3C6]"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold tracking-[0.16em] text-[#77716A] uppercase">
                City (Optional)
              </label>
              <input
                type="text"
                value={reviewCity}
                onChange={(e) => setReviewCity(e.target.value)}
                placeholder="e.g. Mumbai"
                className="mt-1.5 w-full border border-[#DBD3C6] px-3 py-2 text-sm focus:border-[#171717] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-semibold tracking-[0.16em] text-[#77716A] uppercase">
                Headline
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Weight, drape, and print finish"
                className="mt-1.5 w-full border border-[#DBD3C6] px-3 py-2 text-sm focus:border-[#171717] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-semibold tracking-[0.16em] text-[#77716A] uppercase">
                Your Review
              </label>
              <textarea
                required
                rows={3}
                minLength={5}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share sizing feedback and fabric impressions."
                className="mt-1.5 w-full border border-[#DBD3C6] px-3 py-2 text-sm focus:border-[#171717] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={submittingReview}
                className="bg-[#171717] px-6 py-3 text-[11px] font-semibold tracking-[0.16em] text-[#F5F1E9] uppercase disabled:opacity-50"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </form>
        )}

        {reviews.length === 0 ? (
          <p className="mt-6 border border-[#DBD3C6] bg-white p-6 text-sm text-[#77716A]">
            No client reviews yet for this piece.
          </p>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="flex flex-col justify-between border border-[#DBD3C6] bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-3.5 w-3.5 ${
                            idx < rev.rating
                              ? "fill-[#171717] text-[#171717]"
                              : "text-[#DBD3C6]"
                          }`}
                        />
                      ))}
                    </div>
                    {rev.isDemoData ? (
                      <span className="border border-[#DBD3C6] px-2 py-0.5 text-[9px] tracking-[0.14em] text-[#77716A] uppercase">
                        Demo Sample
                      </span>
                    ) : (
                      rev.isVerified && (
                        <span className="text-[10px] font-medium tracking-[0.12em] text-[#82786B] uppercase">
                          Verified Client
                        </span>
                      )
                    )}
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-[#171717]">
                    {rev.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#77716A]">
                    {rev.comment}
                  </p>
                </div>
                <p className="mt-4 border-t border-[#EFECE6] pt-3 text-[11px] tracking-[0.12em] text-[#82786B] uppercase">
                  {rev.authorName}
                  {rev.city ? ` · ${rev.city}` : ""}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Complete the Look */}
      {completeTheLook.length > 0 && (
        <section className="mt-20 border-t border-[#DBD3C6] pt-14">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9B8B72] uppercase">
            Styling
          </p>
          <h2 className="font-editorial mt-1 text-3xl font-normal">Complete the Look</h2>
          <div className="mt-8 grid grid-cols-2 gap-5 sm:gap-7 lg:grid-cols-4">
            {completeTheLook.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-[#DBD3C6] pt-14">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9B8B72] uppercase">
            Curated Edit
          </p>
          <h2 className="font-editorial mt-1 text-3xl font-normal">Related Pieces</h2>
          <div className="mt-8 grid grid-cols-2 gap-5 sm:gap-7 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Products */}
      {recentlyViewed.length > 0 && (
        <section className="mt-16 border-t border-[#DBD3C6] pt-14">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9B8B72] uppercase">
            History
          </p>
          <h2 className="font-editorial mt-1 text-3xl font-normal">Recently Viewed</h2>
          <div className="mt-8 grid grid-cols-2 gap-5 sm:gap-7 lg:grid-cols-4">
            {recentlyViewed.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />

      {/* Sticky Mobile Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#DBD3C6] bg-[#F5F2EC]/95 px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
        <div className="flex items-center gap-2">
          <div className="min-w-0 shrink-0 pr-1">
            <p className="max-w-[72px] truncate text-[10px] text-[#77716A]">{selectedSize}</p>
            <p className="text-sm font-medium text-[#171717]">{formatINR(activePrice)}</p>
          </div>
          <button
            type="button"
            disabled={adding || !selectedVariant}
            onClick={() => void handleAddToCart()}
            className="inline-flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-1.5 bg-[#171717] px-3 text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap text-[#F5F2EC] uppercase disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
            <span>{adding ? "Adding..." : "Add to Bag"}</span>
          </button>
          <button
            type="button"
            disabled={!selectedVariant}
            onClick={handleBuyNow}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center border border-[#171717] bg-white px-3.5 text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap text-[#171717] uppercase"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
