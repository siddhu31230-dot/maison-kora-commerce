"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { LUXURY_EASE } from "./MotionPrimitives";

interface EditorialCategoryItem {
  id: string;
  title: string;
  eyebrow: string;
  href: string;
  image: string;
  alt: string;
  gridClass: string;
  heightClass: string;
  sizes: string;
}

const EDITORIAL_CATEGORIES: EditorialCategoryItem[] = [
  {
    id: "men",
    title: "MEN",
    eyebrow: "01 — Menswear",
    href: "/collections/men",
    image: "/images/cat-ed-men.webp",
    alt: "Male fashion model wearing oversized charcoal-taupe streetwear in a travertine architectural courtyard",
    gridClass: "lg:col-span-7",
    heightClass: "h-[360px] sm:h-[430px] lg:h-[500px]",
    sizes: "(max-width: 1024px) 100vw, 58vw",
  },
  {
    id: "women",
    title: "WOMEN",
    eyebrow: "02 — Womenswear",
    href: "/collections/women",
    image: "/images/cat-ed-women.webp",
    alt: "Female fashion model in minimalist ivory heavyweight tee and tailored trousers inside a sandstone studio",
    gridClass: "lg:col-span-5",
    heightClass: "h-[400px] sm:h-[430px] lg:h-[500px]",
    sizes: "(max-width: 1024px) 100vw, 42vw",
  },
  {
    id: "oversized-t-shirts",
    title: "OVERSIZED T-SHIRTS",
    eyebrow: "03 — 240 GSM Jersey",
    href: "/collections/oversized-t-shirts",
    image: "/images/cat-ed-oversized.webp",
    alt: "Close-up editorial portrait highlighting combed cotton texture and drop-shoulder silhouette",
    gridClass: "lg:col-span-5",
    heightClass: "h-[380px] sm:h-[430px] lg:h-[480px]",
    sizes: "(max-width: 1024px) 100vw, 42vw",
  },
  {
    id: "hoodies",
    title: "HOODIES",
    eyebrow: "04 — 380 GSM Fleece",
    href: "/collections/hoodies",
    image: "/images/cat-ed-hoodies.webp",
    alt: "Structured charcoal-espresso heavyweight hoodie in dramatic studio shadows",
    gridClass: "lg:col-span-7",
    heightClass: "h-[360px] sm:h-[430px] lg:h-[480px]",
    sizes: "(max-width: 1024px) 100vw, 58vw",
  },
  {
    id: "sweatshirts",
    title: "SWEATSHIRTS",
    eyebrow: "05 — Monolith Fleece & Drop-Shoulder",
    href: "/collections/sweatshirts",
    image: "/images/cat-ed-sweatshirts.webp",
    alt: "Charcoal heavyweight drop-shoulder garment in minimalist studio lighting",
    gridClass: "lg:col-span-4",
    heightClass: "h-[360px] sm:h-[400px] lg:h-[430px]",
    sizes: "(max-width: 1024px) 100vw, 33vw",
  },
  {
    id: "accessories",
    title: "ACCESSORIES",
    eyebrow: "06 — Carry & Caps",
    href: "/collections/accessories",
    image: "/images/cat-ed-accessories.webp",
    alt: "Unbleached heavy canvas tote carryall in warm studio lighting",
    gridClass: "lg:col-span-4",
    heightClass: "h-[360px] sm:h-[400px] lg:h-[430px]",
    sizes: "(max-width: 1024px) 100vw, 33vw",
  },
  {
    id: "lifestyle",
    title: "LIFESTYLE",
    eyebrow: "07 — Everyday Objects",
    href: "/collections/lifestyle",
    image: "/images/cat-ed-lifestyle.webp",
    alt: "Archival poster and matte phone case arranged on a travertine architectural plinth",
    gridClass: "lg:col-span-4",
    heightClass: "h-[360px] sm:h-[400px] lg:h-[430px]",
    sizes: "(max-width: 1024px) 100vw, 33vw",
  },
];

