import { db, ProductWithDetails } from "../db/store.js";
import { AppError } from "../middleware/errorHandler.js";

export interface ProductFilterQuery {
  search?: string;
  category?: string;
  collection?: string;
  minPricePaise?: number;
  maxPricePaise?: number;
  size?: string;
  color?: string;
  featured?: boolean;
  newArrival?: boolean;
  bestseller?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "bestseller";
  page?: number;
  limit?: number;
}

export async function getActiveCategories() {
  return db.listCategories(false);
}

export async function queryProducts(query: ProductFilterQuery) {
  const all = await db.listProducts(false);

  const filtered = all.filter((p) => {
    if (query.category) {
      const categorySlugs = query.category
        .split(",")
        .map((slug) => slug.trim())
        .filter(Boolean);
      if (categorySlugs.length > 0 && !categorySlugs.includes(p.category.slug)) return false;
    }
    if (query.collection && p.collection !== query.collection) return false;
    if (query.featured && !p.isFeatured) return false;
    if (query.newArrival && !p.isNewArrival) return false;
    if (query.bestseller && !p.isBestseller) return false;

    if (query.search) {
      const q = query.search.toLowerCase().trim();
      const hay = `${p.name} ${p.subtitle ?? ""} ${p.description} ${p.category.name} ${p.tags.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    if (query.minPricePaise !== undefined && p.basePricePaise < query.minPricePaise) return false;
    if (query.maxPricePaise !== undefined && p.basePricePaise > query.maxPricePaise) return false;

    if (query.size) {
      const hasSize = p.variants.some(
        (v) => v.isActive && v.size.toLowerCase() === query.size!.toLowerCase()
      );
      if (!hasSize) return false;
    }

    if (query.color) {
      const hasColor = p.variants.some(
        (v) => v.isActive && v.colorName.toLowerCase().includes(query.color!.toLowerCase())
      );
      if (!hasColor) return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (query.sort) {
      case "price_asc":
        return a.basePricePaise - b.basePricePaise;
      case "price_desc":
        return b.basePricePaise - a.basePricePaise;
      case "bestseller":
        return Number(b.isBestseller) - Number(a.isBestseller);
      case "newest":
      default:
        return b.createdAt.getTime() - a.createdAt.getTime();
    }
  });

  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(48, Math.max(1, query.limit ?? 12));
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const items = sorted.slice(start, start + limit);

  // Extract facet options from active catalog so UI filters always stay accurate
  const availableSizes = Array.from(
    new Set(all.flatMap((p) => p.variants.filter((v) => v.isActive).map((v) => v.size)))
  );
  const availableColors = Array.from(
    new Map(
      all
        .flatMap((p) => p.variants.filter((v) => v.isActive))
        .map((v) => [v.colorName, { name: v.colorName, hex: v.colorHex }])
    ).values()
  );

  return {
    items,
    pagination: { page, limit, total, totalPages },
    facets: {
      sizes: availableSizes,
      colors: availableColors,
    },
  };
}

export async function getProductBySlugWithRelated(slug: string): Promise<{
  product: ProductWithDetails;
  related: ProductWithDetails[];
}> {
  const product = await db.findProductBySlug(slug, false);
  if (!product) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");
  }

  const all = await db.listProducts(false);
  const related = all
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const aScore = (a.categoryId === product.categoryId ? 2 : 0) + (a.collection === product.collection ? 1 : 0);
      const bScore = (b.categoryId === product.categoryId ? 2 : 0) + (b.collection === product.collection ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, 4);

  return { product, related };
}
