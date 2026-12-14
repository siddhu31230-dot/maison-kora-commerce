import { Cart, CartItem, Category, Product, ProductVariant } from "@/types";

export interface StandaloneSiteContent {
  announcementText: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroCtaText: string;
  featuredCampaignTitle: string;
  featuredCampaignSubtitle: string;
}

export const DEFAULT_SITE_CONTENT: StandaloneSiteContent = {
  announcementText: "Complimentary Shipping on Selected Orders Above ₹1,499",
  heroHeadline: "THE ART OF MOVING DIFFERENTLY.",
  heroSubheadline: "Discover a new expression of contemporary fashion.",
  heroCtaText: "Explore the Collection",
  featuredCampaignTitle: "Monolith 01 — Sculpted Contemporary Essentials.",
  featuredCampaignSubtitle:
    "Minimalist boxy silhouettes and architectural fleece engineered for modern uniformity.",
};

export function getReachableBackendUrl(): string | null {
  const configured = process.env.BACKEND_INTERNAL_URL?.trim().replace(/\/+$/, "");
  if (!configured) return null;

  // On Vercel serverless/edge, loopback hosts fail with DNS_HOSTNAME_RESOLVED_PRIVATE.
  if (process.env.VERCEL === "1") {
    try {
      const hostname = new URL(configured).hostname.toLowerCase();
      if (hostname === "127.0.0.1" || hostname === "localhost" || hostname === "::1") {
        return null;
      }
    } catch {
      return null;
    }
  }

  return configured;
}

const CATEGORIES: Category[] = [
  {
    id: "cat_oversized_tees",
    name: "Oversized T-shirts",
    slug: "oversized-t-shirts",
    description: "240 GSM French terry & combed cotton boxy drop-shoulder silhouettes.",
    imageUrl: "/images/cat-oversized-tee.png",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: "cat_tshirts",
    name: "T-shirts",
    slug: "t-shirts",
    description: "Essential 210 GSM bio-washed combed cotton crewnecks.",
    imageUrl: "/images/cat-tshirt.png",
    sortOrder: 2,
    isActive: true,
  },
  {
    id: "cat_hoodies",
    name: "Hoodies",
    slug: "hoodies",
    description: "380 GSM loopback and brushed fleece architectural hoodies.",
    imageUrl: "/images/cat-hoodie.png",
    sortOrder: 3,
    isActive: true,
  },
  {
    id: "cat_totes",
    name: "Tote bags",
    slug: "tote-bags",
    description: "Heavy 12 oz organic cotton canvas studio carryalls.",
    imageUrl: "/images/cat-tote.png",
    sortOrder: 4,
    isActive: true,
  },
  {
    id: "cat_caps",
    name: "Caps",
    slug: "caps",
    description: "Unstructured 6-panel washed cotton twill headwear.",
    imageUrl: "/images/cat-cap.png",
    sortOrder: 5,
    isActive: true,
  },
  {
    id: "cat_mugs",
    name: "Mugs",
    slug: "mugs",
    description: "330 ml minimalist stoneware ceramic studio mugs.",
    imageUrl: "/images/cat-mug.png",
    sortOrder: 6,
    isActive: true,
  },
  {
    id: "cat_posters",
    name: "Posters",
    slug: "posters",
    description: "250 GSM archival matte modernist graphic posters.",
    imageUrl: "/images/cat-poster-case.png",
    sortOrder: 7,
    isActive: true,
  },
  {
    id: "cat_phone_cases",
    name: "Phone cases",
    slug: "phone-cases",
    description: "Shock-absorbing matte polycarbonate signature graphic cases.",
    imageUrl: "/images/cat-poster-case.png",
    sortOrder: 8,
    isActive: true,
  },
  {
    id: "cat_outerwear",
    name: "Modern Outerwear",
    slug: "outerwear",
    description: "Architectural blazers, cropped jackets & structured sweatshirts.",
    imageUrl: "/images/prod-western-jacket.webp",
    sortOrder: 9,
    isActive: true,
  },
  {
    id: "cat_western_wear",
    name: "Western Wear",
    slug: "western-wear",
    description: "Contemporary camp sets, twill overshirts & double-pleated wide trousers.",
    imageUrl: "/images/prod-western-set.webp",
    sortOrder: 10,
    isActive: true,
  },
  {
    id: "cat_modern_bags",
    name: "Modern Bags",
    slug: "modern-bags",
    description: "Architectural weekender bags and structured saddle crossbody bags.",
    imageUrl: "/images/prod-modern-bag.webp",
    sortOrder: 11,
    isActive: true,
  },
  {
    id: "cat_footwear",
    name: "Modern Footwear",
    slug: "footwear",
    description: "Minimalist sculpted court sneakers & architectural Chelsea boots.",
    imageUrl: "/images/prod-modern-shoes.webp",
    sortOrder: 12,
    isActive: true,
  },
];

