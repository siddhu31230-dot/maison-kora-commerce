import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchProductsServer } from "@/lib/server-api";
import { formatINR } from "@/lib/format";
import {
  MaskRevealImage,
  ParallaxFrame,
  RevealSection,
} from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export default async function DigitalLookbookPage() {
  const products = await fetchProductsServer({ limit: "24" });

  const look1Products = products.filter((p) => p.collection === "monolith-01").slice(0, 3);
  const look2Products = products.filter((p) => p.collection === "deccan-archive").slice(0, 2);
  const look3Products = products.filter((p) => p.collection === "object-series").slice(0, 3);

  const chapters = [
    {
      number: "Chapter I",
      title: "Monolith in Motion",
      subtitle: "Sculpted 240 GSM & 380 GSM silhouettes framed in brutalist concrete.",
      story:
        "Designed around clean shoulder drops and architectural drape, Look 01 pairs charcoal heavyweight fleece with warm bone jersey for effortless transitional layering.",
      heroImage: "/images/new-drop-campaign.png",
      heroAlt: "Chapter I Monolith in Motion editorial campaign",
      products: look1Products,
      ctaHref: "/shop?collection=monolith-01",
    },
    {
      number: "Chapter II",
      title: "Sandstone & Sunlight",
      subtitle: "Neutral ivory, travertine, and muted taupe proportions.",
      story:
        "Warm morning light reveals the combed cotton weave and structured ribbing of the Deccan Archive pieces—crafted to hold form without loud branding.",
      heroImage: "/images/cat-ed-men.webp",
      heroAlt: "Chapter II Sandstone & Sunlight editorial look",
      products: look2Products.length > 0 ? look2Products : products.slice(0, 2),
      ctaHref: "/shop?collection=deccan-archive",
    },
    {
      number: "Chapter III",
      title: "Studio & Daily Objects",
      subtitle: "Unbleached 12 oz duck canvas, stoneware, and matte protection.",
      story:
        "Extending the house aesthetic beyond apparel into everyday tactile carryalls, ceramic vessels, and archival prints made to order.",
      heroImage: "/images/cat-ed-lifestyle.webp",
      heroAlt: "Chapter III Studio & Daily Objects campaign",
      products: look3Products,
      ctaHref: "/shop?collection=object-series",
    },
  ];

  return (
    <div className="bg-[#F5F1E9] text-[#171717]">
      {/* Opening Masthead */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <RevealSection className="max-w-3xl space-y-5">
          <p className="text-[11px] font-semibold tracking-[0.28em] text-[#82786B] uppercase">
            Editorial Lookbook • Season 01
          </p>
          <h1 className="font-editorial text-5xl leading-[0.95] font-normal sm:text-6xl lg:text-7xl">
            Digital Lookbook
          </h1>
          <p className="text-base leading-relaxed text-[#5A554E] sm:text-lg">
            A visual study in proportion, shadow, and calm utility—featuring shoppable pieces from
            our current made-to-order collection.
          </p>
        </RevealSection>
      </section>

      {/* Lookbook Chapters */}
      <div className="divide-y divide-[#DDD5C7]">
        {chapters.map((chap, idx) => (
          <section
            key={chap.number}
            className={idx % 2 === 1 ? "bg-[#FFFFFF]" : "bg-[#F5F1E9]"}
          >
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
              {/* Full-Screen / Wide Editorial Image */}
              <MaskRevealImage>
                <ParallaxFrame offset={18} className="aspect-[16/9] w-full bg-[#171717]">
                  <img
                    src={chap.heroImage}
                    alt={chap.heroAlt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </ParallaxFrame>
              </MaskRevealImage>

              <div className="mt-12 grid gap-10 lg:grid-cols-12">
                <RevealSection className="space-y-4 lg:col-span-5">
                  <p className="font-mono-tech text-[11px] tracking-[0.22em] text-[#82786B] uppercase">
                    {chap.number}
                  </p>
                  <h2 className="font-editorial text-4xl font-normal text-[#171717]">
                    {chap.title}
                  </h2>
                  <p className="text-sm font-medium text-[#171717]">{chap.subtitle}</p>
                  <p className="text-sm leading-relaxed text-[#82786B]">{chap.story}</p>
                  <div className="pt-2">
                    <Link
                      href={chap.ctaHref}
                      className="group inline-flex items-center gap-2 border border-[#171717] px-6 py-3 text-[11px] font-semibold tracking-[0.18em] uppercase transition-colors hover:bg-[#171717] hover:text-[#F5F1E9]"
                    >
                      <span>Shop {chap.number}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </RevealSection>

                {/* Embedded Shoppable Outfit Pieces */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-7">
                  {chap.products.map((prod) => (
                    <Link
                      key={prod.id}
                      href={`/product/${prod.slug}`}
                      className="group block"
                    >
                      <div className="aspect-[3/4] overflow-hidden bg-[#FFFFFF]">
                        <img
                          src={prod.images[0] || "/images/cat-oversized-tee.png"}
                          alt={prod.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      </div>
                      <p className="mt-3 text-sm font-medium text-[#171717] group-hover:text-[#82786B]">
                        {prod.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#82786B]">
                        {formatINR(prod.basePricePaise)}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
