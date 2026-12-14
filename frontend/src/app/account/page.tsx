"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Clock,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDateTime, formatINR } from "@/lib/format";
import { useStore } from "@/lib/store-context";
import { Address, Order, Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";
import { TrackTimeline } from "@/components/TrackTimeline";

const GUEST_MODE_KEY = "nowear_guest_mode";
const SHOW_DEV_ACCOUNTS = process.env.NEXT_PUBLIC_SHOW_DEV_ACCOUNTS === "true";

export default function AccountPage() {
  const router = useRouter();
  const {
    user,
    authLoading,
    cart,
    setCartOpen,
    login,
    register,
    logout,
    pushToast,
    wishlistSlugs,
    recentlyViewedSlugs,
  } = useStore();
  const [guestMode, setGuestMode] = useState(false);
  const [guestTab, setGuestTab] = useState<"overview" | "wishlist" | "recent" | "track">("overview");
  const [trackOrderNum, setTrackOrderNum] = useState("");
  const [trackContact, setTrackContact] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [tab, setTab] = useState<"orders" | "addresses" | "wishlist" | "recent" | "profile">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [returnModalOrderId, setReturnModalOrderId] = useState<string | null>(null);
  const [returnType, setReturnType] = useState<"RETURN" | "REPLACEMENT">("REPLACEMENT");
  const [returnReason, setReturnReason] = useState("");
  const [returnDetails, setReturnDetails] = useState("");

  const [addrFormOpen, setAddrFormOpen] = useState(false);
  const [addrForm, setAddrForm] = useState({
    fullName: "",
    phone: "",
    line1: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: true,
  });

  const loadAccountData = useCallback(async () => {
    if (!user) return;
    try {
      const [ordRes, addrRes] = await Promise.all([
        apiFetch<{ orders: Order[] }>("/orders/my"),
        apiFetch<{ addresses: Address[] }>("/auth/addresses"),
      ]);
      setOrders(ordRes.orders);
      setAddresses(addrRes.addresses);
    } catch {
      // ignore transient
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        if (
          localStorage.getItem(GUEST_MODE_KEY) === "1" ||
          localStorage.getItem("kora_guest_mode") === "1"
        ) {
          setGuestMode(true);
        }
      } catch {}
    });

    if (user) {
      Promise.all([
        apiFetch<{ orders: Order[] }>("/orders/my"),
        apiFetch<{ addresses: Address[] }>("/auth/addresses"),
        apiFetch<{ items: Product[] }>("/catalog/products?limit=48"),
      ])
        .then(([ordRes, addrRes, catRes]) => {
          if (!active) return;
          setOrders(ordRes.orders);
          setAddresses(addrRes.addresses);
          setCatalogProducts(catRes.items);
        })
        .catch(() => {});
    } else {
      apiFetch<{ items: Product[] }>("/catalog/products?limit=48")
        .then((catRes) => {
          if (active) setCatalogProducts(catRes.items);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [user]);

  function enableGuestMode() {
    setGuestMode(true);
    try {
      localStorage.setItem(GUEST_MODE_KEY, "1");
    } catch {}
    pushToast("info", "Continuing in Guest Mode");
  }

  function exitGuestMode(openMode: "login" | "register" = "login") {
    setGuestMode(false);
    setMode(openMode);
    try {
      localStorage.removeItem(GUEST_MODE_KEY);
    } catch {}
  }

  const wishlistProducts = useMemo(
    () => catalogProducts.filter((p) => wishlistSlugs.includes(p.slug)),
    [catalogProducts, wishlistSlugs],
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedSlugs
        .map((slug) => catalogProducts.find((p) => p.slug === slug))
        .filter((p): p is Product => Boolean(p)),
    [catalogProducts, recentlyViewedSlugs],
  );

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register({ name, email, phone: phone || undefined, password });
      }
      setGuestMode(false);
      try {
        localStorage.removeItem(GUEST_MODE_KEY);
        localStorage.removeItem("kora_guest_mode");
      } catch {}
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch("/auth/addresses", {
        method: "POST",
        body: JSON.stringify(addrForm),
      });
      setAddrFormOpen(false);
      setAddrForm({
        fullName: "",
        phone: "",
        line1: "",
        city: "",
        state: "",
        pincode: "",
        isDefault: true,
      });
      await loadAccountData();
      pushToast("success", "Address saved");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Could not save address");
    }
  }

  async function handleDeleteAddress(id: string) {
    await apiFetch(`/auth/addresses/${id}`, { method: "DELETE" });
    await loadAccountData();
    pushToast("info", "Address removed");
  }

  async function handleReturnSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!returnModalOrderId) return;
    try {
      await apiFetch(`/orders/my/${returnModalOrderId}/returns`, {
        method: "POST",
        body: JSON.stringify({
          type: returnType,
          reason: returnReason,
          details: returnDetails,
        }),
      });
      setReturnModalOrderId(null);
      setReturnReason("");
      setReturnDetails("");
      await loadAccountData();
      pushToast("success", "Return / replacement request submitted");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Could not submit request");
    }
  }

  if (authLoading) {
    return <div className="py-20 text-center text-sm text-[#5C5954]">Checking session...</div>;
  }

  if (!user && !guestMode) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="border border-[#DFD6C7] bg-white p-8">
          <div className="mb-6 flex justify-center">
            <img
              src="/images/nowear-logo.webp"
              alt="Nowear"
              className="h-14 w-auto object-contain"
            />
          </div>
          <div className="flex border-b border-[#E5E2DC] pb-4 text-xs font-semibold tracking-widest uppercase">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 pb-2 ${
                mode === "login" ? "border-b-2 border-[#111111] text-[#111111]" : "text-[#8C877E]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`flex-1 pb-2 ${
                mode === "register"
                  ? "border-b-2 border-[#111111] text-[#111111]"
                  : "text-[#8C877E]"
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#5C5954]">Full Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full border border-[#E5E2DC] px-3 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C5954]">
                    Mobile (10-digit India, optional)
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9845012345"
                    className="mt-1 w-full border border-[#E5E2DC] px-3 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-[#5C5954]">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full border border-[#E5E2DC] px-3 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C5954]">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full border border-[#E5E2DC] px-3 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#111111] py-3.5 text-xs font-semibold tracking-[0.14em] text-white uppercase hover:bg-[#2A2A2A] disabled:opacity-50"
            >
              {submitting ? "Please wait..." : mode === "login" ? "Sign In" : "Register"}
            </button>
          </form>

          {mode === "login" && SHOW_DEV_ACCOUNTS && (
            <div className="mt-6 border-t border-[#E5E2DC] pt-4 text-xs text-[#5C5954]">
              <p className="font-semibold text-[#111111]">Development Quick-Fill:</p>
              <div className="mt-2 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEmail("client@nowear.in");
                    setPassword("Client@Nowear2026!");
                  }}
                  className="border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-2 text-left hover:border-[#111111]"
                >
                  Customer: <span className="font-mono-tech">client@nowear.in</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail("admin@nowear.in");
                    setPassword("Admin@Nowear2026!");
                  }}
                  className="border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-2 text-left hover:border-[#111111]"
                >
                  Admin: <span className="font-mono-tech">admin@nowear.in</span>
                </button>
              </div>
            </div>
          )}

          {/* Guest Mode Option */}
          <div className="mt-6 border-t border-[#DFD6C7] pt-5">
            <button
              type="button"
              onClick={enableGuestMode}
              className="flex w-full items-center justify-center gap-2 border border-[#111111] bg-[#F7F4EE] py-3.5 text-xs font-semibold tracking-[0.16em] text-[#111111] uppercase transition-colors hover:bg-[#111111] hover:text-[#F7F4EE]"
            >
              <span>Continue as Guest</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <p className="mt-2 text-center text-[11px] leading-relaxed text-[#77716A]">
              Shop, save pieces to Wishlist, browse Recently Viewed, track orders &amp; check out
              without creating an account.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!user && guestMode) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFD6C7] pb-6">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#A69A89] uppercase">
              Guest Mode Active
            </p>
            <h1 className="font-editorial mt-1 text-4xl font-normal">Welcome, Guest</h1>
            <p className="text-xs text-[#77716A]">
              Shopping without sign in. Wishlist and bag stay active on this browser session.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => exitGuestMode("login")}
              className="border border-[#111111] bg-[#111111] px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#F7F4EE] uppercase hover:bg-[#242424]"
            >
              Sign In / Register
            </button>
            <button
              type="button"
              onClick={() => exitGuestMode("login")}
              className="border border-[#DFD6C7] bg-white px-4 py-2.5 text-xs font-medium text-[#5C5954] hover:border-[#111111] hover:text-[#111111]"
            >
              Exit Guest Mode
            </button>
          </div>
        </div>

        {/* Guest Tabs */}
        <div className="mt-6 flex flex-wrap gap-6 border-b border-[#DFD6C7] text-xs font-semibold tracking-widest uppercase">
          {[
            { id: "overview", label: `Bag & Shopping (${cart?.summary.itemCount ?? 0})`, icon: ShoppingBag },
            { id: "wishlist", label: `Wishlist (${wishlistSlugs.length})`, icon: Heart },
            { id: "recent", label: `Recently Viewed (${recentlyViewedSlugs.length})`, icon: Clock },
            { id: "track", label: "Track Guest Order", icon: Package },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setGuestTab(t.id as typeof guestTab)}
              className={`inline-flex items-center gap-1.5 pb-3 ${
                guestTab === t.id ? "border-b-2 border-[#111111] text-[#111111]" : "text-[#8C877E]"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {guestTab === "overview" && (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="border border-[#DFD6C7] bg-white p-6">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#A69A89] uppercase">
                Shopping Bag
              </p>
              <p className="font-editorial mt-2 text-2xl font-normal">
                {cart?.summary.itemCount ? `${cart.summary.itemCount} piece(s) ready` : "Your bag is empty"}
              </p>
              <p className="mt-1 text-sm text-[#5C5954]">
                Subtotal: {formatINR(cart?.summary.subtotalPaise ?? 0)}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="border border-[#111111] px-5 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#111111] hover:text-[#F7F4EE]"
                >
                  Open Shopping Bag
                </button>
                <Link
                  href={(cart?.summary.itemCount ?? 0) > 0 ? "/checkout" : "/shop"}
                  className="bg-[#111111] px-5 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#F7F4EE] uppercase hover:bg-[#242424]"
                >
                  {(cart?.summary.itemCount ?? 0) > 0 ? "Proceed to Guest Checkout" : "Shop Collection"}
                </Link>
              </div>
            </div>

            <div className="border border-[#DFD6C7] bg-white p-6">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#A69A89] uppercase">
                Guest Destinations
              </p>
              <h2 className="font-editorial mt-2 text-2xl font-normal">Explore Nowear</h2>
              <div className="mt-5 grid grid-cols-2 gap-3 text-xs font-semibold tracking-[0.14em] uppercase">
                <Link
                  href="/shop"
                  className="border border-[#DFD6C7] px-4 py-3 text-center hover:border-[#111111]"
                >
                  Catalogue
                </Link>
                <Link
                  href="/collections/monolith-01"
                  className="border border-[#DFD6C7] px-4 py-3 text-center hover:border-[#111111]"
                >
                  Monolith 01
                </Link>
                <Link
                  href="/lookbook"
                  className="border border-[#DFD6C7] px-4 py-3 text-center hover:border-[#111111]"
                >
                  Lookbook
                </Link>
                <Link
                  href="/track"
                  className="border border-[#DFD6C7] px-4 py-3 text-center hover:border-[#111111]"
                >
                  Order Tracking
                </Link>
              </div>
            </div>
          </div>
        )}

        {guestTab === "wishlist" && (
          <div className="mt-8">
            {wishlistProducts.length === 0 ? (
              <div className="border border-[#DFD6C7] bg-white p-10 text-center">
                <p className="text-sm text-[#5C5954]">Your guest wishlist is empty.</p>
                <Link
                  href="/shop"
                  className="mt-4 inline-block bg-[#111111] px-5 py-2.5 text-xs font-semibold tracking-widest text-white uppercase"
                >
                  Browse Catalogue
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-5 sm:gap-7 lg:grid-cols-4">
                {wishlistProducts.map((item) => (
                  <ProductCard key={item.id} product={item} showQuickAdd />
                ))}
              </div>
            )}
          </div>
        )}

        {guestTab === "recent" && (
          <div className="mt-8">
            {recentlyViewedProducts.length === 0 ? (
              <div className="border border-[#DFD6C7] bg-white p-10 text-center">
                <p className="text-sm text-[#5C5954]">No recently viewed pieces yet.</p>
                <Link
                  href="/shop"
                  className="mt-4 inline-block bg-[#111111] px-5 py-2.5 text-xs font-semibold tracking-widest text-white uppercase"
                >
                  Explore Storefront
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-5 sm:gap-7 lg:grid-cols-4">
                {recentlyViewedProducts.map((item) => (
                  <ProductCard key={item.id} product={item} showQuickAdd />
                ))}
              </div>
            )}
          </div>
        )}

        {guestTab === "track" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!trackOrderNum.trim() || !trackContact.trim()) return;
              router.push(
                `/track?orderNumber=${encodeURIComponent(trackOrderNum.trim())}&contact=${encodeURIComponent(trackContact.trim())}`,
              );
            }}
            className="mt-8 max-w-xl space-y-4 border border-[#DFD6C7] bg-white p-6"
          >
            <h2 className="font-editorial text-2xl font-normal">Track a Guest Order</h2>
            <p className="text-xs text-[#5C5954]">
              Enter the order reference and email or phone number used at checkout.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                placeholder="Order Number (e.g. KR-...)"
                value={trackOrderNum}
                onChange={(e) => setTrackOrderNum(e.target.value)}
                className="font-mono-tech border border-[#DFD6C7] px-3 py-2.5 text-xs focus:border-[#111111] focus:outline-none"
              />
              <input
                required
                placeholder="Email or 10-digit mobile"
                value={trackContact}
                onChange={(e) => setTrackContact(e.target.value)}
                className="border border-[#DFD6C7] px-3 py-2.5 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#111111] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#F7F4EE] uppercase hover:bg-[#242424]"
            >
              <Search className="h-3.5 w-3.5" />
              Look Up Status
            </button>
          </form>
        )}
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D9D2C7] pb-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#9B8B72] uppercase">
            Client Account
          </p>
          <h1 className="font-editorial mt-1 text-4xl font-normal">Hello, {user.name}</h1>
          <p className="text-xs text-[#77716A]">{user.email}</p>
        </div>

        <div className="flex items-center gap-3">
          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="border border-[#111111] bg-[#111111] px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase"
            >
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              setGuestMode(false);
              try {
                localStorage.removeItem(GUEST_MODE_KEY);
              } catch {}
              void logout();
            }}
            className="inline-flex items-center gap-1.5 border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium hover:border-[#111111]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-6 border-b border-[#E5E2DC] text-xs font-semibold tracking-widest uppercase">
        {[
          { id: "orders", label: `Orders (${orders.length})`, icon: Package },
          { id: "addresses", label: `Addresses (${addresses.length})`, icon: MapPin },
          { id: "wishlist", label: `Wishlist (${wishlistSlugs.length})`, icon: Heart },
          { id: "recent", label: `Recently Viewed (${recentlyViewedSlugs.length})`, icon: Clock },
          { id: "profile", label: "Profile", icon: UserIcon },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-1.5 pb-3 ${
              tab === t.id ? "border-b-2 border-[#111111] text-[#111111]" : "text-[#8C877E]"
            }`}
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {tab === "orders" && (
        <div className="mt-8 space-y-6">
          {orders.length === 0 ? (
            <div className="border border-[#E5E2DC] bg-white p-10 text-center">
              <p className="text-sm text-[#5C5954]">You have not placed any orders yet.</p>
              <Link
                href="/shop"
                className="mt-4 inline-block bg-[#111111] px-5 py-2.5 text-xs font-semibold tracking-widest text-white uppercase"
              >
                Explore Storefront
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="border border-[#E5E2DC] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DC] pb-4">
                  <div>
                    <p className="font-mono-tech text-sm font-semibold">{order.orderNumber}</p>
                    <p className="text-xs text-[#5C5954]">{formatDateTime(order.createdAt)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="border border-[#E5E2DC] bg-[#F4F2ED] px-2.5 py-1 font-mono-tech text-[11px] font-semibold">
                      {order.status}
                    </span>
                    <span className="text-sm font-semibold">{formatINR(order.totalPaise)}</span>
                  </div>
                </div>

                <ul className="mt-4 space-y-2 text-sm">
                  {order.items.map((it) => (
                    <li key={it.id} className="flex justify-between">
                      <span>
                        {it.productName} ({it.size}, {it.colorName}) × {it.quantity}
                      </span>
                      <span>{formatINR(it.totalPricePaise)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedOrder(selectedOrder?.id === order.id ? null : order)
                    }
                    className="border border-[#111111] px-4 py-2 text-xs font-semibold tracking-wider uppercase hover:bg-[#111111] hover:text-white"
                  >
                    {selectedOrder?.id === order.id ? "Hide Tracking" : "View Order Tracking"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReturnModalOrderId(order.id)}
                    className="inline-flex items-center gap-1.5 border border-[#E5E2DC] px-4 py-2 text-xs font-medium text-[#5C5954] hover:border-[#111111] hover:text-[#111111]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Request Return / Replacement
                  </button>
                </div>

                {selectedOrder?.id === order.id && order.tracking && (
                  <div className="mt-6">
                    <TrackTimeline tracking={order.tracking} />
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Addresses Tab */}
      {tab === "addresses" && (
        <div className="mt-8 space-y-6">
          <button
            type="button"
            onClick={() => setAddrFormOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 bg-[#111111] px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase"
          >
            <Plus className="h-4 w-4" />
            Add New Address
          </button>

          {addrFormOpen && (
            <form
              onSubmit={handleAddAddress}
              className="grid gap-4 border border-[#E5E2DC] bg-white p-6 sm:grid-cols-2"
            >
              <input
                required
                placeholder="Full Name"
                value={addrForm.fullName}
                onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                className="border border-[#E5E2DC] px-3 py-2 text-sm"
              />
              <input
                required
                pattern="[6-9][0-9]{9}"
                placeholder="10-digit Mobile"
                value={addrForm.phone}
                onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                className="border border-[#E5E2DC] px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Address Line 1"
                value={addrForm.line1}
                onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                className="border border-[#E5E2DC] px-3 py-2 text-sm sm:col-span-2"
              />
              <input
                required
                placeholder="City"
                value={addrForm.city}
                onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                className="border border-[#E5E2DC] px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="State"
                value={addrForm.state}
                onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                className="border border-[#E5E2DC] px-3 py-2 text-sm"
              />
              <input
                required
                pattern="[1-9][0-9]{5}"
                placeholder="6-digit Pincode"
                value={addrForm.pincode}
                onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                className="border border-[#E5E2DC] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="bg-[#111111] py-2 text-xs font-semibold tracking-wider text-white uppercase"
              >
                Save Address
              </button>
            </form>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="flex items-start justify-between border border-[#E5E2DC] bg-white p-5 text-sm"
              >
                <div>
                  <p className="font-semibold">{addr.fullName}</p>
                  <p className="mt-1 text-xs text-[#5C5954]">{addr.line1}</p>
                  <p className="text-xs text-[#5C5954]">
                    {addr.city}, {addr.state} — {addr.pincode}
                  </p>
                  <p className="mt-1 text-xs text-[#5C5954]">Phone: {addr.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteAddress(addr.id)}
                  className="text-[#8C877E] hover:text-[#9C4A2B]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Wishlist Tab */}
      {tab === "wishlist" && (
        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs text-[#77716A]">
              Saved pieces stored on this device.
            </p>
            <Link
              href="/wishlist"
              className="text-xs font-semibold tracking-[0.14em] underline underline-offset-4 uppercase"
            >
              Open Full Wishlist
            </Link>
          </div>
          {wishlistProducts.length === 0 ? (
            <div className="border border-[#E5E2DC] bg-white p-10 text-center">
              <p className="text-sm text-[#5C5954]">Your wishlist is empty.</p>
              <Link
                href="/shop"
                className="mt-4 inline-block bg-[#111111] px-5 py-2.5 text-xs font-semibold tracking-widest text-white uppercase"
              >
                Discover Collection
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-5 sm:gap-7 lg:grid-cols-4">
              {wishlistProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Recently Viewed Tab */}
      {tab === "recent" && (
        <div className="mt-8">
          {recentlyViewedProducts.length === 0 ? (
            <div className="border border-[#E5E2DC] bg-white p-10 text-center">
              <p className="text-sm text-[#5C5954]">No recently viewed pieces yet.</p>
              <Link
                href="/shop"
                className="mt-4 inline-block bg-[#111111] px-5 py-2.5 text-xs font-semibold tracking-widest text-white uppercase"
              >
                Browse Storefront
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-5 sm:gap-7 lg:grid-cols-4">
              {recentlyViewedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Profile Tab */}
      {tab === "profile" && (
        <div className="mt-8 max-w-md border border-[#E5E2DC] bg-white p-6 text-sm">
          <p className="text-xs text-[#5C5954]">Name</p>
          <p className="font-semibold">{user.name}</p>
          <p className="mt-4 text-xs text-[#5C5954]">Email</p>
          <p className="font-semibold">{user.email}</p>
          <p className="mt-4 text-xs text-[#5C5954]">Phone</p>
          <p className="font-semibold">{user.phone || "Not set"}</p>
          <p className="mt-4 text-xs text-[#5C5954]">Account Role</p>
          <p className="font-mono-tech text-xs font-semibold">{user.role}</p>
        </div>
      )}

      {/* Return Modal */}
      {returnModalOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setReturnModalOrderId(null)}
          />
          <form
            onSubmit={handleReturnSubmit}
            className="relative z-10 w-full max-w-md border border-[#E5E2DC] bg-white p-6 shadow-xl"
          >
            <h3 className="font-display text-lg font-semibold">Return / Replacement Request</h3>
            <div className="mt-4 space-y-3">
              <select
                value={returnType}
                onChange={(e) => setReturnType(e.target.value as "RETURN" | "REPLACEMENT")}
                className="w-full border border-[#E5E2DC] px-3 py-2 text-sm"
              >
                <option value="REPLACEMENT">Size / Print Replacement</option>
                <option value="RETURN">Return & Refund</option>
              </select>
              <input
                required
                placeholder="Reason (e.g. Size exchange to L)"
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                className="w-full border border-[#E5E2DC] px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Additional details"
                value={returnDetails}
                onChange={(e) => setReturnDetails(e.target.value)}
                className="w-full border border-[#E5E2DC] px-3 py-2 text-sm"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReturnModalOrderId(null)}
                className="border border-[#E5E2DC] px-4 py-2 text-xs font-semibold uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#111111] px-4 py-2 text-xs font-semibold text-white uppercase"
              >
                Submit Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
