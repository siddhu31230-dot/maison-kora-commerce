import { Category, Product } from "@/types";
import {
  findStandaloneProductWithRelated,
  getReachableBackendUrl,
  listStandaloneCategories,
  queryStandaloneProducts,
} from "./standalone-catalog";

export async function fetchCategoriesServer(): Promise<Category[]> {
  const backendUrl = getReachableBackendUrl();
  if (!backendUrl) {
    return listStandaloneCategories();
  }
  try {
    const res = await fetch(`${backendUrl}/api/catalog/categories`, { cache: "no-store" });
    if (!res.ok) return listStandaloneCategories();
    const data = await res.json();
    return data.categories || listStandaloneCategories();
  } catch {
    return listStandaloneCategories();
  }
}

export async function fetchProductsServer(params?: Record<string, string>): Promise<Product[]> {
  const backendUrl = getReachableBackendUrl();
  const fallback = () =>
    queryStandaloneProducts({
      search: params?.search,
      category: params?.category,
      collection: params?.collection,
      minPrice: params?.minPrice ? Number(params.minPrice) : undefined,
      maxPrice: params?.maxPrice ? Number(params.maxPrice) : undefined,
      size: params?.size,
      color: params?.color,
      featured: params?.featured === "true",
      newArrival: params?.newArrival === "true",
      bestseller: params?.bestseller === "true",
      sort:
        params?.sort === "price_asc" ||
        params?.sort === "price_desc" ||
        params?.sort === "bestseller" ||
        params?.sort === "newest"
          ? params.sort
          : "newest",
      page: params?.page ? Number(params.page) : 1,
      limit: params?.limit ? Number(params.limit) : 12,
    }).items;

  if (!backendUrl) {
    return fallback();
  }

  try {
    const qs = params ? `?${new URLSearchParams(params).toString()}` : "";
    const res = await fetch(`${backendUrl}/api/catalog/products${qs}`, { cache: "no-store" });
    if (!res.ok) return fallback();
    const data = await res.json();
    return Array.isArray(data.items) ? data.items : fallback();
  } catch {
    return fallback();
  }
}

export async function fetchProductBySlugServer(
  slug: string
): Promise<{ product: Product; related: Product[] } | null> {
  const backendUrl = getReachableBackendUrl();
  if (!backendUrl) {
    return findStandaloneProductWithRelated(slug);
  }
  try {
    const res = await fetch(`${backendUrl}/api/catalog/products/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (!res.ok) return findStandaloneProductWithRelated(slug);
    return res.json();
  } catch {
    return findStandaloneProductWithRelated(slug);
  }
}