const categoryMap = new Map(CATEGORIES.map((c) => [c.id, c]));

interface RawProductSeed {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  fabricDetails: string;
  careInstructions: string;
  basePricePaise: number;
  compareAtPaise: number | null;
  images: string[];
  tags: string[];
  collection: string | null;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestseller: boolean;
  sizes: string[];
  colors: Array<{ name: string; hex: string; code: string }>;
  weightGrams: number;
}

const APPAREL_SIZES = ["S", "M", "L", "XL", "XXL"];

const RAW_PRODUCTS: RawProductSeed[] = [
  {
    id: "prod_monolith_oversized",
    categoryId: "cat_oversized_tees",
    name: "Monolith Drop-Shoulder Tee",
    slug: "monolith-drop-shoulder-tee",
    subtitle: "240 GSM Heavyweight Combed Cotton",
    description:
      "Cut with an architectural boxy drape and a thick 1-inch ribbed collar. Printed on demand in India using water-based NeoPigment inks that breathe with the cotton weave.",
    fabricDetails: "100% Super Combed Bio-Washed Cotton, 240 GSM",
    careInstructions: "Machine wash cold inside out. Do not iron directly on print.",
    basePricePaise: 149900,
    compareAtPaise: 189900,
    images: ["/images/cat-oversized-tee.png", "/images/hero-editorial.png"],
    tags: ["heavyweight", "oversized", "streetwear", "unisex"],
    collection: "monolith-01",
    isFeatured: true,
    isNewArrival: true,
    isBestseller: true,
    sizes: APPAREL_SIZES,
    colors: [
      { name: "Obsidian Black", hex: "#141414", code: "BLK" },
      { name: "Warm Bone", hex: "#EDE8DF", code: "BNE" },
    ],
    weightGrams: 290,
  },
  {
    id: "prod_deccan_oversized",
    categoryId: "cat_oversized_tees",
    name: "Deccan Concrete Oversized Tee",
    slug: "deccan-concrete-oversized-tee",
    subtitle: "240 GSM Back Graphic Edition",
    description:
      "Inspired by brutalist civic architecture across Bengaluru and Chandigarh. Features a clean chest wordmark and high-density tonal back print.",
    fabricDetails: "100% Ring-Spun Combed Cotton, 240 GSM",
    careInstructions: "Cold gentle wash, dry in shade.",
    basePricePaise: 159900,
    compareAtPaise: 199900,
    images: ["/images/hero-editorial.png", "/images/cat-oversized-tee.png"],
    tags: ["architecture", "oversized", "graphic"],
    collection: "deccan-archive",
    isFeatured: true,
    isNewArrival: true,
    isBestseller: false,
    sizes: APPAREL_SIZES,
    colors: [
      { name: "Alabaster", hex: "#F5F2EB", code: "ALB" },
      { name: "Charcoal Slate", hex: "#2D2F31", code: "SLT" },
    ],
    weightGrams: 290,
  },
  {
    id: "prod_atelier_crew_tee",
    categoryId: "cat_tshirts",
    name: "Atelier Emblem Crewneck Tee",
    slug: "atelier-emblem-crewneck-tee",
    subtitle: "210 GSM Relaxed Regular Fit",
    description:
      "Our daily uniform tee tailored for structured layering. Features a minimalist terracotta chest emblem and pre-shrunk finish.",
    fabricDetails: "100% Organic Combed Cotton, 210 GSM",
    careInstructions: "Wash with similar colours at 30°C.",
    basePricePaise: 109900,
    compareAtPaise: 139900,
    images: ["/images/cat-tshirt.png", "/images/hero-editorial.png"],
    tags: ["essential", "minimal", "crewneck"],
    collection: "monolith-01",
    isFeatured: true,
    isNewArrival: false,
    isBestseller: true,
    sizes: APPAREL_SIZES,
    colors: [
      { name: "Sage Moss", hex: "#5A6B5C", code: "SGE" },
      { name: "Obsidian Black", hex: "#141414", code: "BLK" },
    ],
    weightGrams: 220,
  },
  {
    id: "prod_brutalist_hoodie",
    categoryId: "cat_hoodies",
    name: "Studio 380 Heavyweight Hoodie",
    slug: "studio-380-heavyweight-hoodie",
    subtitle: "380 GSM Double-Lined Hood",
    description:
      "Boxy silhouette with dropped shoulders, kangaroo pocket, and zero-drawcord clean neckline. Brushed interior fleece with crisp tonal chest mark.",
    fabricDetails: "80% Combed Cotton / 20% Recycled Poly Fleece, 380 GSM",
    careInstructions: "Gentle cold wash. Lay flat to dry.",
    basePricePaise: 279900,
    compareAtPaise: 329900,
    images: ["/images/cat-hoodie.png", "/images/cat-oversized-tee.png"],
    tags: ["hoodie", "fleece", "winter", "heavyweight"],
    collection: "monolith-01",
    isFeatured: true,
    isNewArrival: true,
    isBestseller: true,
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Carbon Ash", hex: "#1F2022", code: "ASH" },
      { name: "Raw Sand", hex: "#D6CBB8", code: "SND" },
    ],
    weightGrams: 680,
  },
  {
    id: "prod_bauhaus_tote",
    categoryId: "cat_totes",
    name: "Form & Grid Canvas Tote",
    slug: "form-grid-canvas-tote",
    subtitle: "12 oz Heavy Duck Canvas",
    description:
      "Built to carry a 16-inch laptop, sketchbook, and daily essentials. Reinforced cross-stitched handles with high-contrast archival print.",
    fabricDetails: "100% Unbleached Natural Cotton Duck Canvas, 340 GSM",
    careInstructions: "Spot clean only with mild soap.",
    basePricePaise: 79900,
    compareAtPaise: 99900,
    images: ["/images/cat-tote.png"],
    tags: ["tote", "canvas", "carry", "accessories"],
    collection: "object-series",
    isFeatured: false,
    isNewArrival: true,
    isBestseller: true,
    sizes: ["One Size"],
    colors: [
      { name: "Natural Ecru", hex: "#EFEAE0", code: "ECR" },
      { name: "Obsidian Black", hex: "#141414", code: "BLK" },
    ],
    weightGrams: 320,
  },
  {
    id: "prod_washed_cap",
    categoryId: "cat_caps",
    name: "Archive 6-Panel Washed Cap",
    slug: "archive-6-panel-washed-cap",
    subtitle: "Enzyme-Washed Cotton Twill",
    description:
      "Unstructured low-profile crown with antique brass strap buckle and crisp high-density geometric embroidery.",
    fabricDetails: "100% Brushed Cotton Twill",
    careInstructions: "Hand wash cold, reshape and air dry.",
    basePricePaise: 89900,
    compareAtPaise: null,
    images: ["/images/cat-cap.png"],
    tags: ["cap", "headwear", "minimal"],
    collection: "object-series",
    isFeatured: false,
    isNewArrival: true,
    isBestseller: false,
    sizes: ["One Size"],
    colors: [
      { name: "Vintage Olive", hex: "#4E5544", code: "OLV" },
      { name: "Washed Graphite", hex: "#393B3D", code: "GRP" },
    ],
    weightGrams: 140,
  },
  {
    id: "prod_stoneware_mug",
    categoryId: "cat_mugs",
    name: "Drafting Line Ceramic Mug",
    slug: "drafting-line-ceramic-mug",
    subtitle: "330 ml Matte Stoneware Finish",
    description:
      "Minimalist studio coffee vessel featuring wrap-around architectural elevation linework. Dishwasher and microwave safe sublimation glaze.",
    fabricDetails: "Grade-A Lead-Free Ceramic, 330 ml",
    careInstructions: "Dishwasher and microwave safe.",
    basePricePaise: 54900,
    compareAtPaise: 69900,
    images: ["/images/cat-mug.png"],
    tags: ["mug", "ceramic", "desk", "object"],
    collection: "object-series",
    isFeatured: false,
    isNewArrival: false,
    isBestseller: true,
    sizes: ["330ml"],
    colors: [{ name: "Matte Chalk", hex: "#F7F5F0", code: "CHK" }],
    weightGrams: 420,
  },
  {
    id: "prod_modernist_poster",
    categoryId: "cat_posters",
    name: "Chandigarh Grid Archival Poster",
    slug: "chandigarh-grid-archival-poster",
    subtitle: "A3 (297 x 420 mm) 250 GSM Matte",
    description:
      "Museum-grade matte giclee poster celebrating Indian modernist proportions. Ships rolled in a crush-proof kraft tube (unframed).",
    fabricDetails: "250 GSM Acid-Free Archival Matte Paper",
    careInstructions: "Keep away from direct dampness.",
    basePricePaise: 69900,
    compareAtPaise: null,
    images: ["/images/cat-poster-case.png"],
    tags: ["poster", "print", "wall-art", "deccan"],
    collection: "deccan-archive",
    isFeatured: false,
    isNewArrival: true,
    isBestseller: false,
    sizes: ["A3"],
    colors: [{ name: "Archival Cream", hex: "#F2EFE9", code: "ARC" }],
    weightGrams: 200,
  },
  {
    id: "prod_terracotta_case",
    categoryId: "cat_phone_cases",
    name: "Terracotta Geometry Phone Case",
    slug: "terracotta-geometry-phone-case",
    subtitle: "Matte Impact-Shield Shell",
    description:
      "Dual-layer scratch-resistant matte polycarbonate shell with raised camera ring and UV-cured architectural print.",
    fabricDetails: "Polycarbonate Outer Shell + Shock-Absorbing TPU Bumper",
    careInstructions: "Wipe with a soft damp microfiber cloth.",
    basePricePaise: 74900,
    compareAtPaise: 94900,
    images: ["/images/cat-poster-case.png"],
    tags: ["phone-case", "tech", "matte", "object"],
    collection: "object-series",
    isFeatured: false,
    isNewArrival: false,
    isBestseller: false,
    sizes: ["iPhone 15", "iPhone 15 Pro", "iPhone 16 Pro"],
    colors: [{ name: "Terracotta", hex: "#B65336", code: "TER" }],
    weightGrams: 95,
  },
  {
    id: "prod_western_blazer",
    categoryId: "cat_outerwear",
    name: "Studio Double-Breasted Blazer",
    slug: "studio-double-breasted-blazer",
    subtitle: "Structured Cropped Western Tailoring",
    description:
      "Modern double-breasted cropped jacket with clean peak lapels, internal welt pockets, and architectural charcoal finish suited for both tailored trousers and relaxed denim.",
    fabricDetails: "Heavyweight Textured Wool-Blend Suiting with Satin Twill Lining",
    careInstructions: "Dry clean only. Steam lightly on reverse.",
    basePricePaise: 649900,
    compareAtPaise: 799900,
    images: ["/images/prod-western-jacket.webp", "/images/hero-luxury-campaign.png"],
    tags: ["outerwear", "blazer", "western-wear", "modern-wear", "tailored"],
    collection: "monolith-01",
    isFeatured: true,
    isNewArrival: true,
    isBestseller: false,
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Charcoal Suiting", hex: "#2C2C2E", code: "CHR" },
      { name: "Obsidian Black", hex: "#141414", code: "BLK" },
    ],
    weightGrams: 720,
  },
  {
    id: "prod_western_overshirt",
    categoryId: "cat_western_wear",
    name: "Deccan Slate Western Overshirt",
    slug: "deccan-slate-western-overshirt",
    subtitle: "Relaxed Cotton Twill Shacket",
    description:
      "Contemporary Western utility overshirt in matte dark slate twill with tonal snap hardware, dual chest flap pockets, and boxy hem.",
    fabricDetails: "100% Compact Heavy Cotton Twill, 310 GSM",
    careInstructions: "Cold gentle wash separately. Line dry in shade.",
    basePricePaise: 329900,
    compareAtPaise: 399900,
    images: ["/images/prod-western-overshirt.webp", "/images/cat-ed-men.webp"],
    tags: ["western-wear", "overshirt", "modern-wear", "menswear"],
    collection: "deccan-archive",
    isFeatured: true,
    isNewArrival: true,
    isBestseller: true,
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Deep Slate", hex: "#2A2E33", code: "SLT" },
      { name: "Warm Sand", hex: "#D8CFC0", code: "SND" },
    ],
    weightGrams: 460,
  },
  {
    id: "prod_western_linen_set",
    categoryId: "cat_western_wear",
    name: "Atelier Relaxed Camp Linen Set",
    slug: "atelier-relaxed-camp-linen-set",
    subtitle: "Camp-Collar Shirt & Pleated Trouser Co-Ord",
    description:
      "Breezy two-piece contemporary Western silhouette pairing a relaxed camp-collar linen-cotton shirt with fluid double-pleated wide trousers.",
    fabricDetails: "55% European Flax Linen / 45% Breathable Combed Cotton",
    careInstructions: "Gentle cold hand wash or dry clean.",
    basePricePaise: 429900,
    compareAtPaise: 499900,
    images: ["/images/prod-western-set.webp", "/images/cat-ed-women.webp"],
    tags: ["western-wear", "modern-wear", "linen", "co-ord", "womenswear"],
    collection: "monolith-01",
    isFeatured: true,
    isNewArrival: true,
    isBestseller: true,
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Warm Ivory", hex: "#EFEBE2", code: "IVR" },
      { name: "Espresso Taupe", hex: "#6F6458", code: "TAU" },
    ],
    weightGrams: 540,
  },
  {
    id: "prod_pleated_trouser",
    categoryId: "cat_western_wear",
    name: "Double-Pleated Wide-Leg Trouser",
    slug: "double-pleated-wide-leg-trouser",
    subtitle: "Modern Relaxed Tailoring",
    description:
      "High-waisted contemporary Western trouser featuring crisp front pleats, extended waistband tab, and full-length fluid drape across footwear.",
    fabricDetails: "65% Tencel-Polyester Suiting / 35% Fine Merino-Feel Viscose",
    careInstructions: "Dry clean or cold delicate cycle, hang to dry.",
    basePricePaise: 349900,
    compareAtPaise: 429900,
    images: ["/images/prod-pleated-trouser.webp", "/images/cat-ed-men.webp"],
    tags: ["trouser", "western-wear", "modern-wear", "tailoring"],
    collection: "monolith-01",
    isFeatured: false,
    isNewArrival: true,
    isBestseller: false,
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Limestone Khaki", hex: "#CFC5B4", code: "KHK" },
      { name: "Obsidian Black", hex: "#141414", code: "BLK" },
    ],
    weightGrams: 480,
  },
  {
    id: "prod_solis_sweatshirt",
    categoryId: "cat_outerwear",
    name: "Solis 420 Architecture Sweatshirt",
    slug: "solis-420-architecture-sweatshirt",
    subtitle: "420 GSM Heavyweight French Terry",
    description:
      "Modern sculpted drop-shoulder crewneck sweatshirt finished with crisp tonal shoulder seams and thick ribbed cuffs for elevated everyday layering.",
    fabricDetails: "100% Super Combed French Terry Cotton, 420 GSM",
    careInstructions: "Machine wash cold inside out. Lay flat to dry.",
    basePricePaise: 259900,
    compareAtPaise: 299900,
    images: ["/images/cat-ed-sweatshirts.webp", "/images/brand-story-editorial.png"],
    tags: ["sweatshirt", "modern-wear", "outerwear", "fleece"],
    collection: "monolith-01",
    isFeatured: false,
    isNewArrival: true,
    isBestseller: false,
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Bone Ecru", hex: "#EBE5DA", code: "ECR" },
      { name: "Carbon Charcoal", hex: "#232325", code: "CHR" },
    ],
    weightGrams: 580,
  },
  {
    id: "prod_architectural_weekender",
    categoryId: "cat_modern_bags",
    name: "Architectural Pebbled Weekender Bag",
    slug: "architectural-pebbled-weekender-bag",
    subtitle: "Structured Geometric Carryall",
    description:
      "Contemporary wide-gusset weekender crafted in grained matte calfskin-textured vegan leather with reinforced rolled top handles, metallic zipper closure, and 16-inch laptop compartment.",
    fabricDetails: "Pebbled Matte Microfiber Leather Exterior, Cotton Herringbone Lining",
    careInstructions: "Wipe gently with a soft dry or slightly damp cloth.",
    basePricePaise: 549900,
    compareAtPaise: 649900,
    images: ["/images/prod-modern-bag.webp", "/images/cat-ed-accessories.webp"],
    tags: ["bag", "modern-bag", "tote", "travel", "accessories"],
    collection: "object-series",
    isFeatured: true,
    isNewArrival: true,
    isBestseller: true,
    sizes: ["One Size"],
    colors: [
      { name: "Obsidian Grain", hex: "#161616", code: "BLK" },
      { name: "Warm Cognac", hex: "#7E5338", code: "COG" },
    ],
    weightGrams: 890,
  },
  {
    id: "prod_bordello_crossbody",
    categoryId: "cat_modern_bags",
    name: "Bordello Structured Crossbody Bag",
    slug: "bordello-structured-crossbody-bag",
    subtitle: "Royal Burgundy Architectural Flap",
    description:
      "Sculpted modern saddle crossbody featuring structured gussets, antique brushed brass clasp, and adjustable leather crossbody strap.",
    fabricDetails: "Grained Calfskin-Finish Microfiber Leather & Brushed Brass Hardware",
    careInstructions: "Store stuffed inside dust pouch away from direct heat.",
    basePricePaise: 489900,
    compareAtPaise: 569900,
    images: ["/images/prod-burgundy-crossbody.webp", "/images/prod-modern-bag.webp"],
    tags: ["bag", "crossbody", "modern-bag", "burgundy", "accessories"],
    collection: "monolith-01",
    isFeatured: true,
    isNewArrival: true,
    isBestseller: false,
    sizes: ["One Size"],
    colors: [
      { name: "Royal Burgundy", hex: "#541C27", code: "BUR" },
      { name: "Obsidian Black", hex: "#141414", code: "BLK" },
    ],
    weightGrams: 520,
  },
  {
    id: "prod_nowear_court_sneaker",
    categoryId: "cat_footwear",
    name: "Nowear Sculpted Court Sneaker",
    slug: "nowear-sculpted-court-sneaker",
    subtitle: "Minimalist Low-Top Monochrome",
    description:
      "Modern architectural low-top court sneaker featuring supple tonal panels, concealed lace channel, and dual-density cushioned cupsole.",
    fabricDetails: "Full-Grain Matte Leather-Finish Upper & Vulc Rubber Cupsole",
    careInstructions: "Wipe with clean damp cloth; use shoe trees between wears.",
    basePricePaise: 599900,
    compareAtPaise: 699900,
    images: ["/images/prod-modern-shoes.webp", "/images/prod-modern-boots.webp"],
    tags: ["shoes", "footwear", "sneaker", "modern-era"],
    collection: "monolith-01",
    isFeatured: true,
    isNewArrival: true,
    isBestseller: true,
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
    colors: [
      { name: "Bone Ivory", hex: "#EAE4D9", code: "BNE" },
      { name: "Obsidian Black", hex: "#141414", code: "BLK" },
    ],
    weightGrams: 780,
  },
  {
    id: "prod_vanguard_chelsea_boot",
    categoryId: "cat_footwear",
    name: "Vanguard Lug-Sole Chelsea Boot",
    slug: "vanguard-lug-sole-chelsea-boot",
    subtitle: "Architectural Square-Toe Silhouette",
    description:
      "Streamlined pull-on Chelsea boot combining a clean squared vamp, recessed elastic gussets, and lightweight elevated commando lug sole.",
    fabricDetails: "Smooth Burnished Leather-Finish Upper & High-Traction EVA Lug Sole",
    careInstructions: "Brush off dry dust after wear; apply neutral balm as needed.",
    basePricePaise: 749900,
    compareAtPaise: 849900,
    images: ["/images/prod-modern-boots.webp", "/images/prod-modern-shoes.webp"],
    tags: ["shoes", "boots", "footwear", "chelsea", "modern-era"],
    collection: "deccan-archive",
    isFeatured: true,
    isNewArrival: true,
    isBestseller: false,
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
    colors: [
      { name: "Obsidian Leather", hex: "#141414", code: "BLK" },
      { name: "Deep Espresso", hex: "#33251E", code: "ESP" },
    ],
    weightGrams: 960,
  },
];

