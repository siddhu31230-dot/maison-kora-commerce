import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchProductsServer } from "@/lib/server-api";
import { CinematicTrainHero } from "@/components/CinematicTrainHero";
import { HomeNewsletterBlock } from "@/components/HomeNewsletterBlock";
import { LuxuryCategorySection } from "@/components/LuxuryCategorySection";
import {
  MaskRevealImage,
  ParallaxFrame,
  RevealSection,
  StaggerGroup,
  StaggerItem,
} from "@/components/MotionPrimitives";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const allProducts = await fetchProductsServer({ limit: "24" });
  const newArrivals = allProducts.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = allProducts.filter((p) => p.isBestseller).slice(0, 4);

  return (
    <div className="bg-[#F7F4EE] text-[#111111]">
      {/* 1. Minimal announcement bar & 2. Transparent navigation are rendered in Navbar */}
      {/* 3. Cinematic Train Hero */}
      <CinematicTrainHero />

      {/* 4. New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <RevealSection className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFD6C7] pb-5">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.24em] text-[#A69A89] uppercase">
              Latest Releases
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-normal sm:text-4xl">New Arrivals</h2>
          </div>
          <Link
            href="/shop?sort=newest"
            className="group inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#111111] uppercase transition-colors hover:text-[#A69A89]"
          >
            Shop New Arrivals
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </RevealSection>

        <StaggerGroup className="mt-10 grid grid-cols-2 gap-5 sm:gap-8 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} showQuickAdd />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {/* 5. Men's Collection & 6. Women's Collection & 7. Oversized T-shirts & 8. Hoodies and Sweatshirts (+ Accessories & Lifestyle) */}
      <LuxuryCategorySection />

      {/* 9. Featured Campaign */}
      <section id="collections" className="relative overflow-hidden bg-[#111111] text-[#F7F4EE]">
        <div className="relative min-h-[68vh] w-full">
          <ParallaxFrame offset={24} className="absolute inset-0 h-full w-full">
            <img
              src="/images/new-drop-campaign.png"
              alt="Monolith 01 structured heavyweight hoodie campaign"
              loading="lazy"
              className="h-full w-full object-cover opacity-75"
            />
          </ParallaxFrame>
          <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/45 to-transparent" />

          <RevealSection className="relative z-10 mx-auto flex min-h-[68vh] max-w-7xl flex-col justify-end px-4 py-16 sm:px-6 lg:px-8">
            <p className="text-[11px] font-semibold tracking-[0.26em] text-[#D5C4A5] uppercase">
              Featured Campaign
            </p>
            <h2 className="font-campaign mt-3 max-w-2xl text-4xl leading-tight font-normal text-[#F7F4EE] sm:text-5xl lg:text-6xl">
              Monolith 01 — Sculpted Contemporary Essentials.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#D5C4A5]">
              Minimalist boxy silhouettes and architectural fleece engineered for modern uniformity.
            </p>
            <div className="mt-8">
              <Link
                href="/collections/monolith-01"
                className="group inline-flex min-h-[48px] items-center gap-2.5 border border-[#F7F4EE] bg-[#F7F4EE] px-8 py-3.5 text-[11px] font-semibold tracking-[0.2em] text-[#111111] uppercase transition-colors hover:bg-transparent hover:text-[#F7F4EE]"
              >
                <span>Discover the Drop</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* 10. Brand Story */}
      <section id="brand-story" className="border-y border-[#DFD6C7] bg-[#FFFFFF]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
          <div className="lg:col-span-6">
            <MaskRevealImage>
              <ParallaxFrame offset={18} className="aspect-[3/4] w-full bg-[#F7F4EE]">
                <img
                  src="/images/brand-story-editorial.png"
                  alt="Tactile draped cotton silhouettes in sunlit travertine studio"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </ParallaxFrame>
            </MaskRevealImage>
          </div>

          <RevealSection delay={0.12} className="space-y-6 lg:col-span-6">
            <p className="text-[11px] font-semibold tracking-[0.24em] text-[#A69A89] uppercase">
              Brand Story
            </p>
            <h2 className="font-campaign text-4xl leading-[1.02] font-normal text-[#111111] sm:text-5xl">
              MORE THAN JUST CLOTHING.
            </h2>
            <p className="max-w-lg text-base leading-relaxed text-[#242424]/80">
              A considered collection for individuals who express themselves through what they wear.
            </p>
            <div className="pt-2">
              <Link
                href="/world"
                className="group inline-flex min-h-[46px] items-center gap-2.5 border border-[#111111] px-7 py-3 text-[11px] font-semibold tracking-[0.18em] text-[#111111] uppercase transition-colors hover:bg-[#111111] hover:text-[#F7F4EE]"
              >
                <span>World of the Brand</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* 11. Digital Lookbook Preview */}
      <section className="bg-[#D5C4A5]/25">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
          <RevealSection className="order-2 space-y-6 lg:order-1 lg:col-span-5">
            <p className="text-[11px] font-semibold tracking-[0.24em] text-[#A69A89] uppercase">
              Editorial Magazine
            </p>
            <h2 className="font-campaign text-4xl leading-[1.02] font-normal text-[#111111] sm:text-5xl">
              The Digital Lookbook
            </h2>
            <p className="text-sm leading-relaxed text-[#242424]/80">
              Browse three editorial chapters pairing architectural silhouettes, studio photography,
              and direct links to shop every look.
            </p>
            <div className="pt-2">
              <Link
                href="/lookbook"
                className="group inline-flex min-h-[46px] items-center gap-2.5 bg-[#111111] px-7 py-3 text-[11px] font-semibold tracking-[0.18em] text-[#F7F4EE] uppercase transition-colors hover:bg-[#242424]"
              >
                <span>Open Lookbook</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </RevealSection>

          <div className="order-1 lg:order-2 lg:col-span-7">
            <MaskRevealImage delay={0.1}>
              <Link
                href="/lookbook"
                className="group relative block aspect-[16/10] w-full overflow-hidden bg-[#F5F1E9]"
              >
                <Image
                  src="/images/hero-luxury-campaign.png"
                  alt="Maison Kora Season 01 Digital Lookbook"
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </Link>
            </MaskRevealImage>
          </div>
        </div>
      </section>

      {/* 12. Best Sellers */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <RevealSection className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFD6C7] pb-5">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.24em] text-[#A69A89] uppercase">
              Signature Icons
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-normal sm:text-4xl">Best Sellers</h2>
          </div>
          <Link
            href="/shop?sort=bestseller"
            className="group inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#111111] uppercase transition-colors hover:text-[#A69A89]"
          >
            Shop Best Sellers
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </RevealSection>

        <StaggerGroup className="mt-10 grid grid-cols-2 gap-5 sm:gap-8 lg:grid-cols-4">
          {bestSellers.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} showQuickAdd />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </section>

      {/* 13. Newsletter & 14. Footer (rendered by RootLayout) */}
      <HomeNewsletterBlock />
    </div>
  );
}
