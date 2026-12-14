import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { fetchProductsServer } from "@/lib/server-api";
import { CollectionBrowser, CollectionQuickTab } from "@/components/CollectionBrowser";
import {
  MaskRevealImage,
  ParallaxFrame,
  RevealSection,
} from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

interface CampaignSpec {
  slug: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  narrative: string;
  editorialQuote: string;
  heroImage: string;
  diptychLeft: string;
  diptychRight: string;
  filter: Record<string, string>;
  shopHref: string;
  quickTabs?: CollectionQuickTab[];
}

const CAMPAIGNS: Record<string, CampaignSpec> = {
  "monolith-01": {
    slug: "monolith-01",
    eyebrow: "Season 01 Campaign",
    title: "Monolith 01",
    subtitle: "Sculpted proportions in heavyweight fleece and architectural cotton.",
    narrative:
      "Conceived around stark civic limestone, soft shadows, and unhurried daily silhouettes. Monolith 01 brings together our heavyweight hoodies and drop-shoulder jerseys in restrained monochrome and warm earth tones.",
    editorialQuote: "Clean proportion speaks before ornament.",
    heroImage: "/images/new-drop-campaign.png",
    diptychLeft: "/images/cat-ed-hoodies.webp",
    diptychRight: "/images/brand-story-editorial.png",
    filter: { collection: "monolith-01" },
    shopHref: "/shop?collection=monolith-01",
  },
  "deccan-archive": {
    slug: "deccan-archive",
    eyebrow: "Graphic Editorial",
    title: "Deccan Archive",
    subtitle: "Modernist visual studies inspired by Southern Indian stone and light.",
    narrative:
      "Deccan Archive translates architectural geometry, warm ivory typography, and travel ephemera onto combed cotton jersey and heavyweight duck canvas.",
    editorialQuote: "Every line traces a study in stillness and motion.",
    heroImage: "/images/hero-editorial.png",
    diptychLeft: "/images/cat-ed-oversized.webp",
    diptychRight: "/images/cat-tote.png",
    filter: { collection: "deccan-archive" },
    shopHref: "/shop?collection=deccan-archive",
  },
  "object-series": {
    slug: "object-series",
    eyebrow: "Living & Form",
    title: "Object Series",
    subtitle: "Tactile everyday objects spanning stoneware, canvas carry, and archival paper.",
    narrative:
      "Created for calm desks and transit rituals—matte ceramics, unstructured twill caps, matte impact cases, and archival posters designed alongside our apparel capsules.",
    editorialQuote: "Thoughtful objects anchor the spaces between journeys.",
    heroImage: "/images/cat-ed-lifestyle.webp",
    diptychLeft: "/images/cat-mug.png",
    diptychRight: "/images/cat-poster-case.png",
    filter: { collection: "object-series" },
    shopHref: "/shop?collection=object-series",
  },
  men: {
    slug: "men",
    eyebrow: "Nowear Curation 01",
    title: "Menswear",
    subtitle: "Relaxed drop-shoulder jerseys and structured neutral outerwear.",
    narrative:
      "Built for layered contemporary dressing—relaxed chest volume, quiet ivory and charcoal tones, and durable day-to-night tailoring cues.",
    editorialQuote: "Presence without excess.",
    heroImage: "/images/cat-ed-men.webp",
    diptychLeft: "/images/cat-oversized-tee.png",
    diptychRight: "/images/cat-ed-hoodies.webp",
    filter: {},
    shopHref: "/shop",
    quickTabs: [
      { label: "All Pieces" },
      { label: "New Arrivals", sort: "newest" },
      { label: "Western Wear", category: "western-wear" },
      { label: "Modern Outerwear", category: "outerwear" },
      { label: "Oversized T-Shirts", category: "oversized-t-shirts" },
      { label: "Classic T-Shirts", category: "t-shirts" },
      { label: "Hoodies", category: "hoodies" },
      { label: "Sweatshirts", collection: "monolith-01" },
      { label: "Modern Bags", category: "modern-bags" },
      { label: "Modern Footwear", category: "footwear" },
    ],
  },
  women: {
    slug: "women",
    eyebrow: "Nowear Curation 02",
    title: "Womenswear",
    subtitle: "Refined studio tees, modern western sets, bags & sculptural footwear.",
    narrative:
      "Crisp necklines and fluid linen co-ords paired effortlessly with double-breasted tailoring, architectural bags, and tonal footwear.",
    editorialQuote: "Effortless drape in natural daylight.",
    heroImage: "/images/cat-ed-women.webp",
    diptychLeft: "/images/prod-western-set.webp",
    diptychRight: "/images/prod-burgundy-crossbody.webp",
    filter: {},
    shopHref: "/shop",
    quickTabs: [
      { label: "All Pieces" },
      { label: "New Arrivals", sort: "newest" },
      { label: "Western Wear", category: "western-wear" },
      { label: "Modern Outerwear", category: "outerwear" },
      { label: "Classic T-Shirts", category: "t-shirts" },
      { label: "Oversized T-Shirts", category: "oversized-t-shirts" },
      { label: "Hoodies", category: "hoodies" },
      { label: "Sweatshirts", collection: "monolith-01" },
      { label: "Modern Bags", category: "modern-bags" },
      { label: "Modern Footwear", category: "footwear" },
    ],
  },
  "t-shirts": {
    slug: "t-shirts",
    eyebrow: "Nowear Curation",
    title: "Classic T-Shirts",
    subtitle: "Combed 220–240 GSM crewneck silhouettes cut for clean everyday form.",
    narrative:
      "Finished with subtle chest typography and crisp neck ribs designed to pair effortlessly under tailored coats or worn solo.",
    editorialQuote: "Precision neckline and restrained form.",
    heroImage: "/images/cat-tshirt.png",
    diptychLeft: "/images/cat-ed-women.webp",
    diptychRight: "/images/hero-luxury-campaign.png",
    filter: { category: "t-shirts" },
    shopHref: "/shop?category=t-shirts",
  },
  "oversized-t-shirts": {
    slug: "oversized-t-shirts",
    eyebrow: "Nowear Curation 03",
    title: "Oversized T-Shirts",
    subtitle: "Boxy 240 GSM jersey silhouettes with dropped shoulders.",
    narrative:
      "Cut with generous sleeve proportion and high-density ribbed collars, finished with subtle studio typography and minimalist prints.",
    editorialQuote: "Architectural ease around the shoulder line.",
    heroImage: "/images/cat-ed-oversized.webp",
    diptychLeft: "/images/hero-luxury-campaign.png",
    diptychRight: "/images/cat-oversized-tee.png",
    filter: { category: "oversized-t-shirts" },
    shopHref: "/shop?category=oversized-t-shirts",
  },
  hoodies: {
    slug: "hoodies",
    eyebrow: "Nowear Curation 04",
    title: "Hoodies",
    subtitle: "380 GSM heavyweight fleece for structured layering.",
    narrative:
      "Sculptural double-lined hoods, dense brushed interiors, and quiet tonal shades built to anchor cool-weather wardrobes.",
    editorialQuote: "Weight, stillness, and structured volume.",
    heroImage: "/images/cat-ed-hoodies.webp",
    diptychLeft: "/images/new-drop-campaign.png",
    diptychRight: "/images/cat-hoodie.png",
    filter: { category: "hoodies" },
    shopHref: "/shop?category=hoodies",
  },
  sweatshirts: {
    slug: "sweatshirts",
    eyebrow: "Nowear Curation 05",
    title: "Sweatshirts",
    subtitle: "Heavyweight brushed layers from the Monolith capsule.",
    narrative:
      "Clean crew and fleece layers designed for indoor warmth and unhurried travel ensembles across seasons.",
    editorialQuote: "Monochrome layers engineered for transit.",
    heroImage: "/images/cat-ed-sweatshirts.webp",
    diptychLeft: "/images/brand-story-editorial.png",
    diptychRight: "/images/new-drop-campaign.png",
    filter: { collection: "monolith-01" },
    shopHref: "/shop?collection=monolith-01",
  },
  accessories: {
    slug: "accessories",
    eyebrow: "Nowear Curation 06",
    title: "Accessories",
    subtitle: "Heavy canvas totes and low-profile cotton caps.",
    narrative:
      "Functional carryalls and washed headwear designed to accompany daily studio commutes without intrusive branding.",
    editorialQuote: "Quiet utility in heavy unbleached canvas.",
    heroImage: "/images/cat-ed-accessories.webp",
    diptychLeft: "/images/cat-tote.png",
    diptychRight: "/images/cat-cap.png",
    filter: { category: "tote-bags,caps" },
    shopHref: "/shop?category=tote-bags",
    quickTabs: [
      { label: "All Accessories", category: "tote-bags,caps" },
      { label: "Tote Bags", category: "tote-bags" },
      { label: "Caps", category: "caps" },
    ],
  },
  lifestyle: {
    slug: "lifestyle",
    eyebrow: "Nowear Curation 07",
    title: "Lifestyle",
    subtitle: "Archival prints, stoneware mugs, and matte phone cases.",
    narrative:
      "Extending the Nowear visual vocabulary into ceramics, stationery prints, and everyday desk objects.",
    editorialQuote: "Objects conceived for quiet spaces.",
    heroImage: "/images/cat-ed-lifestyle.webp",
    diptychLeft: "/images/cat-poster-case.png",
    diptychRight: "/images/cat-mug.png",
    filter: { collection: "object-series" },
    shopHref: "/shop?collection=object-series",
  },
  outerwear: {
    slug: "outerwear",
    eyebrow: "Modern Era Tailoring",
    title: "Modern Outerwear",
    subtitle: "Architectural blazers, cropped jackets, and 420 GSM sweatshirts.",
    narrative:
      "Structured outer layers designed with sharp shoulder geometry, clean lapels, and heavyweight brushed textures built for crisp day-to-evening dressing.",
    editorialQuote: "Sharp tailoring softened by relaxed volume.",
    heroImage: "/images/prod-western-jacket.webp",
    diptychLeft: "/images/cat-ed-sweatshirts.webp",
    diptychRight: "/images/hero-luxury-campaign.png",
    filter: { category: "outerwear" },
    shopHref: "/shop?category=outerwear",
  },
  "western-wear": {
    slug: "western-wear",
    eyebrow: "Contemporary Wardrobe",
    title: "Western Wear",
    subtitle: "Relaxed linen camp sets, structured utility overshirts & double-pleated wide trousers.",
    narrative:
      "Modern Western silhouettes built on fluid wide-leg pleats, breathable flax linen shirts, and crisp utility twills in sand, ivory, and deep slate.",
    editorialQuote: "Fluid trouser movement meets contemporary utility.",
    heroImage: "/images/prod-western-set.webp",
    diptychLeft: "/images/prod-western-overshirt.webp",
    diptychRight: "/images/prod-pleated-trouser.webp",
    filter: { category: "western-wear" },
    shopHref: "/shop?category=western-wear",
  },
  "modern-bags": {
    slug: "modern-bags",
    eyebrow: "Architectural Carry",
    title: "Modern Bags",
    subtitle: "Geometric weekender totes & structured crossbody saddle bags.",
    narrative:
      "Designed for modern transit—wide-gusset leather-grain weekenders and structured royal burgundy crossbody silhouettes with understated brass hardware.",
    editorialQuote: "Sculpted forms proportioned for daily transit.",
    heroImage: "/images/prod-modern-bag.webp",
    diptychLeft: "/images/prod-burgundy-crossbody.webp",
    diptychRight: "/images/cat-ed-accessories.webp",
    filter: { category: "modern-bags" },
    shopHref: "/shop?category=modern-bags",
  },
  footwear: {
    slug: "footwear",
    eyebrow: "Modern Era Footwear",
    title: "Modern Footwear",
    subtitle: "Minimalist monochrome court sneakers & architectural Chelsea boots.",
    narrative:
      "Grounded footwear engineered to anchor relaxed wide trousers and tailored ensembles—clean matte court silhouettes alongside elevated lug-sole Chelsea boots.",
    editorialQuote: "Minimalist ground architecture.",
    heroImage: "/images/prod-modern-shoes.webp",
    diptychLeft: "/images/prod-modern-boots.webp",
    diptychRight: "/images/prod-pleated-trouser.webp",
    filter: { category: "footwear" },
    shopHref: "/shop?category=footwear",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const campaign = CAMPAIGNS[slug];
  if (!campaign) return { title: "Collection Not Found" };
  return {
    title: `${campaign.title} Campaign`,
    description: campaign.subtitle,
    openGraph: {
      title: `${campaign.title} | ${BRAND_CONFIG.name}`,
      description: campaign.subtitle,
      images: [{ url: campaign.heroImage }],
    },
  };
}

export default async function CampaignPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const campaign = CAMPAIGNS[slug];
  if (!campaign) {
    notFound();
  }

  const products = await fetchProductsServer({ ...campaign.filter, limit: "12" });
  const relatedCampaigns = Object.values(CAMPAIGNS)
    .filter((c) => c.slug !== campaign.slug)
    .slice(0, 3);

  return (
    <div className="bg-[#F7F4EE] text-[#111111]">
      {/* Full-Screen Editorial Campaign Hero */}
      <section className="relative min-h-[76vh] w-full overflow-hidden bg-[#111111] text-[#F7F4EE]">
        <ParallaxFrame offset={26} className="absolute inset-0 h-full w-full">
          <Image
            src={campaign.heroImage}
            alt={`${campaign.title} luxury editorial campaign`}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-80"
          />
        </ParallaxFrame>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-[#111111]/35 to-[#111111]/55" />

        <div className="relative z-10 mx-auto flex min-h-[76vh] max-w-7xl flex-col justify-end px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <RevealSection className="max-w-3xl space-y-4">
            <p className="text-[11px] font-semibold tracking-[0.28em] text-[#D5C4A5] uppercase">
              {campaign.eyebrow}
            </p>
            <h1 className="font-campaign text-5xl leading-[0.95] font-normal tracking-tight text-[#F7F4EE] sm:text-6xl lg:text-7xl">
              {campaign.title}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#F7F4EE]/85 sm:text-lg">
              {campaign.subtitle}
            </p>
            <div className="flex flex-wrap gap-4 pt-3">
              <a
                href="#campaign-pieces"
                className="inline-flex min-h-[46px] items-center gap-2 border border-[#F7F4EE] bg-[#F7F4EE] px-7 py-3 text-[11px] font-semibold tracking-[0.2em] text-[#111111] uppercase transition-colors hover:bg-transparent hover:text-[#F7F4EE]"
              >
                Explore the Pieces
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <Link
                href={campaign.shopHref}
                className="inline-flex min-h-[46px] items-center gap-2 border border-[#D5C4A5]/60 px-7 py-3 text-[11px] font-semibold tracking-[0.2em] text-[#F7F4EE] uppercase transition-colors hover:border-[#F7F4EE]"
              >
                Open Filter Catalogue
              </Link>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* Dior-Inspired Editorial Narrative & Asymmetric Diptych */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <RevealSection className="space-y-6 lg:col-span-5">
            <p className="text-[11px] font-semibold tracking-[0.24em] text-[#A69A89] uppercase">
              Creative Direction
            </p>
            <blockquote className="font-campaign text-3xl leading-[1.12] font-normal italic text-[#111111] sm:text-4xl">
              “{campaign.editorialQuote}”
            </blockquote>
            <p className="text-sm leading-relaxed text-[#242424]/80 sm:text-base">
              {campaign.narrative}
            </p>
          </RevealSection>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:col-span-7">
            <MaskRevealImage>
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#FFFFFF]">
                <Image
                  src={campaign.diptychLeft}
                  alt={`${campaign.title} editorial plate one`}
                  fill
                  sizes="(max-width: 1024px) 50vw, 28vw"
                  className="object-cover"
                />
              </div>
            </MaskRevealImage>
            <MaskRevealImage delay={0.12} className="mt-8 sm:mt-12">
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#FFFFFF]">
                <Image
                  src={campaign.diptychRight}
                  alt={`${campaign.title} editorial plate two`}
                  fill
                  sizes="(max-width: 1024px) 50vw, 28vw"
                  className="object-cover"
                />
              </div>
            </MaskRevealImage>
          </div>
        </div>
      </section>

      {/* Featured Campaign Products */}
      <section id="campaign-pieces" className="border-t border-[#DFD6C7] bg-[#FFFFFF] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealSection className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DFD6C7] pb-6">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.24em] text-[#A69A89] uppercase">
                Campaign Selection
              </p>
              <h2 className="font-editorial mt-1 text-3xl font-normal sm:text-4xl">
                Pieces from {campaign.title}
              </h2>
            </div>
            <Link
              href={campaign.shopHref}
              className="group inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#111111] uppercase hover:text-[#A69A89]"
            >
              <span>Filter All Pieces</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </RevealSection>

          <div className="mt-10">
            <CollectionBrowser
              initialProducts={products}
              defaultCategory={campaign.filter.category || ""}
              defaultCollection={campaign.filter.collection || ""}
              quickTabs={campaign.quickTabs}
              emptyHref={campaign.shopHref}
            />
          </div>
        </div>
      </section>

      {/* Adjacent Campaigns */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-[11px] font-semibold tracking-[0.24em] text-[#A69A89] uppercase">
          Continue Exploring
        </p>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {relatedCampaigns.map((item) => (
            <Link
              key={item.slug}
              href={`/collections/${item.slug}`}
              className="group block border border-[#DFD6C7] bg-[#FFFFFF] p-4 transition-colors hover:border-[#111111]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F7F4EE]">
                <Image
                  src={item.heroImage}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
              <p className="mt-4 text-[10px] font-semibold tracking-[0.2em] text-[#A69A89] uppercase">
                {item.eyebrow}
              </p>
              <div className="mt-1 flex items-center justify-between">
                <h3 className="font-campaign text-2xl font-normal text-[#111111]">{item.title}</h3>
                <ArrowRight className="h-4 w-4 text-[#111111] transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
