"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Heart,
  Menu,
  Search,
  Shield,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { useStore } from "@/lib/store-context";
import { Product } from "@/types";
import { LUXURY_EASE } from "./MotionPrimitives";

type MegaKey = "women" | "men" | "collections" | "accessories" | null;

const MEGA_MENU_DATA: Record<
  Exclude<MegaKey, null>,
  {
    links: Array<{ label: string; href: string }>;
    features: Array<{ title: string; subtitle: string; image: string; href: string }>;
  }
> = {
  women: {
    links: [
      { label: "Women's Campaign", href: "/collections/women" },
      { label: "Western Wear & Sets", href: "/collections/western-wear" },
      { label: "Modern Outerwear", href: "/collections/outerwear" },
      { label: "Classic & Oversized Tees", href: "/collections/t-shirts" },
      { label: "Modern Bags", href: "/collections/modern-bags" },
      { label: "Modern Footwear", href: "/collections/footwear" },
    ],
    features: [
      {
        title: "Western & Linen Sets",
        subtitle: "Contemporary Tailoring",
        image: "/images/prod-western-set.webp",
        href: "/collections/western-wear",
      },
      {
        title: "Architectural Bags",
        subtitle: "Crossbody & Weekenders",
        image: "/images/prod-burgundy-crossbody.webp",
        href: "/collections/modern-bags",
      },
    ],
  },
  men: {
    links: [
      { label: "Men's Campaign", href: "/collections/men" },
      { label: "Western Wear & Overshirts", href: "/collections/western-wear" },
      { label: "Modern Outerwear", href: "/collections/outerwear" },
      { label: "Oversized T-Shirts", href: "/collections/oversized-t-shirts" },
      { label: "Hoodies & Sweatshirts", href: "/collections/hoodies" },
      { label: "Modern Shoes", href: "/collections/footwear" },
    ],
    features: [
      {
        title: "Western Overshirts & Trousers",
        subtitle: "Architectural Silhouette",
        image: "/images/prod-western-overshirt.webp",
        href: "/collections/western-wear",
      },
      {
        title: "Modern Era Footwear",
        subtitle: "Court Sneakers & Boots",
        image: "/images/prod-modern-shoes.webp",
        href: "/collections/footwear",
      },
    ],
  },
  collections: {
    links: [
      { label: "Monolith 01 Capsule", href: "/collections/monolith-01" },
      { label: "Western Wear", href: "/collections/western-wear" },
      { label: "Modern Outerwear", href: "/collections/outerwear" },
      { label: "Modern Bags", href: "/collections/modern-bags" },
      { label: "Modern Footwear", href: "/collections/footwear" },
      { label: "Oversized & Classic Tees", href: "/collections/oversized-t-shirts" },
      { label: "Hoodies & Sweatshirts", href: "/collections/hoodies" },
    ],
    features: [
      {
        title: "The New Collection",
        subtitle: "Season 01 Campaign",
        image: "/images/new-drop-campaign.png",
        href: "/collections/monolith-01",
      },
      {
        title: "Deccan Archive",
        subtitle: "Modernist Graphics & Prints",
        image: "/images/hero-editorial.png",
        href: "/collections/deccan-archive",
      },
    ],
  },
  accessories: {
    links: [
      { label: "Bags & Totes", href: "/shop?category=tote-bags" },
      { label: "Washed Caps", href: "/shop?category=caps" },
      { label: "Ceramic Mugs", href: "/shop?category=mugs" },
      { label: "Archival Posters", href: "/shop?category=posters" },
      { label: "Phone Cases", href: "/shop?category=phone-cases" },
    ],
    features: [
      {
        title: "Everyday Carry",
        subtitle: "12 oz Duck Canvas",
        image: "/images/cat-tote.png",
        href: "/shop?category=tote-bags",
      },
      {
        title: "Studio Objects",
        subtitle: "Ceramics, Prints & Cases",
        image: "/images/cat-poster-case.png",
        href: "/shop?collection=object-series",
      },
    ],
  },
};

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cart, setCartOpen, wishlistSlugs } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [activeMega, setActiveMega] = useState<MegaKey>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [announcementText, setAnnouncementText] = useState(
    "Complimentary Shipping on Selected Orders Above ₹1,499",
  );

  const itemCount = cart?.summary.itemCount ?? 0;
  const wishlistCount = wishlistSlugs.length;
  const isHeroHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const stored = JSON.parse(
          localStorage.getItem("nowear_recent_searches") ||
            localStorage.getItem("kora_recent_searches") ||
            "[]"
        );
        if (Array.isArray(stored)) setRecentSearches(stored.slice(0, 5));
      } catch {}
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ content?: { announcementText?: string } }>("/catalog/content")
      .then((res) => {
        if (!cancelled && res.content?.announcementText) {
          setAnnouncementText(res.content.announcementText);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!searchOpen || q.length < 2) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      setSearchLoading(true);
      apiFetch<{ items: Product[] }>(
        `/catalog/products?search=${encodeURIComponent(q)}&limit=5`,
      )
        .then((res) => {
          if (!cancelled) setSearchResults(res.items);
        })
        .catch(() => {
          if (!cancelled) setSearchResults([]);
        })
        .finally(() => {
          if (!cancelled) setSearchLoading(false);
        });
    }, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, searchOpen]);

  function saveRecentSearch(q: string) {
    if (!q) return;
    setRecentSearches((prev) => {
      const next = [q, ...prev.filter((s) => s.toLowerCase() !== q.toLowerCase())].slice(0, 5);
      try {
        localStorage.setItem("nowear_recent_searches", JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  function clearRecentSearches() {
    setRecentSearches([]);
    try {
      localStorage.removeItem("nowear_recent_searches");
      localStorage.removeItem("kora_recent_searches");
    } catch {}
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) saveRecentSearch(q);
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  }

  const transparentMode = isHeroHome && !scrolled && !activeMega && !searchOpen && !mobileOpen;

  const navItemClass = transparentMode
    ? "relative py-2 text-[#F7F4EE] transition-colors hover:text-[#D5C4A5] after:absolute after:bottom-1 after:left-0 after:h-[1px] after:w-full after:origin-left after:scale-x-0 after:bg-[#F7F4EE] after:transition-transform after:duration-300 hover:after:scale-x-100"
    : "relative py-2 text-[#111111] transition-colors hover:text-[#A69A89] after:absolute after:bottom-1 after:left-0 after:h-[1px] after:w-full after:origin-left after:scale-x-0 after:bg-[#111111] after:transition-transform after:duration-300 hover:after:scale-x-100";

  return (
    <>
      <header
        onMouseLeave={() => setActiveMega(null)}
        className={`z-40 transition-all duration-300 ${
          isHeroHome ? "fixed inset-x-0 top-0" : "sticky top-0"
        } ${
          transparentMode
            ? "border-b border-white/10 bg-gradient-to-b from-[#111111]/82 to-transparent"
            : "border-b border-[#DFD6C7] bg-[#F7F4EE]/95 backdrop-blur-md"
        }`}
      >
        {/* Slim Dark Announcement Strip */}
        <div className="bg-[#111111] px-4 py-2 text-center text-[10px] font-medium tracking-[0.22em] text-[#F7F4EE] uppercase sm:text-[11px]">
          {announcementText}
        </div>

        {/* Navigation Row */}
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-6 lg:px-8">
          {/* Left: Mobile Toggle + Brand Wordmark */}
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
              className={`inline-flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded p-1.5 lg:hidden ${
                transparentMode ? "text-[#F5F1E9] hover:bg-white/10" : "text-[#171717] hover:bg-[#D5C4A5]/30"
              }`}
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5">
              <img
                src={
                  transparentMode
                    ? "/images/nowear-crest-light.webp"
                    : "/images/nowear-crest-dark.webp"
                }
                alt=""
                aria-hidden="true"
                className="h-6 w-auto shrink-0 object-contain sm:h-7"
              />
              <img
                src={
                  transparentMode
                    ? "/images/nowear-wordmark-light.webp"
                    : "/images/nowear-wordmark.webp"
                }
                alt={BRAND_CONFIG.name}
                className="h-3.5 w-auto shrink-0 object-contain sm:h-[17px]"
              />
            </Link>
          </div>

          {/* Centre: Luxury Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-5 text-[11px] font-medium tracking-[0.16em] uppercase lg:flex xl:gap-7"
          >
            <Link
              href="/"
              onMouseEnter={() => setActiveMega(null)}
              className={navItemClass}
            >
              Home
            </Link>
            <Link
              href="/collections/men"
              onMouseEnter={() => setActiveMega("men")}
              onClick={() => setActiveMega(null)}
              className={navItemClass}
            >
              Men
            </Link>
            <Link
              href="/collections/women"
              onMouseEnter={() => setActiveMega("women")}
              onClick={() => setActiveMega(null)}
              className={navItemClass}
            >
              Women
            </Link>
            <button
              type="button"
              onMouseEnter={() => setActiveMega("collections")}
              onClick={() => setActiveMega((v) => (v === "collections" ? null : "collections"))}
              className={navItemClass}
            >
              Collections
            </button>
            <Link
              href="/lookbook"
              onMouseEnter={() => setActiveMega(null)}
              className={navItemClass}
            >
              Lookbook
            </Link>
            <Link
              href="/world"
              onMouseEnter={() => setActiveMega(null)}
              className={navItemClass}
            >
              Our Story
            </Link>
            <Link
              href="/journal"
              onMouseEnter={() => setActiveMega(null)}
              className={navItemClass}
            >
              Journal
            </Link>
          </nav>

          {/* Right: Search, Account, Wishlist, Shopping Bag */}
          <div
            className={`flex shrink-0 items-center gap-0.5 transition-colors sm:gap-3 ${
              transparentMode ? "text-[#F5F1E9]" : "text-[#171717]"
            }`}
          >
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className={`hidden border px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors sm:inline-flex sm:items-center sm:gap-1 ${
                  transparentMode
                    ? "border-[#D5C4A5] text-[#F5F1E9] hover:bg-[#F5F1E9] hover:text-[#171717]"
                    : "border-[#A69A88] text-[#171717] hover:bg-[#171717] hover:text-[#F5F1E9]"
                }`}
              >
                <Shield className="h-3 w-3" />
                Admin
              </Link>
            )}

            <button
              type="button"
              aria-label="Search"
              onClick={() => {
                setSearchOpen((v) => !v);
                setActiveMega(null);
              }}
              className="hidden min-h-[40px] min-w-[40px] items-center justify-center rounded transition-colors hover:bg-[#D5C4A5]/25 sm:inline-flex"
            >
              <Search className="h-[18px] w-[18px] stroke-[1.5]" />
            </button>

            <Link
              href="/account"
              aria-label={user ? `Account (${user.name})` : "Account"}
              className="inline-flex min-h-[38px] min-w-[36px] items-center justify-center rounded transition-colors hover:bg-[#D5C4A5]/25 sm:min-h-[40px] sm:min-w-[40px]"
            >
              <User className="h-[17px] w-[17px] stroke-[1.5] sm:h-[18px] sm:w-[18px]" />
            </Link>

            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishlistCount})`}
              className="relative inline-flex min-h-[38px] min-w-[36px] items-center justify-center rounded transition-colors hover:bg-[#D5C4A5]/25 sm:min-h-[40px] sm:min-w-[40px]"
            >
              <Heart className="h-[17px] w-[17px] stroke-[1.5] sm:h-[18px] sm:w-[18px]" />
              <AnimatePresence>
                {wishlistCount > 0 && (
                  <motion.span
                    key={wishlistCount}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-1.5 right-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D5C4A5] px-1 text-[9px] font-semibold text-[#171717]"
                  >
                    {wishlistCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Shopping bag (${itemCount})`}
              className="relative inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded px-1.5 text-xs font-medium tracking-[0.08em] whitespace-nowrap uppercase transition-colors hover:bg-[#D5C4A5]/25 sm:min-h-[40px] sm:gap-1.5 sm:px-2"
            >
              <ShoppingBag className="h-[17px] w-[17px] stroke-[1.5] sm:h-[18px] sm:w-[18px]" />
              <motion.span
                key={itemCount}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.25 }}
                className="text-[11px] font-semibold"
              >
                ({itemCount})
              </motion.span>
            </button>
          </div>
        </div>

        {/* Desktop Mega-Menu with Large Editorial Category Images */}
        <AnimatePresence>
          {activeMega && (
            <motion.div
              key={activeMega}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: LUXURY_EASE }}
              className="hidden border-t border-[#DFD6C7] bg-[#F5F1E9] shadow-xl lg:block"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-12 gap-10 px-8 py-10">
                <div className="col-span-4 border-r border-[#DFD6C7] pr-8">
                  <p className="text-[10px] font-semibold tracking-[0.22em] text-[#A69A88] uppercase">
                    {activeMega}
                  </p>
                  <ul className="mt-5 space-y-3 text-sm">
                    {MEGA_MENU_DATA[activeMega].links.map((item) => (
                      <li key={item.label}>
                        <Link
                          href={item.href}
                          onClick={() => setActiveMega(null)}
                          className="group inline-flex items-center gap-2 text-[#171717] transition-colors hover:text-[#A69A88]"
                        >
                          <span>{item.label}</span>
                          <ArrowRight className="h-3 w-3 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="col-span-8 grid grid-cols-2 gap-6">
                  {MEGA_MENU_DATA[activeMega].features.map((feat) => (
                    <Link
                      key={feat.title}
                      href={feat.href}
                      onClick={() => setActiveMega(null)}
                      className="group block"
                    >
                      <div className="h-56 w-full overflow-hidden bg-[#D5C4A5]/30">
                        <img
                          src={feat.image}
                          alt={feat.title}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                      <p className="mt-3 text-[10px] font-semibold tracking-[0.2em] text-[#A69A88] uppercase">
                        {feat.subtitle}
                      </p>
                      <p className="font-editorial mt-0.5 text-xl font-normal text-[#171717]">
                        {feat.title}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop Search Slide-down with Live Autocomplete */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: LUXURY_EASE }}
              className="overflow-hidden border-t border-[#DFD6C7] bg-[#F7F4EE] px-4 sm:px-6 lg:px-8"
            >
              <div className="mx-auto max-w-3xl py-4">
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex items-center gap-3"
                >
                  <Search className="h-4 w-4 shrink-0 text-[#A69A89]" />
                  <input
                    type="search"
                    autoFocus
                    aria-label="Search pieces and collections"
                    value={searchQuery}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSearchQuery(val);
                      if (val.trim().length < 2) setSearchResults([]);
                    }}
                    placeholder="Search silhouettes, hoodies, bags, objects..."
                    className="w-full border-b border-[#DFD6C7] bg-transparent py-2 text-sm text-[#111111] placeholder-[#A69A89] focus:border-[#111111] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-[#111111] px-5 py-2 text-[11px] font-semibold tracking-[0.16em] text-[#F7F4EE] uppercase hover:bg-[#242424]"
                  >
                    Search
                  </button>
                  <button
                    type="button"
                    aria-label="Close search"
                    onClick={() => setSearchOpen(false)}
                    className="p-2 text-[#A69A89] hover:text-[#111111]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </form>

                {/* Live Autocomplete & Recent Searches */}
                <div className="mt-3 space-y-3 border-t border-[#DFD6C7]/70 pt-3">
                  {searchQuery.trim().length < 2 ? (
                    <>
                      {recentSearches.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="tracking-[0.16em] text-[#A69A89] uppercase">
                            Recent:
                          </span>
                          {recentSearches.map((term) => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                router.push(`/shop?search=${encodeURIComponent(term)}`);
                              }}
                              className="border border-[#DFD6C7] bg-white px-3 py-1 text-[#111111] transition-colors hover:border-[#111111]"
                            >
                              {term}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={clearRecentSearches}
                            className="ml-1 text-[10px] tracking-[0.14em] text-[#A69A89] underline uppercase hover:text-[#111111]"
                          >
                            Clear
                          </button>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="tracking-[0.16em] text-[#A69A89] uppercase">
                          Curations:
                        </span>
                        {[
                          { label: "Western Wear", href: "/collections/western-wear" },
                          { label: "Modern Bags", href: "/collections/modern-bags" },
                          { label: "Modern Shoes", href: "/collections/footwear" },
                          { label: "Outerwear", href: "/collections/outerwear" },
                          { label: "Monolith 01", href: "/collections/monolith-01" },
                          { label: "Hoodies", href: "/collections/hoodies" },
                        ].map((shortcut) => (
                          <Link
                            key={shortcut.href}
                            href={shortcut.href}
                            onClick={() => setSearchOpen(false)}
                            className="border border-[#DFD6C7] bg-white px-3 py-1 text-[#111111] transition-colors hover:border-[#111111]"
                          >
                            {shortcut.label}
                          </Link>
                        ))}
                      </div>
                    </>
                  ) : searchLoading ? (
                    <p className="py-2 text-xs text-[#A69A89]">Searching Nowear catalogue...</p>
                  ) : searchResults.length === 0 ? (
                    <p className="py-2 text-xs text-[#A69A89]">
                      No direct matches found for &ldquo;{searchQuery.trim()}&rdquo;. Press Enter to view
                      full catalogue search.
                    </p>
                  ) : (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {searchResults.map((item) => (
                        <Link
                          key={item.id}
                          href={`/product/${item.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-3 border border-[#DFD6C7] bg-white p-2.5 transition-colors hover:border-[#111111]"
                        >
                          <img
                            src={item.images[0] || "/images/cat-oversized-tee.png"}
                            alt={item.name}
                            className="h-12 w-10 shrink-0 object-cover bg-[#F7F4EE]"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-[#111111]">{item.name}</p>
                            <p className="text-[10px] tracking-[0.12em] text-[#A69A89] uppercase">
                              {item.category.name} · {formatINR(item.basePricePaise)}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Full-Screen Luxury Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: LUXURY_EASE }}
            className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#F5F1E9] px-6 py-6 lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-[#DFD6C7] pb-4">
              <div className="flex items-center gap-2">
                <img
                  src="/images/nowear-crest-dark.webp"
                  alt=""
                  aria-hidden="true"
                  className="h-6 w-auto object-contain"
                />
                <img
                  src="/images/nowear-wordmark.webp"
                  alt={BRAND_CONFIG.name}
                  className="h-4 w-auto object-contain"
                />
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center text-[#171717]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="mt-6 flex gap-2">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search collection..."
                className="w-full border border-[#DFD6C7] bg-white px-3.5 py-3 text-sm focus:border-[#171717] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="bg-[#171717] px-4 py-3 text-[#F5F1E9]"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>

            <nav className="mt-8 flex flex-1 flex-col space-y-5">
              {[
                { label: "Home", href: "/" },
                { label: "Men", href: "/collections/men" },
                { label: "Women", href: "/collections/women" },
                { label: "Western Wear", href: "/collections/western-wear" },
                { label: "Modern Bags", href: "/collections/modern-bags" },
                { label: "Modern Shoes", href: "/collections/footwear" },
                { label: "Collections", href: "/collections/monolith-01" },
                { label: "Lookbook", href: "/lookbook" },
                { label: "Our Story", href: "/world" },
                { label: "Journal", href: "/journal" },
                { label: "Shop All", href: "/shop" },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-editorial flex items-center justify-between border-b border-[#DFD6C7] pb-3 text-2xl font-normal text-[#171717]"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-4 w-4 text-[#A69A88]" />
                </Link>
              ))}
            </nav>

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-[#DFD6C7] pt-5 text-center text-[11px] font-semibold tracking-[0.14em] uppercase">
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="border border-[#DFD6C7] bg-white py-3"
              >
                Account
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="border border-[#DFD6C7] bg-white py-3"
              >
                Wishlist ({wishlistCount})
              </Link>
              <Link
                href="/track"
                onClick={() => setMobileOpen(false)}
                className="border border-[#DFD6C7] bg-white py-3"
              >
                Track
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
