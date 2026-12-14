import { Category, Product } from "@/types";

const API_BASE = `${process.env.BACKEND_INTERNAL_URL || "http://127.0.0.1:4000"}/api`;

export async function fetchCategoriesServer(): Promise<Category[]> {
  try {
    const res = await fetch(`${API_BASE}/catalog/categories`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return data.categories || [];
  } catch {
    return [];
  }
}

export async function fetchProductsServer(params?: Record<string, string>): Promise<Product[]> {
  try {
    const qs = params ? `?${new URLSearchParams(params).toString()}` : "";
    const res = await fetch(`${API_BASE}/catalog/products${qs}`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return data.items || [];
  } catch {
    return [];
  }
}

export async function fetchProductBySlugServer(
  slug: string
): Promise<{ product: Product; related: Product[] } | null> {
  try {
    const res = await fetch(`${API_BASE}/catalog/products/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}
