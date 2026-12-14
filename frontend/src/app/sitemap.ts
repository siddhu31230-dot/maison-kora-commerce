import type { MetadataRoute } from "next";
import { JOURNAL_ENTRIES } from "@/data/journal";
import { fetchProductsServer } from "@/lib/server-api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const products = await fetchProductsServer({ limit: "48" });

  const staticRoutes = [
    "",
    "/shop",
    "/lookbook",
    "/collections/monolith-01",
    "/collections/deccan-archive",
    "/collections/object-series",
    "/collections/men",
    "/collections/women",
    "/collections/oversized-t-shirts",
    "/collections/t-shirts",
    "/collections/hoodies",
    "/collections/sweatshirts",
    "/collections/outerwear",
    "/collections/western-wear",
    "/collections/modern-bags",
    "/collections/footwear",
    "/collections/accessories",
    "/collections/lifestyle",
    "/world",
    "/wishlist",
    "/journal",
    ...JOURNAL_ENTRIES.map((e) => `/journal/${e.slug}`),
    "/policies",
    "/track",
    "/cart",
    "/account",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
  }));

  const productRoutes = products.map((p) => ({
    url: `${siteUrl}/product/${p.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...productRoutes];
}
