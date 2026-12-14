"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch, setStoredAccessToken } from "./api";
import { Cart, User } from "@/types";

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  text: string;
}

const WISHLIST_STORAGE_KEY = "nowear_wishlist_slugs";
const RECENT_STORAGE_KEY = "nowear_recently_viewed_slugs";

interface StoreContextValue {
  user: User | null;
  authLoading: boolean;
  cart: Cart | null;
  cartLoading: boolean;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  wishlistSlugs: string[];
  toggleWishlist: (slug: string, productName?: string) => void;
  isWishlisted: (slug: string) => boolean;
  recentlyViewedSlugs: string[];
  recordRecentlyViewed: (slug: string) => void;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage["type"], text: string) => void;
  dismissToast: (id: string) => void;
  refreshCart: () => Promise<void>;
  refreshUser: () => Promise<void>;
  addToCart: (variantId: string, quantity?: number) => Promise<void>;
  updateCartQty: (variantId: string, quantity: number) => Promise<void>;
  removeCartItem: (itemId: string) => Promise<void>;
  applyCoupon: (code: string | null) => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: { name: string; email: string; phone?: string; password: string }) => Promise<User>;
  logout: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<Cart | null>(null);
  const [cartLoading, setCartLoading] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);
  const [wishlistSlugs, setWishlistSlugs] = useState<string[]>([]);
  const [recentlyViewedSlugs, setRecentlyViewedSlugs] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (type: ToastMessage["type"], text: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      setToasts((prev) => [...prev, { id, type, text }]);
      setTimeout(() => dismissToast(id), 3800);
    },
    [dismissToast]
  );

  const toggleWishlist = useCallback(
    (slug: string, productName?: string) => {
      setWishlistSlugs((prev) => {
        const exists = prev.includes(slug);
        const next = exists ? prev.filter((s) => s !== slug) : [slug, ...prev];
        try {
          localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
        } catch {}
        pushToast(
          "info",
          exists
            ? `${productName || "Piece"} removed from wishlist`
            : `${productName || "Piece"} saved to wishlist`
        );
        return next;
      });
    },
    [pushToast]
  );

  const isWishlisted = useCallback(
    (slug: string) => wishlistSlugs.includes(slug),
    [wishlistSlugs]
  );

  const recordRecentlyViewed = useCallback((slug: string) => {
    setRecentlyViewedSlugs((prev) => {
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 6);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const refreshCart = useCallback(async () => {
    setCartLoading(true);
    try {
      const data = await apiFetch<{ cart: Cart }>("/cart");
      setCart(data.cart);
    } catch {
      // ignore boot errors
    } finally {
      setCartLoading(false);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    setAuthLoading(true);
    try {
      const data = await apiFetch<{ user: User | null }>("/auth/session");
      setUser(data.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const savedWish = JSON.parse(
          localStorage.getItem(WISHLIST_STORAGE_KEY) ||
            localStorage.getItem("kora_wishlist_slugs") ||
            "[]"
        );
        if (Array.isArray(savedWish)) setWishlistSlugs(savedWish);
        const savedRecent = JSON.parse(
          localStorage.getItem(RECENT_STORAGE_KEY) ||
            localStorage.getItem("kora_recently_viewed_slugs") ||
            "[]"
        );
        if (Array.isArray(savedRecent)) setRecentlyViewedSlugs(savedRecent);
      } catch {}
    });

    apiFetch<{ user: User | null }>("/auth/session")
      .then((data) => {
        if (active) setUser(data.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    apiFetch<{ cart: Cart }>("/cart")
      .then((data) => {
        if (active) setCart(data.cart);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCartLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const addToCart = useCallback(
    async (variantId: string, quantity = 1) => {
      const data = await apiFetch<{ cart: Cart }>("/cart/items", {
        method: "POST",
        body: JSON.stringify({ variantId, quantity }),
      });
      setCart(data.cart);
      setCartOpen(true);
      pushToast("success", "Added to your shopping bag");
    },
    [pushToast]
  );

  const updateCartQty = useCallback(async (variantId: string, quantity: number) => {
    const data = await apiFetch<{ cart: Cart }>("/cart/items", {
      method: "PATCH",
      body: JSON.stringify({ variantId, quantity }),
    });
    setCart(data.cart);
  }, []);

  const removeCartItem = useCallback(
    async (itemId: string) => {
      const data = await apiFetch<{ cart: Cart }>(`/cart/items/${itemId}`, {
        method: "DELETE",
      });
      setCart(data.cart);
      pushToast("info", "Removed from shopping bag");
    },
    [pushToast]
  );

  const applyCoupon = useCallback(
    async (code: string | null) => {
      const data = await apiFetch<{ cart: Cart }>("/cart/coupon", {
        method: "POST",
        body: JSON.stringify({ code }),
      });
      setCart(data.cart);
      pushToast("success", code ? `Code ${code.toUpperCase()} applied` : "Code removed");
    },
    [pushToast]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiFetch<{ user: User; accessToken: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setStoredAccessToken(res.accessToken);
      setUser(res.user);
      await refreshCart();
      pushToast("success", `Welcome back, ${res.user.name.split(" ")[0]}`);
      return res.user;
    },
    [pushToast, refreshCart]
  );

  const register = useCallback(
    async (payload: { name: string; email: string; phone?: string; password: string }) => {
      const res = await apiFetch<{ user: User; accessToken: string }>("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setStoredAccessToken(res.accessToken);
      setUser(res.user);
      await refreshCart();
      pushToast("success", "Account created");
      return res.user;
    },
    [pushToast, refreshCart]
  );

  const logout = useCallback(async () => {
    await apiFetch("/auth/logout", { method: "POST" }).catch(() => {});
    setStoredAccessToken(null);
    setUser(null);
    await refreshCart();
    pushToast("info", "Signed out");
  }, [pushToast, refreshCart]);

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        cart,
        cartLoading,
        isCartOpen,
        setCartOpen,
        wishlistSlugs,
        toggleWishlist,
        isWishlisted,
        recentlyViewedSlugs,
        recordRecentlyViewed,
        toasts,
        pushToast,
        dismissToast,
        refreshCart,
        refreshUser,
        addToCart,
        updateCartQty,
        removeCartItem,
        applyCoupon,
        login,
        register,
        logout,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