export function LuxuryCategorySection() {
  const reduced = useReducedMotion();

  return (
    <section
      id="categories"
      aria-labelledby="editorial-categories-heading"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFD6C7] pb-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.26em] text-[#A69A89] uppercase">
            Nowear Curations
          </p>
          <h2
            id="editorial-categories-heading"
            className="font-campaign mt-1.5 text-3xl font-normal tracking-tight text-[#111111] sm:text-5xl"
          >
            The Collections by Category
          </h2>
        </div>

        <Link
          href="/shop"
          className="group inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[#111111] uppercase transition-colors hover:text-[#A69A89]"
        >
          <span>View Full Catalogue</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5" />
        </Link>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {EDITORIAL_CATEGORIES.map((cat, idx) => (
          <motion.div
            key={cat.id}
            initial={reduced ? false : { opacity: 0, clipPath: "inset(6% 0% 0% 0%)" }}
            whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
            viewport={{ once: true, amount: 0.14 }}
            transition={{
              duration: 0.85,
              delay: reduced ? 0 : idx * 0.06,
              ease: LUXURY_EASE,
            }}
            className={cat.gridClass}
          >
            <Link
              href={cat.href}
              className={`group relative block w-full overflow-hidden bg-[#D5C4A5]/25 ${cat.heightClass}`}
            >
              <Image
                src={cat.image}
                alt={cat.alt}
                fill
                sizes={cat.sizes}
                className="object-cover object-center transition-transform duration-700 ease-out will-change-transform group-hover:scale-[1.04]"
              />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111]/78 via-[#111111]/15 to-transparent transition-opacity duration-500 group-hover:from-[#111111]/88" />

              <motion.div
                initial={reduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.65,
                  delay: reduced ? 0 : 0.1 + idx * 0.05,
                  ease: LUXURY_EASE,
                }}
                className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-6 sm:p-8"
              >
                <div>
                  <p className="font-mono-tech text-[10px] tracking-[0.22em] text-[#D5C4A5] uppercase">
                    {cat.eyebrow}
                  </p>
                  <h3 className="font-campaign mt-1 text-2xl font-normal tracking-[0.06em] text-[#FFFFFF] sm:text-3xl">
                    {cat.title}
                  </h3>
                </div>

                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F7F4EE]/45 bg-[#111111]/35 text-[#FFFFFF] backdrop-blur-sm transition-all duration-300 group-hover:border-[#FFFFFF] group-hover:bg-[#FFFFFF] group-hover:text-[#111111]"
                >
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </motion.div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Modern Era Wardrobe Trio: Western Wear, Modern Bags & Modern Footwear */}
      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
        {[
          {
            eyebrow: "08 — Contemporary Tailoring",
            title: "WESTERN WEAR",
            href: "/collections/western-wear",
            image: "/images/prod-western-set.webp",
            alt: "Relaxed modern camp-collar linen set and double-pleated wide trousers",
          },
          {
            eyebrow: "09 — Architectural Carry",
            title: "MODERN BAGS",
            href: "/collections/modern-bags",
            image: "/images/prod-modern-bag.webp",
            alt: "Sculpted black pebbled leather weekender tote and structured crossbody bag",
          },
          {
            eyebrow: "10 — Footwear Atelier",
            title: "MODERN SHOES",
            href: "/collections/footwear",
            image: "/images/prod-modern-shoes.webp",
            alt: "Minimalist monochrome calfskin court sneakers and lug-sole Chelsea boots",
          },
        ].map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="group relative block h-[340px] w-full overflow-hidden bg-[#D5C4A5]/25 sm:h-[380px]"
          >
            <Image
              src={item.image}
              alt={item.alt}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111]/82 via-[#111111]/20 to-transparent transition-opacity duration-500 group-hover:from-[#111111]/90" />
            <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-6">
              <div>
                <p className="font-mono-tech text-[10px] tracking-[0.22em] text-[#D5C4A5] uppercase">
                  {item.eyebrow}
                </p>
                <h3 className="font-campaign mt-1 text-2xl font-normal tracking-[0.06em] text-[#FFFFFF]">
                  {item.title}
                </h3>
              </div>
              <span
                aria-hidden="true"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F7F4EE]/45 bg-[#111111]/35 text-[#FFFFFF] backdrop-blur-sm transition-all duration-300 group-hover:border-[#FFFFFF] group-hover:bg-[#FFFFFF] group-hover:text-[#111111]"
              >
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
