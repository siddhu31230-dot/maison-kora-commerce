import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import {
  MaskRevealImage,
  RevealSection,
  StaggerGroup,
  StaggerItem,
} from "@/components/MotionPrimitives";

const JOURNAL_CARDS = [
  {
    number: "01",
    date: "Design Inspiration",
    title: "Modernist Indian Architecture as Garment Proportion",
    excerpt:
      "Drawn from sunlit travertine courtyards and civic concrete geometry across Bengaluru and Chandigarh, translated into drop-shoulder silhouettes.",
    image: "/images/hero-luxury-campaign.png",
  },
  {
    number: "02",
    date: "Studio Practice",
    title: "Made on Demand: Batch-of-One Production",
    excerpt:
      "Instead of holding speculative seasonal stock, each garment enters production only after an order is confirmed.",
    image: "/images/brand-story-editorial.png",
  },
  {
    number: "03",
    date: "Season 01",
    title: "Monolith 01: Monochrome Structure",
    excerpt:
      "Exploring weight, drape, and tonal restraint across charcoal fleece, warm ivory cotton, and matte stoneware objects.",
    image: "/images/new-drop-campaign.png",
  },
];

export default function WorldOfTheBrandPage() {
  return (
    <div className="bg-[#F5F1E9] text-[#171717]">
      {/* Opening Header */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <RevealSection className="max-w-3xl space-y-5">
          <p className="text-[11px] font-semibold tracking-[0.26em] text-[#A69A88] uppercase">
            World of the Brand
          </p>
          <h1 className="font-editorial text-5xl leading-[0.98] font-normal sm:text-6xl lg:text-7xl">
            Quiet Luxury. Individual Form.
          </h1>
          <p className="text-base leading-relaxed text-[#5A554E] sm:text-lg">
            {BRAND_CONFIG.name} is an independent Bengaluru-based contemporary fashion and lifestyle
            house creating considered essentials made to order in India.
          </p>
        </RevealSection>
      </section>

      {/* Our Story + Design Inspiration Split */}
      <section className="border-y border-[#DFD6C7] bg-[#FFFFFF]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <MaskRevealImage>
              <div className="aspect-[3/4] overflow-hidden bg-[#F5F1E9]">
                <img
                  src="/images/brand-story-editorial.png"
                  alt="Maison Kora fabric and studio palette"
                  className="h-full w-full object-cover"
                />
              </div>
            </MaskRevealImage>
          </div>

          <RevealSection delay={0.1} className="space-y-8 lg:col-span-6">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] text-[#A69A88] uppercase">
                Our Story
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-normal sm:text-4xl">
                Independent &amp; Made to Order
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5A554E]">
                Founded as a direct-to-client digital house, {BRAND_CONFIG.name} owns every stage
                of its design direction, catalog curation, and customer experience—connecting
                directly with local Indian print-on-demand manufacturing only when an order is
                placed.
              </p>
            </div>

            <div className="border-t border-[#DFD6C7] pt-6">
              <p className="text-[10px] font-semibold tracking-[0.22em] text-[#A69A88] uppercase">
                Design Inspiration
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#5A554E]">
                Inspired by calm architectural shadows, travertine stone, and unhurried daily
                rituals—favoring clean silhouettes and muted neutral tones over transient loud
                graphics.
              </p>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* Brand Philosophy & Collection Philosophy */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <RevealSection className="mb-12">
          <p className="text-[11px] font-semibold tracking-[0.24em] text-[#A69A88] uppercase">
            Principles
          </p>
          <h2 className="font-editorial mt-1 text-3xl font-normal sm:text-4xl">
            Brand &amp; Collection Philosophy
          </h2>
        </RevealSection>

        <StaggerGroup className="grid gap-8 md:grid-cols-3">
          <StaggerItem className="border-t border-[#DFD6C7] pt-6">
            <span className="font-mono-tech text-xs text-[#A69A88]">01</span>
            <h3 className="font-editorial mt-3 text-2xl font-normal">Thoughtful Design</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#77716A]">
              Restrained typography, balanced sleeve drops, and timeless neutral colourways built to
              integrate seamlessly into an existing wardrobe.
            </p>
          </StaggerItem>
          <StaggerItem className="border-t border-[#DFD6C7] pt-6">
            <span className="font-mono-tech text-xs text-[#A69A88]">02</span>
            <h3 className="font-editorial mt-3 text-2xl font-normal">Collection Architecture</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#77716A]">
              Every capsule—Monolith 01, Deccan Archive, and Object Series—is organized around
              cohesive proportions rather than fleeting trends.
            </p>
          </StaggerItem>
          <StaggerItem className="border-t border-[#DFD6C7] pt-6">
            <span className="font-mono-tech text-xs text-[#A69A88]">03</span>
            <h3 className="font-editorial mt-3 text-2xl font-normal">Client Relationship</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#77716A]">
              Transparent INR pricing, verified payment security, and direct fulfilment tracking
              from confirmation to doorstep delivery.
            </p>
          </StaggerItem>
        </StaggerGroup>
      </section>

      {/* Editorial Journal Section */}
      <section className="border-t border-[#DFD6C7] bg-[#FFFFFF]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFD6C7] pb-5">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] text-[#A69A88] uppercase">
                Editorial Dispatches
              </p>
              <h2 className="font-editorial mt-1 text-3xl font-normal sm:text-4xl">The Journal</h2>
            </div>
            <Link
              href="/journal"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase hover:text-[#A69A88]"
            >
              Read Full Journal <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <StaggerGroup className="mt-10 grid gap-8 md:grid-cols-3">
            {JOURNAL_CARDS.map((card) => (
              <StaggerItem key={card.number}>
                <article className="group space-y-4">
                  <div className="aspect-[4/3] overflow-hidden bg-[#F5F1E9]">
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                  <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#A69A88] uppercase">
                    {card.number} • {card.date}
                  </p>
                  <h3 className="font-editorial text-2xl font-normal text-[#171717]">
                    {card.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#77716A]">{card.excerpt}</p>
                </article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Contact Section */}
      <section className="border-t border-[#DFD6C7] bg-[#D5C4A5]/30">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#A69A88] uppercase">
              Client Concierge
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-normal">Contact the Studio</h2>
            <p className="mt-2 text-sm text-[#5A554E]">
              {BRAND_CONFIG.supportEmail} • {BRAND_CONFIG.supportPhone} • {BRAND_CONFIG.city}
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex min-h-[48px] items-center gap-2.5 bg-[#171717] px-8 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#F5F1E9] uppercase transition-colors hover:bg-[#2F2F2F]"
          >
            Explore the Collection
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
