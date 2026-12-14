import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BRAND_CONFIG } from "@/config/brand";
import { fetchProductBySlugServer } from "@/lib/server-api";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await fetchProductBySlugServer(slug);
  if (!data) {
    return { title: "Product Not Found" };
  }
  const { product } = data;
  return {
    title: product.seoTitle || product.name,
    description: product.seoDescription || product.description.slice(0, 155),
    openGraph: {
      title: `${product.name} | ${BRAND_CONFIG.name}`,
      description: product.description.slice(0, 155),
      images: product.images[0] ? [{ url: product.images[0] }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchProductBySlugServer(slug);
  if (!data) {
    notFound();
  }

  const { product } = data;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://maisonkora.in";
  const inStock = product.variants.some((v) => v.isActive && v.stockStatus !== "out_of_stock");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.seoDescription || product.description,
    image: product.images.map((img) =>
      img.startsWith("http") ? img : `${siteUrl}${img}`,
    ),
    brand: {
      "@type": "Brand",
      name: BRAND_CONFIG.name,
    },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/product/${product.slug}`,
      priceCurrency: "INR",
      price: (product.basePricePaise / 100).toFixed(2),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient product={product} related={data.related} />
    </>
  );
}
