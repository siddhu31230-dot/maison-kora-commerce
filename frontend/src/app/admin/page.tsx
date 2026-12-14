"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BarChart3,
  Box,
  FileText,
  FolderTree,
  Mail,
  PackageCheck,
  Plus,
  RefreshCw,
  RotateCcw,
  Tag,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatDateTime, formatINR } from "@/lib/format";
import { useStore } from "@/lib/store-context";
import { Category, Order, Product } from "@/types";

interface AnalyticsData {
  metrics: {
    totalSalesPaise: number;
    totalOrders: number;
    paidOrders: number;
    pendingOrders: number;
    fulfilmentFailures: number;
    totalCustomers: number;
    totalProducts: number;
    openReturns: number;
    totalRefundsCount: number;
  };
  podProviderStatus: {
    activeProvider: string;
    isSimulated: boolean;
    integrationStatus: string;
  };
  revenueSeries: Array<{ date: string; revenuePaise: number; orders: number }>;
  bestsellingProducts: Array<{
    productName: string;
    productSlug: string;
    unitsSold: number;
    revenuePaise: number;
  }>;
}

interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  orderCount: number;
  totalSpentPaise: number;
}

interface AdminReturn {
  id: string;
  orderId: string;
  type: string;
  status: string;
  reason: string;
  details: string | null;
  createdAt: string;
}

interface AdminCoupon {
  id: string;
  code: string;
  description: string | null;
  discountType: "PERCENTAGE" | "FLAT_PAISE";
  discountValue: number;
  minOrderPaise: number;
  isActive: boolean;
}

interface SiteContentConfig {
  announcementText: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroCtaText: string;
  featuredCampaignTitle: string;
  featuredCampaignSubtitle: string;
}

interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const { user, authLoading, pushToast } = useStore();
  const [tab, setTab] = useState<
    | "overview"
    | "products"
    | "categories"
    | "orders"
    | "coupons"
    | "customers"
    | "newsletter"
    | "content"
  >("overview");

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [returns, setReturns] = useState<AdminReturn[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContentConfig | null>(null);
  const [savingContent, setSavingContent] = useState(false);
  const [loading, setLoading] = useState(true);

  const [newCatForm, setNewCatForm] = useState({
    name: "",
    slug: "",
    description: "",
    sortOrder: "20",
  });
  const [newCouponForm, setNewCouponForm] = useState({
    code: "",
    description: "",
    discountType: "PERCENTAGE" as "PERCENTAGE" | "FLAT_PAISE",
    discountValue: "10",
    minOrderRupees: "999",
  });

  const [showNewProduct, setShowNewProduct] = useState(false);
  const [newProd, setNewProd] = useState({
    categoryId: "",
    name: "",
    slug: "",
    description: "",
    priceRupees: "1499",
    image: "/images/cat-oversized-tee.png",
    sku: "",
    size: "M",
    colorName: "Obsidian Black",
    colorHex: "#141414",
    externalQikinkSku: "",
  });

  const [mappingDrafts, setMappingDrafts] = useState<Record<string, string>>({});

  const loadAll = useCallback(async () => {
    if (!user || user.role !== "ADMIN") return;
    setLoading(true);
    try {
      const [an, pr, cats, ords, cust, ret, coup, cont, nl] = await Promise.all([
        apiFetch<AnalyticsData>("/admin/analytics"),
        apiFetch<{ products: Product[]; categories: Category[] }>("/admin/products"),
        apiFetch<{ categories: Category[] }>("/admin/categories"),
        apiFetch<{ orders: Order[] }>("/admin/orders"),
        apiFetch<{ customers: AdminCustomer[] }>("/admin/customers"),
        apiFetch<{ returns: AdminReturn[] }>("/admin/returns"),
        apiFetch<{ coupons: AdminCoupon[] }>("/admin/coupons"),
        apiFetch<{ content: SiteContentConfig }>("/admin/content"),
        apiFetch<{ subscribers: NewsletterSubscriber[] }>("/admin/newsletter"),
      ]);
      setAnalytics(an);
      setProducts(pr.products);
      setCategories(cats.categories.length > 0 ? cats.categories : pr.categories);
      setOrders(ords.orders);
      setCustomers(cust.customers);
      setReturns(ret.returns);
      setCoupons(coup.coupons);
      setSiteContent(cont.content);
      setSubscribers(nl.subscribers);
      if (pr.categories.length > 0) {
        setNewProd((prev) => ({ ...prev, categoryId: prev.categoryId || pr.categories[0].id }));
      }
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, [user, pushToast]);

  useEffect(() => {
    if (!user || user.role !== "ADMIN") return;
    let active = true;
    Promise.all([
      apiFetch<AnalyticsData>("/admin/analytics"),
      apiFetch<{ products: Product[]; categories: Category[] }>("/admin/products"),
      apiFetch<{ categories: Category[] }>("/admin/categories"),
      apiFetch<{ orders: Order[] }>("/admin/orders"),
      apiFetch<{ customers: AdminCustomer[] }>("/admin/customers"),
      apiFetch<{ returns: AdminReturn[] }>("/admin/returns"),
      apiFetch<{ coupons: AdminCoupon[] }>("/admin/coupons"),
      apiFetch<{ content: SiteContentConfig }>("/admin/content"),
      apiFetch<{ subscribers: NewsletterSubscriber[] }>("/admin/newsletter"),
    ])
      .then(([an, pr, cats, ords, cust, ret, coup, cont, nl]) => {
        if (!active) return;
        setAnalytics(an);
        setProducts(pr.products);
        setCategories(cats.categories.length > 0 ? cats.categories : pr.categories);
        setOrders(ords.orders);
        setCustomers(cust.customers);
        setReturns(ret.returns);
        setCoupons(coup.coupons);
        setSiteContent(cont.content);
        setSubscribers(nl.subscribers);
        if (pr.categories.length > 0) {
          setNewProd((prev) => ({ ...prev, categoryId: prev.categoryId || pr.categories[0].id }));
        }
      })
      .catch((err) => {
        if (active) {
          pushToast("error", err instanceof Error ? err.message : "Failed to load admin data");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, pushToast]);

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    try {
      const pricePaise = Math.round(Number(newProd.priceRupees) * 100);
      await apiFetch("/admin/products", {
        method: "POST",
        body: JSON.stringify({
          categoryId: newProd.categoryId,
          name: newProd.name,
          slug: newProd.slug,
          description: newProd.description,
          basePricePaise: pricePaise,
          images: [newProd.image],
          isNewArrival: true,
          variants: [
            {
              sku: newProd.sku,
              size: newProd.size,
              colorName: newProd.colorName,
              colorHex: newProd.colorHex,
              pricePaise,
              externalQikinkSku: newProd.externalQikinkSku || undefined,
            },
          ],
        }),
      });
      setShowNewProduct(false);
      setNewProd({
        categoryId: categories[0]?.id || "",
        name: "",
        slug: "",
        description: "",
        priceRupees: "1499",
        image: "/images/cat-oversized-tee.png",
        sku: "",
        size: "M",
        colorName: "Obsidian Black",
        colorHex: "#141414",
        externalQikinkSku: "",
      });
      await loadAll();
      pushToast("success", "Product created");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Could not create product");
    }
  }

  async function handleToggleProductActive(p: Product) {
    try {
      await apiFetch(`/admin/products/${p.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !p.isActive }),
      });
      await loadAll();
      pushToast("info", `${p.name} ${!p.isActive ? "activated" : "deactivated"}`);
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Update failed");
    }
  }

  async function handleSaveQikinkMapping(variantId: string, fallbackSku: string) {
    const externalSku = (mappingDrafts[variantId] ?? fallbackSku).trim();
    if (!externalSku) return;
    try {
      await apiFetch("/admin/pod-mappings", {
        method: "POST",
        body: JSON.stringify({ variantId, externalSku, provider: "qikink" }),
      });
      await loadAll();
      pushToast("success", `Mapped variant to Qikink SKU ${externalSku}`);
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Mapping failed");
    }
  }

  async function handleRetryFulfilment(orderId: string) {
    try {
      const res = await apiFetch<{ result: { success: boolean; error?: string } }>(
        `/admin/orders/${orderId}/retry-fulfilment`,
        { method: "POST" }
      );
      await loadAll();
      if (res.result.success) {
        pushToast("success", "Fulfilment retry submitted");
      } else {
        pushToast("error", res.result.error || "Fulfilment retry failed");
      }
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Retry failed");
    }
  }

  async function handleSyncTracking(orderId: string) {
    try {
      await apiFetch(`/admin/orders/${orderId}/sync-tracking`, { method: "POST" });
      await loadAll();
      pushToast("success", "Order tracking synced from POD provider");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Tracking sync failed");
    }
  }

  async function handleRefund(orderId: string) {
    try {
      await apiFetch(`/admin/orders/${orderId}/refund`, {
        method: "POST",
        body: JSON.stringify({ reason: "Admin processed refund" }),
      });
      await loadAll();
      pushToast("success", "Refund processed");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Refund failed");
    }
  }

  async function handleReturnAction(returnId: string, status: "APPROVED" | "REJECTED" | "COMPLETED") {
    try {
      await apiFetch(`/admin/returns/${returnId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadAll();
      pushToast("success", `Return request ${status.toLowerCase()}`);
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Could not update return");
    }
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch("/admin/categories", {
        method: "POST",
        body: JSON.stringify({
          name: newCatForm.name.trim(),
          slug: newCatForm.slug.trim().toLowerCase(),
          description: newCatForm.description.trim() || undefined,
          sortOrder: Number(newCatForm.sortOrder) || 20,
        }),
      });
      setNewCatForm({ name: "", slug: "", description: "", sortOrder: "20" });
      await loadAll();
      pushToast("success", "Category created");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Failed to create category");
    }
  }

  async function handleToggleCategoryActive(category: Category) {
    try {
      await apiFetch(`/admin/categories/${category.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !category.isActive }),
      });
      await loadAll();
      pushToast("success", `Category ${!category.isActive ? "activated" : "deactivated"}`);
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Could not update category");
    }
  }

  async function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    try {
      const valueNum = Number(newCouponForm.discountValue);
      const minPaise = Math.round(Number(newCouponForm.minOrderRupees || "0") * 100);
      await apiFetch("/admin/coupons", {
        method: "POST",
        body: JSON.stringify({
          code: newCouponForm.code.trim().toUpperCase(),
          description: newCouponForm.description.trim() || undefined,
          discountType: newCouponForm.discountType,
          discountValue:
            newCouponForm.discountType === "FLAT_PAISE"
              ? Math.round(valueNum * 100)
              : Math.round(valueNum),
          minOrderPaise: minPaise,
        }),
      });
      setNewCouponForm({
        code: "",
        description: "",
        discountType: "PERCENTAGE",
        discountValue: "10",
        minOrderRupees: "999",
      });
      await loadAll();
      pushToast("success", "Coupon created");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Failed to create coupon");
    }
  }

  async function handleToggleCouponActive(coupon: AdminCoupon) {
    try {
      await apiFetch(`/admin/coupons/${coupon.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !coupon.isActive }),
      });
      await loadAll();
      pushToast("success", `Coupon ${!coupon.isActive ? "enabled" : "disabled"}`);
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Could not update coupon");
    }
  }

  async function handleSaveContent(e: React.FormEvent) {
    e.preventDefault();
    if (!siteContent) return;
    setSavingContent(true);
    try {
      const res = await apiFetch<{ content: SiteContentConfig }>("/admin/content", {
        method: "PATCH",
        body: JSON.stringify(siteContent),
      });
      setSiteContent(res.content);
      pushToast("success", "Editorial website copy updated");
    } catch (err) {
      pushToast("error", err instanceof Error ? err.message : "Could not save site copy");
    } finally {
      setSavingContent(false);
    }
  }

  if (authLoading) {
    return <div className="py-20 text-center text-sm">Loading admin console...</div>;
  }

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold">Admin Access Required</h1>
        <p className="mt-2 text-sm text-[#5C5954]">
          Sign in with an administrator account to access operations, Qikink SKU mappings, and
          fulfilment controls.
        </p>
        <Link
          href="/account"
          className="mt-6 inline-block bg-[#111111] px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DC] pb-5">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#9C4A2B] uppercase">
            Operations Console
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold">Admin Dashboard</h1>
        </div>
        <button
          type="button"
          onClick={() => void loadAll()}
          className="inline-flex items-center gap-1.5 border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-semibold uppercase hover:border-[#111111]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {analytics?.podProviderStatus.isSimulated && (
        <div className="mt-5 flex items-start gap-3 border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold uppercase">
              Active POD Provider: {analytics.podProviderStatus.activeProvider} (
              {analytics.podProviderStatus.integrationStatus})
            </p>
            <p className="mt-0.5 text-amber-900">
              Running in development mock mode. Configure QIKINK_CLIENT_ID, QIKINK_CLIENT_SECRET,
              and verified merchant fulfilment endpoints before switching POD_PROVIDER=qikink in
              production.
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-6 border-b border-[#E5E2DC] text-xs font-semibold tracking-widest uppercase">
        {[
          { id: "overview", label: "Overview & Revenue", icon: BarChart3 },
          { id: "products", label: `Products & Qikink SKUs (${products.length})`, icon: Box },
          { id: "categories", label: `Categories (${categories.length})`, icon: FolderTree },
          { id: "orders", label: `Orders & Fulfilment (${orders.length})`, icon: PackageCheck },
          { id: "coupons", label: `Coupons (${coupons.length})`, icon: Tag },
          { id: "customers", label: `Customers (${customers.length})`, icon: Users },
          { id: "newsletter", label: `Subscribers (${subscribers.length})`, icon: Mail },
          { id: "content", label: "Website Content", icon: FileText },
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

      {loading && !analytics ? (
        <div className="py-12 text-sm text-[#5C5954]">Loading metrics...</div>
      ) : (
        <>
          {/* Overview */}
          {tab === "overview" && analytics && (
            <div className="mt-8 space-y-8">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="border border-[#E5E2DC] bg-white p-5">
                  <p className="text-xs text-[#5C5954] uppercase">Total Sales (INR)</p>
                  <p className="font-display mt-2 text-2xl font-semibold">
                    {formatINR(analytics.metrics.totalSalesPaise)}
                  </p>
                </div>
                <div className="border border-[#E5E2DC] bg-white p-5">
                  <p className="text-xs text-[#5C5954] uppercase">Total Orders</p>
                  <p className="font-display mt-2 text-2xl font-semibold">
                    {analytics.metrics.totalOrders}
                  </p>
                </div>
                <div className="border border-[#E5E2DC] bg-white p-5">
                  <p className="text-xs text-[#5C5954] uppercase">Pending Production</p>
                  <p className="font-display mt-2 text-2xl font-semibold">
                    {analytics.metrics.pendingOrders}
                  </p>
                </div>
                <div className="border border-[#E5E2DC] bg-white p-5">
                  <p className="text-xs text-[#5C5954] uppercase">Fulfilment Failures</p>
                  <p className="font-display mt-2 text-2xl font-semibold text-[#9C4A2B]">
                    {analytics.metrics.fulfilmentFailures}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="border border-[#E5E2DC] bg-white p-6">
                  <h2 className="font-display text-lg font-semibold">Revenue Report</h2>
                  {analytics.revenueSeries.length === 0 ? (
                    <p className="mt-4 text-xs text-[#5C5954]">
                      No verified paid orders recorded yet. Real order totals appear here after
                      checkout.
                    </p>
                  ) : (
                    <ul className="mt-4 divide-y divide-[#E5E2DC] text-xs">
                      {analytics.revenueSeries.map((row) => (
                        <li key={row.date} className="flex justify-between py-2.5">
                          <span className="font-mono-tech">{row.date}</span>
                          <span>{row.orders} orders</span>
                          <span className="font-semibold">{formatINR(row.revenuePaise)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="border border-[#E5E2DC] bg-white p-6">
                  <h2 className="font-display text-lg font-semibold">Bestselling Products</h2>
                  {analytics.bestsellingProducts.length === 0 ? (
                    <p className="mt-4 text-xs text-[#5C5954]">
                      No unit sales recorded yet. Sales rankings reflect verified orders only.
                    </p>
                  ) : (
                    <ul className="mt-4 divide-y divide-[#E5E2DC] text-xs">
                      {analytics.bestsellingProducts.map((bp) => (
                        <li key={bp.productSlug} className="flex justify-between py-2.5">
                          <span className="font-medium">{bp.productName}</span>
                          <span>{bp.unitsSold} units</span>
                          <span className="font-semibold">{formatINR(bp.revenuePaise)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Products & Qikink Mapping */}
          {tab === "products" && (
            <div className="mt-8 space-y-6">
              <div className="flex justify-between">
                <h2 className="font-display text-xl font-semibold">
                  Catalogue & Qikink SKU Mapping
                </h2>
                <button
                  type="button"
                  onClick={() => setShowNewProduct((v) => !v)}
                  className="inline-flex items-center gap-1.5 bg-[#111111] px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New Product
                </button>
              </div>

              {showNewProduct && (
                <form
                  onSubmit={handleCreateProduct}
                  className="grid gap-4 border border-[#E5E2DC] bg-white p-6 sm:grid-cols-3"
                >
                  <select
                    value={newProd.categoryId}
                    onChange={(e) => setNewProd({ ...newProd, categoryId: e.target.value })}
                    className="border border-[#E5E2DC] px-3 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    placeholder="Product Name"
                    value={newProd.name}
                    onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                    className="border border-[#E5E2DC] px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="slug-url-name"
                    value={newProd.slug}
                    onChange={(e) => setNewProd({ ...newProd, slug: e.target.value })}
                    className="border border-[#E5E2DC] px-3 py-2 text-sm"
                  />
                  <input
                    required
                    type="number"
                    placeholder="Price (INR)"
                    value={newProd.priceRupees}
                    onChange={(e) => setNewProd({ ...newProd, priceRupees: e.target.value })}
                    className="border border-[#E5E2DC] px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Internal Variant SKU"
                    value={newProd.sku}
                    onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
                    className="border border-[#E5E2DC] px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Qikink SKU (optional)"
                    value={newProd.externalQikinkSku}
                    onChange={(e) =>
                      setNewProd({ ...newProd, externalQikinkSku: e.target.value })
                    }
                    className="border border-[#E5E2DC] px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Image URL or /images/..."
                    value={newProd.image}
                    onChange={(e) => setNewProd({ ...newProd, image: e.target.value })}
                    className="border border-[#E5E2DC] px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Size (e.g. M)"
                    value={newProd.size}
                    onChange={(e) => setNewProd({ ...newProd, size: e.target.value })}
                    className="border border-[#E5E2DC] px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Colour Name"
                    value={newProd.colorName}
                    onChange={(e) => setNewProd({ ...newProd, colorName: e.target.value })}
                    className="border border-[#E5E2DC] px-3 py-2 text-sm"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Product description"
                    value={newProd.description}
                    onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                    className="border border-[#E5E2DC] px-3 py-2 text-sm sm:col-span-3"
                  />
                  <button
                    type="submit"
                    className="bg-[#111111] py-2.5 text-xs font-semibold tracking-wider text-white uppercase"
                  >
                    Create Product
                  </button>
                </form>
              )}

              <div className="space-y-4">
                {products.map((p) => (
                  <div key={p.id} className="border border-[#E5E2DC] bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="font-display text-base font-semibold">{p.name}</p>
                        <p className="text-xs text-[#5C5954]">
                          {p.category?.name} • {formatINR(p.basePricePaise)} •{" "}
                          {p.variants.length} variants
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleToggleProductActive(p)}
                        className={`border px-3 py-1.5 text-xs font-semibold uppercase ${
                          p.isActive
                            ? "border-emerald-700 text-emerald-800"
                            : "border-red-700 text-red-800"
                        }`}
                      >
                        {p.isActive ? "Active" : "Inactive"}
                      </button>
                    </div>

                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E5E2DC] text-[#5C5954]">
                            <th className="py-1.5 pr-4">Internal SKU</th>
                            <th className="py-1.5 pr-4">Variant</th>
                            <th className="py-1.5 pr-4">Qikink External SKU</th>
                            <th className="py-1.5">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E2DC]">
                          {p.variants.slice(0, 5).map((v) => {
                            const currentMap =
                              v.podMappings?.find((m) => m.provider === "qikink")?.externalSku ||
                              "";
                            return (
                              <tr key={v.id}>
                                <td className="font-mono-tech py-2 pr-4">{v.sku}</td>
                                <td className="py-2 pr-4">
                                  {v.colorName} / {v.size}
                                </td>
                                <td className="py-2 pr-4">
                                  <input
                                    value={mappingDrafts[v.id] ?? currentMap}
                                    onChange={(e) =>
                                      setMappingDrafts({ ...mappingDrafts, [v.id]: e.target.value })
                                    }
                                    className="font-mono-tech w-48 border border-[#E5E2DC] px-2 py-1 text-xs"
                                  />
                                </td>
                                <td className="py-2">
                                  <button
                                    type="button"
                                    onClick={() => void handleSaveQikinkMapping(v.id, currentMap)}
                                    className="border border-[#111111] px-2.5 py-1 text-[11px] font-semibold uppercase hover:bg-[#111111] hover:text-white"
                                  >
                                    Save Map
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Orders & Fulfilment */}
          {tab === "orders" && (
            <div className="mt-8 space-y-6">
              {orders.length === 0 ? (
                <div className="border border-[#E5E2DC] bg-white p-10 text-center text-sm text-[#5C5954]">
                  No orders yet. Place a test order from the storefront to test live fulfilment &
                  tracking.
                </div>
              ) : (
                orders.map((o) => (
                  <div key={o.id} className="border border-[#E5E2DC] bg-white p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E2DC] pb-4">
                      <div>
                        <p className="font-mono-tech text-sm font-semibold">{o.orderNumber}</p>
                        <p className="text-xs text-[#5C5954]">
                          {o.customerName} ({o.customerEmail}, {o.customerPhone}) •{" "}
                          {formatDateTime(o.createdAt)}
                        </p>
                        <p className="mt-1 text-xs text-[#5C5954]">
                          Ship to: {o.shippingAddress.line1}, {o.shippingAddress.city} -{" "}
                          {o.shippingAddress.pincode}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-base font-semibold">{formatINR(o.totalPaise)}</p>
                        <p className="font-mono-tech text-xs text-[#9C4A2B]">Order: {o.status}</p>
                        <p className="font-mono-tech text-[11px] text-[#5C5954]">
                          Pay: {o.payments[0]?.status || "NONE"} • POD:{" "}
                          {o.fulfilment?.externalOrderId || o.fulfilment?.status || "NOT_QUEUED"}
                        </p>
                      </div>
                    </div>

                    {o.fulfilment?.lastError && (
                      <div className="mt-3 border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                        Last Fulfilment Error: {o.fulfilment.lastError}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {(o.status === "FULFILMENT_FAILED" || o.status === "CONFIRMED") && (
                        <button
                          type="button"
                          onClick={() => void handleRetryFulfilment(o.id)}
                          className="inline-flex items-center gap-1.5 bg-[#111111] px-3.5 py-2 text-xs font-semibold text-white uppercase"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Retry POD Fulfilment
                        </button>
                      )}
                      {o.fulfilment?.externalOrderId && (
                        <button
                          type="button"
                          onClick={() => void handleSyncTracking(o.id)}
                          className="inline-flex items-center gap-1.5 border border-[#111111] px-3.5 py-2 text-xs font-semibold uppercase hover:bg-[#F4F2ED]"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Sync POD Tracking
                        </button>
                      )}
                      {o.payments.some((p) => p.status === "CAPTURED") &&
                        o.status !== "REFUNDED" && (
                          <button
                            type="button"
                            onClick={() => void handleRefund(o.id)}
                            className="border border-red-700 px-3.5 py-2 text-xs font-semibold text-red-800 uppercase hover:bg-red-50"
                          >
                            Process Full Refund
                          </button>
                        )}
                    </div>
                  </div>
                ))
              )}

              {returns.length > 0 && (
                <div className="border border-[#E5E2DC] bg-white p-6">
                  <h3 className="font-display text-lg font-semibold">Return & Replacement Queue</h3>
                  <div className="mt-4 divide-y divide-[#E5E2DC] text-xs">
                    {returns.map((r) => (
                      <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div>
                          <p className="font-semibold">
                            {r.type} • {r.reason}
                          </p>
                          <p className="text-[#5C5954]">
                            Order ID: {r.orderId} • Status: {r.status}
                          </p>
                        </div>
                        {r.status === "REQUESTED" && (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => void handleReturnAction(r.id, "APPROVED")}
                              className="border border-emerald-700 px-3 py-1 font-semibold text-emerald-800 uppercase"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleReturnAction(r.id, "REJECTED")}
                              className="border border-red-700 px-3 py-1 font-semibold text-red-800 uppercase"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Customers */}
          {tab === "customers" && (
            <div className="mt-8 overflow-x-auto border border-[#E5E2DC] bg-white p-4 sm:p-6">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E2DC] text-[#5C5954] uppercase">
                    <th className="py-2 pr-4 whitespace-nowrap">Name</th>
                    <th className="py-2 pr-4 whitespace-nowrap">Email</th>
                    <th className="py-2 pr-4 whitespace-nowrap">Phone</th>
                    <th className="py-2 pr-4 whitespace-nowrap">Orders</th>
                    <th className="py-2 whitespace-nowrap">Total Spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2DC]">
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 pr-4 font-medium">{c.name}</td>
                      <td className="py-3 pr-4">{c.email}</td>
                      <td className="py-3 pr-4">{c.phone || "—"}</td>
                      <td className="py-3 pr-4">{c.orderCount}</td>
                      <td className="py-3 font-semibold">{formatINR(c.totalSpentPaise)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Categories Management */}
          {tab === "categories" && (
            <div className="mt-8 grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={(e) => void handleCreateCategory(e)}
                className="space-y-4 border border-[#E5E2DC] bg-white p-6 lg:col-span-5"
              >
                <h2 className="font-display text-lg font-semibold">Add Category</h2>
                <input
                  required
                  placeholder="Category Name (e.g. Outerwear)"
                  value={newCatForm.name}
                  onChange={(e) => setNewCatForm({ ...newCatForm, name: e.target.value })}
                  className="w-full border border-[#E5E2DC] px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Slug (e.g. outerwear)"
                  value={newCatForm.slug}
                  onChange={(e) => setNewCatForm({ ...newCatForm, slug: e.target.value })}
                  className="w-full border border-[#E5E2DC] px-3 py-2 text-sm"
                />
                <input
                  placeholder="Short editorial description"
                  value={newCatForm.description}
                  onChange={(e) => setNewCatForm({ ...newCatForm, description: e.target.value })}
                  className="w-full border border-[#E5E2DC] px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Sort Order (e.g. 20)"
                  value={newCatForm.sortOrder}
                  onChange={(e) => setNewCatForm({ ...newCatForm, sortOrder: e.target.value })}
                  className="w-full border border-[#E5E2DC] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-[#111111] py-2.5 text-xs font-semibold tracking-widest text-white uppercase"
                >
                  Create Category
                </button>
              </form>

              <div className="border border-[#E5E2DC] bg-white p-6 lg:col-span-7">
                <h2 className="font-display text-lg font-semibold">Catalogue Categories</h2>
                <div className="mt-4 divide-y divide-[#E5E2DC] text-xs">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="font-semibold text-[#171717]">
                          {cat.name}{" "}
                          <span className="font-mono-tech text-[#8C877E]">/{cat.slug}</span>
                        </p>
                        {cat.description && (
                          <p className="mt-0.5 text-[#5C5954]">{cat.description}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleToggleCategoryActive(cat)}
                        className={`border px-3 py-1.5 font-semibold uppercase ${
                          cat.isActive
                            ? "border-[#171717] text-[#171717]"
                            : "border-[#E5E2DC] text-[#8C877E]"
                        }`}
                      >
                        {cat.isActive ? "Active — Deactivate" : "Inactive — Activate"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Coupons Management */}
          {tab === "coupons" && (
            <div className="mt-8 grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={(e) => void handleCreateCoupon(e)}
                className="space-y-4 border border-[#E5E2DC] bg-white p-6 lg:col-span-5"
              >
                <h2 className="font-display text-lg font-semibold">Create Promotional Coupon</h2>
                <input
                  required
                  placeholder="Code (e.g. NOWEAR10)"
                  value={newCouponForm.code}
                  onChange={(e) => setNewCouponForm({ ...newCouponForm, code: e.target.value })}
                  className="w-full border border-[#E5E2DC] px-3 py-2 text-sm uppercase"
                />
                <input
                  placeholder="Description"
                  value={newCouponForm.description}
                  onChange={(e) =>
                    setNewCouponForm({ ...newCouponForm, description: e.target.value })
                  }
                  className="w-full border border-[#E5E2DC] px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={newCouponForm.discountType}
                    onChange={(e) =>
                      setNewCouponForm({
                        ...newCouponForm,
                        discountType: e.target.value as "PERCENTAGE" | "FLAT_PAISE",
                      })
                    }
                    className="border border-[#E5E2DC] px-3 py-2 text-sm"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FLAT_PAISE">Flat INR (₹)</option>
                  </select>
                  <input
                    required
                    type="number"
                    min={1}
                    placeholder={newCouponForm.discountType === "PERCENTAGE" ? "10 (%)" : "250 (₹)"}
                    value={newCouponForm.discountValue}
                    onChange={(e) =>
                      setNewCouponForm({ ...newCouponForm, discountValue: e.target.value })
                    }
                    className="border border-[#E5E2DC] px-3 py-2 text-sm"
                  />
                </div>
                <input
                  type="number"
                  min={0}
                  placeholder="Minimum Order (INR)"
                  value={newCouponForm.minOrderRupees}
                  onChange={(e) =>
                    setNewCouponForm({ ...newCouponForm, minOrderRupees: e.target.value })
                  }
                  className="w-full border border-[#E5E2DC] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-[#111111] py-2.5 text-xs font-semibold tracking-widest text-white uppercase"
                >
                  Save Coupon
                </button>
              </form>

              <div className="border border-[#E5E2DC] bg-white p-6 lg:col-span-7">
                <h2 className="font-display text-lg font-semibold">Active & Archived Coupons</h2>
                <div className="mt-4 divide-y divide-[#E5E2DC] text-xs">
                  {coupons.map((cp) => (
                    <div
                      key={cp.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="font-mono-tech text-sm font-semibold">{cp.code}</p>
                        <p className="mt-0.5 text-[#5C5954]">
                          {cp.discountType === "PERCENTAGE"
                            ? `${cp.discountValue}% off`
                            : `${formatINR(cp.discountValue)} off`}{" "}
                          • Min order {formatINR(cp.minOrderPaise)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleToggleCouponActive(cp)}
                        className={`border px-3 py-1.5 font-semibold uppercase ${
                          cp.isActive
                            ? "border-[#171717] text-[#171717]"
                            : "border-[#E5E2DC] text-[#8C877E]"
                        }`}
                      >
                        {cp.isActive ? "Active — Disable" : "Inactive — Enable"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Newsletter Subscribers */}
          {tab === "newsletter" && (
            <div className="mt-8 border border-[#E5E2DC] bg-white p-6">
              <h2 className="font-display text-lg font-semibold">Newsletter Subscribers</h2>
              {subscribers.length === 0 ? (
                <p className="mt-4 text-xs text-[#5C5954]">
                  No newsletter subscribers recorded yet.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[400px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5E2DC] text-[#5C5954] uppercase">
                        <th className="py-2 pr-4">Email</th>
                        <th className="py-2">Subscribed At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E2DC]">
                      {subscribers.map((sub) => (
                        <tr key={sub.id}>
                          <td className="py-3 pr-4 font-medium">{sub.email}</td>
                          <td className="py-3 text-[#5C5954]">{formatDateTime(sub.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Website Content Management */}
          {tab === "content" && siteContent && (
            <form
              onSubmit={(e) => void handleSaveContent(e)}
              className="mt-8 max-w-2xl space-y-4 border border-[#E5E2DC] bg-white p-6"
            >
              <h2 className="font-display text-lg font-semibold">
                Editorial Storefront Copy
              </h2>
              <p className="text-xs text-[#5C5954]">
                Manage the top announcement bar and campaign headlines served via{" "}
                <code className="font-mono-tech">/api/catalog/content</code>.
              </p>

              <div>
                <label className="block text-[10px] font-semibold tracking-wider text-[#5C5954] uppercase">
                  Announcement Strip Text
                </label>
                <input
                  required
                  value={siteContent.announcementText}
                  onChange={(e) =>
                    setSiteContent({ ...siteContent, announcementText: e.target.value })
                  }
                  className="mt-1 w-full border border-[#E5E2DC] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-wider text-[#5C5954] uppercase">
                  Hero Headline
                </label>
                <input
                  required
                  value={siteContent.heroHeadline}
                  onChange={(e) =>
                    setSiteContent({ ...siteContent, heroHeadline: e.target.value })
                  }
                  className="mt-1 w-full border border-[#E5E2DC] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-wider text-[#5C5954] uppercase">
                  Hero Subheadline
                </label>
                <input
                  required
                  value={siteContent.heroSubheadline}
                  onChange={(e) =>
                    setSiteContent({ ...siteContent, heroSubheadline: e.target.value })
                  }
                  className="mt-1 w-full border border-[#E5E2DC] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold tracking-wider text-[#5C5954] uppercase">
                  Featured Campaign Title
                </label>
                <input
                  required
                  value={siteContent.featuredCampaignTitle}
                  onChange={(e) =>
                    setSiteContent({ ...siteContent, featuredCampaignTitle: e.target.value })
                  }
                  className="mt-1 w-full border border-[#E5E2DC] px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingContent}
                className="bg-[#111111] px-6 py-2.5 text-xs font-semibold tracking-widest text-white uppercase disabled:opacity-50"
              >
                {savingContent ? "Saving..." : "Save Storefront Content"}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