const PRODUCTS: Product[] = RAW_PRODUCTS.map((seed) => {
  const category = categoryMap.get(seed.categoryId)!;
  const variants: ProductVariant[] = [];

  for (const color of seed.colors) {
    for (const size of seed.sizes) {
      const cleanSlug = seed.slug.replace(/-/g, "").slice(0, 8).toUpperCase();
      const cleanSize = size.replace(/[^A-Z0-9]/gi, "").toUpperCase();
      const sku = `NW-${cleanSlug}-${color.code}-${cleanSize}`;
      variants.push({
        id: `var_${sku}`,
        productId: seed.id,
        sku,
        size,
        colorName: color.name,
        colorHex: color.hex,
        pricePaise: seed.basePricePaise,
        stockStatus: "IN_STOCK",
        isActive: true,
        weightGrams: seed.weightGrams,
      });
    }
  }

  return {
    id: seed.id,
    categoryId: seed.categoryId,
    name: seed.name,
    slug: seed.slug,
    subtitle: seed.subtitle,
    description: seed.description,
    fabricDetails: seed.fabricDetails,
    careInstructions: seed.careInstructions,
    basePricePaise: seed.basePricePaise,
    compareAtPaise: seed.compareAtPaise,
    images: seed.images,
    tags: seed.tags,
    collection: seed.collection,
    isFeatured: seed.isFeatured,
    isNewArrival: seed.isNewArrival,
    isBestseller: seed.isBestseller,
    isActive: true,
    isDemoData: false,
    seoTitle: `${seed.name} | Nowear`,
    seoDescription: seed.subtitle,
    category,
    variants,
    reviews: [],
  };
});

export function listStandaloneCategories(): Category[] {
  return [...CATEGORIES];
}

export function queryStandaloneProducts(params?: {
  search?: string;
  category?: string;
  collection?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  featured?: boolean;
  newArrival?: boolean;
  bestseller?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "bestseller";
  page?: number;
  limit?: number;
}) {
  const q = params ?? {};
  const minPricePaise = q.minPrice !== undefined ? q.minPrice * 100 : undefined;
  const maxPricePaise = q.maxPrice !== undefined ? q.maxPrice * 100 : undefined;
  const categorySlugs = q.category
    ? q.category
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const filtered = PRODUCTS.filter((p) => {
    if (categorySlugs.length > 0 && !categorySlugs.includes(p.category.slug)) return false;
    if (q.collection && p.collection !== q.collection) return false;
    if (q.featured && !p.isFeatured) return false;
    if (q.newArrival && !p.isNewArrival) return false;
    if (q.bestseller && !p.isBestseller) return false;

    if (q.search?.trim()) {
      const term = q.search.toLowerCase().trim();
      const hay = `${p.name} ${p.subtitle ?? ""} ${p.description} ${p.category.name} ${p.tags.join(" ")}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }

    if (minPricePaise !== undefined && p.basePricePaise < minPricePaise) return false;
    if (maxPricePaise !== undefined && p.basePricePaise > maxPricePaise) return false;

    if (q.size) {
      const matchSize = p.variants.some(
        (v) => v.isActive && v.size.toLowerCase() === q.size!.toLowerCase()
      );
      if (!matchSize) return false;
    }

    if (q.color) {
      const matchColor = p.variants.some(
        (v) => v.isActive && v.colorName.toLowerCase().includes(q.color!.toLowerCase())
      );
      if (!matchColor) return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (q.sort) {
      case "price_asc":
        return a.basePricePaise - b.basePricePaise;
      case "price_desc":
        return b.basePricePaise - a.basePricePaise;
      case "bestseller":
        return Number(b.isBestseller) - Number(a.isBestseller);
      case "newest":
      default:
        return Number(b.isNewArrival) - Number(a.isNewArrival);
    }
  });

  const page = Math.max(1, q.page ?? 1);
  const limit = Math.min(48, Math.max(1, q.limit ?? 12));
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const items = sorted.slice(start, start + limit);

  const sizes = Array.from(
    new Set(PRODUCTS.flatMap((p) => p.variants.filter((v) => v.isActive).map((v) => v.size)))
  );
  const colors = Array.from(
    new Map(
      PRODUCTS.flatMap((p) => p.variants.filter((v) => v.isActive)).map((v) => [
        v.colorName,
        { name: v.colorName, hex: v.colorHex },
      ])
    ).values()
  );

  return {
    items,
    pagination: { page, limit, total, totalPages },
    facets: { sizes, colors },
  };
}

export function findStandaloneProductWithRelated(slug: string): {
  product: Product;
  related: Product[];
} | null {
  const normalized = slug === "kora-sculpted-court-sneaker" ? "nowear-sculpted-court-sneaker" : slug;
  const product = PRODUCTS.find((p) => p.slug === slug || p.slug === normalized);
  if (!product) return null;

  const related = PRODUCTS.filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const aScore = (a.categoryId === product.categoryId ? 2 : 0) + (a.collection === product.collection ? 1 : 0);
      const bScore = (b.categoryId === product.categoryId ? 2 : 0) + (b.collection === product.collection ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, 4);

  return { product, related };
}

export interface StandaloneCartState {
  sessionId: string;
  couponCode: string | null;
  items: Array<{ variantId: string; quantity: number }>;
}

const STANDALONE_COUPONS: Record<
  string,
  { type: "PERCENTAGE" | "FLAT_PAISE"; value: number; minOrderPaise: number; maxDiscountPaise: number }
> = {
  NOWEAR10: { type: "PERCENTAGE", value: 10, minOrderPaise: 99900, maxDiscountPaise: 50000 },
  KORA10: { type: "PERCENTAGE", value: 10, minOrderPaise: 99900, maxDiscountPaise: 50000 },
  STUDIO200: { type: "FLAT_PAISE", value: 20000, minOrderPaise: 200000, maxDiscountPaise: 20000 },
};

function findStandaloneVariant(variantId: string): { product: Product; variant: ProductVariant } | null {
  for (const product of PRODUCTS) {
    const variant = product.variants.find((v) => v.id === variantId && v.isActive);
    if (variant) return { product, variant };
  }
  return null;
}

export function parseStandaloneCartCookie(raw: string | undefined, sessionId: string): StandaloneCartState {
  if (!raw) return { sessionId, couponCode: null, items: [] };
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<StandaloneCartState>;
    return {
      sessionId: parsed.sessionId || sessionId,
      couponCode: parsed.couponCode ?? null,
      items: Array.isArray(parsed.items)
        ? parsed.items.filter(
            (i) => typeof i?.variantId === "string" && typeof i?.quantity === "number" && i.quantity > 0
          )
        : [],
    };
  } catch {
    return { sessionId, couponCode: null, items: [] };
  }
}

export function buildStandaloneCartResponse(state: StandaloneCartState): Cart {
  const items: CartItem[] = [];
  for (const entry of state.items) {
    const found = findStandaloneVariant(entry.variantId);
    if (!found) continue;
    const qty = Math.min(20, Math.max(1, entry.quantity));
    items.push({
      id: `ci_${found.variant.id}`,
      variantId: found.variant.id,
      quantity: qty,
      unitPricePaise: found.variant.pricePaise,
      lineTotalPaise: found.variant.pricePaise * qty,
      sku: found.variant.sku,
      size: found.variant.size,
      colorName: found.variant.colorName,
      colorHex: found.variant.colorHex,
      product: {
        id: found.product.id,
        name: found.product.name,
        slug: found.product.slug,
        image: found.product.images[0] ?? null,
      },
    });
  }

  const subtotalPaise = items.reduce((sum, i) => sum + i.lineTotalPaise, 0);
  let discountPaise = 0;
  let validCouponCode = state.couponCode;

  if (validCouponCode) {
    const c = STANDALONE_COUPONS[validCouponCode.toUpperCase()];
    if (!c || subtotalPaise < c.minOrderPaise) {
      validCouponCode = null;
    } else {
      discountPaise =
        c.type === "PERCENTAGE"
          ? Math.min(c.maxDiscountPaise, Math.round((subtotalPaise * c.value) / 100))
          : Math.min(c.maxDiscountPaise, c.value);
      discountPaise = Math.min(discountPaise, subtotalPaise);
    }
  }

  const netSubtotal = Math.max(0, subtotalPaise - discountPaise);
  const freeShippingThresholdPaise = 149900;
  const shippingPaise = netSubtotal <= 0 ? 0 : netSubtotal >= freeShippingThresholdPaise ? 0 : 9900;
  const totalPaise = netSubtotal + shippingPaise;
  const taxPaise = Math.round((netSubtotal * 5) / 105);

  return {
    id: `cart_${state.sessionId}`,
    sessionId: state.sessionId,
    couponCode: validCouponCode,
    items,
    summary: {
      subtotalPaise,
      shippingPaise,
      discountPaise,
      taxPaise,
      totalPaise,
      freeShippingThresholdPaise,
      amountToFreeShippingPaise: Math.max(0, freeShippingThresholdPaise - netSubtotal),
      itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
    },
  };
}

export function validateStandaloneCoupon(
  code: string,
  subtotalPaise: number
): { ok: true; normalizedCode: string } | { ok: false; code: string; message: string } {
  const normalized = code.trim().toUpperCase();
  const c = STANDALONE_COUPONS[normalized];
  if (!c) {
    return { ok: false, code: "INVALID_COUPON", message: "Invalid coupon code" };
  }
  if (subtotalPaise < c.minOrderPaise) {
    return {
      ok: false,
      code: "COUPON_INELIGIBLE",
      message: `Minimum order of ₹${Math.ceil(c.minOrderPaise / 100)} required`,
    };
  }
  return { ok: true, normalizedCode: normalized };
}

export function hasStandaloneVariant(variantId: string): boolean {
  return Boolean(findStandaloneVariant(variantId));
}
