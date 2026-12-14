import bcrypt from "bcryptjs";
import {
  CategoryRecord,
  CouponRecord,
  DesignRecord,
  PODMappingRecord,
  ProductRecord,
  ProductVariantRecord,
  ReviewRecord,
  UserRecord,
} from "./types.js";

export interface SeedSnapshot {
  users: UserRecord[];
  categories: CategoryRecord[];
  products: ProductRecord[];
  variants: ProductVariantRecord[];
  designs: DesignRecord[];
  podMappings: PODMappingRecord[];
  coupons: CouponRecord[];
  reviews: ReviewRecord[];
}

export function buildSeedSnapshot(bcryptRounds = 8): SeedSnapshot {
  const now = new Date();
  const adminPasswordHash = bcrypt.hashSync("Admin@Kora2026!", bcryptRounds);
  const customerPasswordHash = bcrypt.hashSync("Customer@Kora2026!", bcryptRounds);

  const users: UserRecord[] = [
    {
      id: "user_admin_1",
      email: "admin@korastudio.in",
      phone: "9880011223",
      name: "Aarav Mehta (Admin)",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "user_cust_1",
      email: "riya@example.in",
      phone: "9845012345",
      name: "Riya Kapoor",
      passwordHash: customerPasswordHash,
      role: "CUSTOMER",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const categories: CategoryRecord[] = [
    {
      id: "cat_oversized_tees",
      name: "Oversized T-shirts",
      slug: "oversized-t-shirts",
      description: "240 GSM French terry & combed cotton boxy drop-shoulder silhouettes.",
      imageUrl: "/images/cat-oversized-tee.png",
      sortOrder: 1,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "cat_tshirts",
      name: "T-shirts",
      slug: "t-shirts",
      description: "210 GSM bio-washed ring-spun everyday crewnecks.",
      imageUrl: "/images/cat-tshirt.png",
      sortOrder: 2,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "cat_hoodies",
      name: "Hoodies",
      slug: "hoodies",
      description: "380 GSM brushed fleece structured hoodies engineered for Indian winters.",
      imageUrl: "/images/cat-hoodie.png",
      sortOrder: 3,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "cat_totes",
      name: "Tote bags",
      slug: "tote-bags",
      description: "12 oz heavy unbleached duck canvas everyday carryalls.",
      imageUrl: "/images/cat-tote.png",
      sortOrder: 4,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "cat_caps",
      name: "Caps",
      slug: "caps",
      description: "Garment-washed 6-panel cotton twill caps with tonal stitch.",
      imageUrl: "/images/cat-cap.png",
      sortOrder: 5,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "cat_mugs",
      name: "Mugs",
      slug: "mugs",
      description: "330 ml stoneware-finish ceramic mugs with kiln-cured archival prints.",
      imageUrl: "/images/cat-mug.png",
      sortOrder: 6,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "cat_posters",
      name: "Posters",
      slug: "posters",
      description: "250 GSM matte museum-grade giclee art prints.",
      imageUrl: "/images/cat-poster-case.png",
      sortOrder: 7,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "cat_phone_cases",
      name: "Phone cases",
      slug: "phone-cases",
      description: "Matte impact-shield poly-carbonate cases with raised bezel protection.",
      imageUrl: "/images/cat-poster-case.png",
      sortOrder: 8,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "cat_outerwear",
      name: "Modern Outerwear",
      slug: "outerwear",
      description: "Structured blazers, heavyweight studio crewnecks, and architectural outer layers.",
      imageUrl: "/images/prod-western-jacket.webp",
      sortOrder: 9,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "cat_western_wear",
      name: "Western Wear",
      slug: "western-wear",
      description: "Contemporary Western tailoring: pleated wide trousers, overshirts, and linen sets.",
      imageUrl: "/images/prod-western-set.webp",
      sortOrder: 10,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "cat_modern_bags",
      name: "Modern Bags",
      slug: "modern-bags",
      description: "Sculpted architectural weekender totes and structured calfskin-grain crossbody bags.",
      imageUrl: "/images/prod-modern-bag.webp",
      sortOrder: 11,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "cat_footwear",
      name: "Modern Footwear",
      slug: "footwear",
      description: "Monochrome court sneakers and lug-sole Chelsea boots engineered for modern silhouettes.",
      imageUrl: "/images/prod-modern-shoes.webp",
      sortOrder: 12,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const products: ProductRecord[] = [
    {
      id: "prod_monolith_oversized",
      categoryId: "cat_oversized_tees",
      name: "Monolith Drop-Shoulder Tee",
      slug: "monolith-drop-shoulder-tee",
      subtitle: "240 GSM Heavyweight Combed Cotton • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Monolith Drop-Shoulder Oversized T-Shirt | KORA STUDIO",
      seoDescription: "240 GSM heavyweight boxy streetwear tee printed on demand in India.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_deccan_oversized",
      categoryId: "cat_oversized_tees",
      name: "Deccan Concrete Oversized Tee",
      slug: "deccan-concrete-oversized-tee",
      subtitle: "240 GSM Back Graphic Edition • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Deccan Concrete Oversized Tee | KORA STUDIO",
      seoDescription: "Architectural back-print oversized t-shirt crafted on demand.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_atelier_crew_tee",
      categoryId: "cat_tshirts",
      name: "Atelier Emblem Crewneck Tee",
      slug: "atelier-emblem-crewneck-tee",
      subtitle: "210 GSM Relaxed Regular Fit • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Atelier Emblem Crewneck T-Shirt | KORA STUDIO",
      seoDescription: "Minimalist 210 GSM crewneck t-shirt made to order in India.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_brutalist_hoodie",
      categoryId: "cat_hoodies",
      name: "Studio 380 Heavyweight Hoodie",
      slug: "studio-380-heavyweight-hoodie",
      subtitle: "380 GSM Double-Lined Hood • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Studio 380 Heavyweight Hoodie | KORA STUDIO",
      seoDescription: "380 GSM structured streetwear hoodie printed on demand in India.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_bauhaus_tote",
      categoryId: "cat_totes",
      name: "Form & Grid Canvas Tote",
      slug: "form-grid-canvas-tote",
      subtitle: "12 oz Heavy Duck Canvas • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Form & Grid Heavy Canvas Tote Bag | KORA STUDIO",
      seoDescription: "Heavyweight 12 oz canvas tote bag with minimalist print.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_washed_cap",
      categoryId: "cat_caps",
      name: "Archive 6-Panel Washed Cap",
      slug: "archive-6-panel-washed-cap",
      subtitle: "Enzyme-Washed Cotton Twill • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Archive 6-Panel Washed Cap | KORA STUDIO",
      seoDescription: "Washed 6-panel streetwear dad cap crafted to order.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_stoneware_mug",
      categoryId: "cat_mugs",
      name: "Drafting Line Ceramic Mug",
      slug: "drafting-line-ceramic-mug",
      subtitle: "330 ml Matte Stoneware Finish • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Drafting Line Ceramic Mug | KORA STUDIO",
      seoDescription: "Minimalist architectural print ceramic mug made to order.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_modernist_poster",
      categoryId: "cat_posters",
      name: "Chandigarh Grid Archival Poster",
      slug: "chandigarh-grid-archival-poster",
      subtitle: "A3 (297 x 420 mm) 250 GSM Matte • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Chandigarh Grid Archival Poster | KORA STUDIO",
      seoDescription: "250 GSM matte architectural art print shipped pan-India.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_terracotta_case",
      categoryId: "cat_phone_cases",
      name: "Terracotta Geometry Phone Case",
      slug: "terracotta-geometry-phone-case",
      subtitle: "Matte Impact-Shield Shell • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Terracotta Geometry Matte Phone Case | KORA STUDIO",
      seoDescription: "Impact-resistant matte streetwear phone case made to order.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_western_blazer",
      categoryId: "cat_outerwear",
      name: "Studio Double-Breasted Blazer",
      slug: "studio-double-breasted-blazer",
      subtitle: "Structured Cropped Western Tailoring • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Studio Double-Breasted Blazer | MAISON KORA",
      seoDescription: "Modern cropped double-breasted blazer with architectural tailoring.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_western_overshirt",
      categoryId: "cat_western_wear",
      name: "Deccan Slate Western Overshirt",
      slug: "deccan-slate-western-overshirt",
      subtitle: "Relaxed Cotton Twill Shacket • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Deccan Slate Western Overshirt | MAISON KORA",
      seoDescription: "Heavyweight cotton twill Western overshirt with concealed snaps.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_western_linen_set",
      categoryId: "cat_western_wear",
      name: "Atelier Relaxed Camp Linen Set",
      slug: "atelier-relaxed-camp-linen-set",
      subtitle: "Camp-Collar Shirt & Pleated Trouser Co-Ord • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Atelier Relaxed Camp Linen Set | MAISON KORA",
      seoDescription: "Modern Western camp-collar linen shirt and pleated wide trouser co-ord.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_pleated_trouser",
      categoryId: "cat_western_wear",
      name: "Double-Pleated Wide-Leg Trouser",
      slug: "double-pleated-wide-leg-trouser",
      subtitle: "Modern Relaxed Tailoring • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Double-Pleated Wide-Leg Trouser | MAISON KORA",
      seoDescription: "Relaxed modern pleated wide-leg trousers in sand and espresso.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_solis_sweatshirt",
      categoryId: "cat_outerwear",
      name: "Solis 420 Architecture Sweatshirt",
      slug: "solis-420-architecture-sweatshirt",
      subtitle: "420 GSM Heavyweight French Terry • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Solis 420 Architecture Sweatshirt | MAISON KORA",
      seoDescription: "420 GSM brushed French terry crewneck sweatshirt.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_architectural_weekender",
      categoryId: "cat_modern_bags",
      name: "Architectural Pebbled Weekender Bag",
      slug: "architectural-pebbled-weekender-bag",
      subtitle: "Structured Geometric Carryall • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Architectural Pebbled Weekender Bag | MAISON KORA",
      seoDescription: "Modern geometric weekender bag in matte obsidian grained finish.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_bordello_crossbody",
      categoryId: "cat_modern_bags",
      name: "Bordello Structured Crossbody Bag",
      slug: "bordello-structured-crossbody-bag",
      subtitle: "Royal Burgundy Architectural Flap • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Bordello Structured Crossbody Bag | MAISON KORA",
      seoDescription: "Royal burgundy structured architectural crossbody bag.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_kora_court_sneaker",
      categoryId: "cat_footwear",
      name: "Kora Sculpted Court Sneaker",
      slug: "kora-sculpted-court-sneaker",
      subtitle: "Minimalist Low-Top Monochrome • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Kora Sculpted Court Sneaker | MAISON KORA",
      seoDescription: "Modern minimalist monochrome court sneakers.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "prod_vanguard_chelsea_boot",
      categoryId: "cat_footwear",
      name: "Vanguard Lug-Sole Chelsea Boot",
      slug: "vanguard-lug-sole-chelsea-boot",
      subtitle: "Architectural Square-Toe Silhouette • Demo Sample",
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
      isActive: true,
      isDemoData: true,
      seoTitle: "Vanguard Lug-Sole Chelsea Boot | MAISON KORA",
      seoDescription: "Architectural lug-sole leather Chelsea boots.",
      createdAt: now,
      updatedAt: now,
    },
  ];

  const variants: ProductVariantRecord[] = [];
  const designs: DesignRecord[] = [];
  const podMappings: PODMappingRecord[] = [];

  const apparelSizes = ["S", "M", "L", "XL", "XXL"];

  const addVariantsForProduct = (
    product: ProductRecord,
    sizes: string[],
    colors: { name: string; hex: string; code: string }[],
    weightGrams: number,
    printType: string
  ) => {
    const designId = `des_${product.id}`;
    designs.push({
      id: designId,
      productId: product.id,
      name: `${product.name} Primary Artwork`,
      artworkUrl: product.images[0] ?? "/images/cat-oversized-tee.png",
      printType,
      placement: "FRONT_AND_BACK",
      widthMm: 300,
      heightMm: 380,
      dpi: 300,
      createdAt: now,
      updatedAt: now,
    });

    for (const color of colors) {
      for (const size of sizes) {
        const cleanSlug = product.slug.replace(/-/g, "").slice(0, 8).toUpperCase();
        const cleanSize = size.replace(/[^A-Z0-9]/gi, "").toUpperCase();
        const sku = `KR-${cleanSlug}-${color.code}-${cleanSize}`;
        const variantId = `var_${sku}`;

        variants.push({
          id: variantId,
          productId: product.id,
          sku,
          size,
          colorName: color.name,
          colorHex: color.hex,
          pricePaise: product.basePricePaise,
          stockStatus: "IN_STOCK",
          isActive: true,
          weightGrams,
          createdAt: now,
          updatedAt: now,
        });

        podMappings.push({
          id: `map_${sku}`,
          variantId,
          designId,
          provider: "qikink",
          externalProductId: `QK-PROD-${cleanSlug}`,
          externalSku: `QK-${cleanSlug}-${color.code}-${cleanSize}`,
          externalPrintTypeId: printType,
          isActive: true,
          metadata: { note: "Demo Qikink SKU mapping placeholder — replace with live Qikink My Products SKU" },
          createdAt: now,
          updatedAt: now,
        });
      }
    }
  };

  addVariantsForProduct(
    products[0],
    apparelSizes,
    [
      { name: "Obsidian Black", hex: "#141414", code: "BLK" },
      { name: "Warm Bone", hex: "#EDE8DF", code: "BNE" },
    ],
    290,
    "DTG"
  );
  addVariantsForProduct(
    products[1],
    apparelSizes,
    [
      { name: "Alabaster", hex: "#F5F2EB", code: "ALB" },
      { name: "Charcoal Slate", hex: "#2D2F31", code: "SLT" },
    ],
    290,
    "DTG"
  );
  addVariantsForProduct(
    products[2],
    apparelSizes,
    [
      { name: "Ivory Cream", hex: "#F3EFE6", code: "IVR" },
      { name: "Terracotta Earth", hex: "#9C4A2B", code: "TER" },
    ],
    220,
    "DTG"
  );
  addVariantsForProduct(
    products[3],
    ["S", "M", "L", "XL"],
    [
      { name: "Olive Charcoal", hex: "#353831", code: "OLV" },
      { name: "Obsidian Black", hex: "#141414", code: "BLK" },
    ],
    560,
    "DTF_EMBROIDERY"
  );
  addVariantsForProduct(
    products[4],
    ["One Size"],
    [{ name: "Natural Canvas", hex: "#E6DEC8", code: "NAT" }],
    240,
    "DTG"
  );
  addVariantsForProduct(
    products[5],
    ["Free Size"],
    [
      { name: "Washed Slate", hex: "#26282A", code: "SLT" },
      { name: "Sandstone", hex: "#C8BBA8", code: "SND" },
    ],
    140,
    "EMBROIDERY"
  );
  addVariantsForProduct(
    products[6],
    ["330 ml"],
    [{ name: "Matte Chalk", hex: "#F2EFE9", code: "CHK" }],
    390,
    "SUBLIMATION"
  );
  addVariantsForProduct(
    products[7],
    ["A3 (297x420mm)", "A2 (420x594mm)"],
    [{ name: "Archival Matte", hex: "#F4F2ED", code: "MAT" }],
    180,
    "GICLEE"
  );
  addVariantsForProduct(
    products[8],
    ["iPhone 15 Pro", "iPhone 16 Pro", "Samsung S24"],
    [
      { name: "Terracotta Matte", hex: "#9C4A2B", code: "TER" },
      { name: "Obsidian Matte", hex: "#181818", code: "BLK" },
    ],
    75,
    "UV_PRINT"
  );

  addVariantsForProduct(
    products[9],
    ["S", "M", "L", "XL"],
    [
      { name: "Charcoal Wool", hex: "#2A2B2E", code: "CHR" },
      { name: "Obsidian Black", hex: "#141414", code: "BLK" },
    ],
    820,
    "CUT_AND_SEW"
  );
  addVariantsForProduct(
    products[10],
    apparelSizes,
    [
      { name: "Slate Charcoal", hex: "#2D3136", code: "SLT" },
      { name: "Warm Sand", hex: "#C8B8A2", code: "SND" },
    ],
    540,
    "CUT_AND_SEW"
  );
  addVariantsForProduct(
    products[11],
    ["S", "M", "L", "XL"],
    [
      { name: "Warm Ivory", hex: "#F5F1E9", code: "IVR" },
      { name: "Travertine Sand", hex: "#D5C4A5", code: "TRV" },
    ],
    510,
    "CUT_AND_SEW"
  );
  addVariantsForProduct(
    products[12],
    apparelSizes,
    [
      { name: "Warm Sand", hex: "#D2C3AD", code: "SND" },
      { name: "Deep Espresso", hex: "#2E2520", code: "ESP" },
    ],
    480,
    "CUT_AND_SEW"
  );
  addVariantsForProduct(
    products[13],
    apparelSizes,
    [
      { name: "Charcoal Ash", hex: "#2B2C2F", code: "ASH" },
      { name: "Warm Bone", hex: "#EAE3D5", code: "BNE" },
    ],
    580,
    "DTF_EMBROIDERY"
  );
  addVariantsForProduct(
    products[14],
    ["One Size"],
    [
      { name: "Obsidian Grain", hex: "#161616", code: "BLK" },
      { name: "Warm Ivory", hex: "#EFEADF", code: "IVR" },
    ],
    890,
    "ATELIER_LEATHER"
  );
  addVariantsForProduct(
    products[15],
    ["One Size"],
    [
      { name: "Royal Burgundy", hex: "#541C27", code: "BRG" },
      { name: "Espresso Grain", hex: "#2D211B", code: "ESP" },
    ],
    520,
    "ATELIER_LEATHER"
  );
  addVariantsForProduct(
    products[16],
    ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
    [
      { name: "Warm Bone", hex: "#EBE5DA", code: "BNE" },
      { name: "Obsidian Matte", hex: "#171717", code: "BLK" },
    ],
    780,
    "FOOTWEAR_ATELIER"
  );
  addVariantsForProduct(
    products[17],
    ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
    [
      { name: "Obsidian Leather", hex: "#141414", code: "BLK" },
      { name: "Deep Espresso", hex: "#33251E", code: "ESP" },
    ],
    960,
    "FOOTWEAR_ATELIER"
  );

  const coupons: CouponRecord[] = [
    {
      id: "coup_kora10",
      code: "KORA10",
      description: "10% off first studio order (Demo Coupon)",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minOrderPaise: 99900,
      maxDiscountPaise: 50000,
      usageLimit: 500,
      usedCount: 0,
      startsAt: null,
      expiresAt: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "coup_flat200",
      code: "STUDIO200",
      description: "Flat ₹200 off orders above ₹2,000 (Demo Coupon)",
      discountType: "FLAT_PAISE",
      discountValue: 20000,
      minOrderPaise: 200000,
      maxDiscountPaise: 20000,
      usageLimit: 200,
      usedCount: 0,
      startsAt: null,
      expiresAt: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  // Explicitly labeled as demo data to strictly honor design rule:
  // "Avoid fake customer reviews... Use realistic sample data and label it as demo content."
  const reviews: ReviewRecord[] = [
    {
      id: "rev_demo_1",
      productId: "prod_monolith_oversized",
      userId: "user_cust_1",
      authorName: "Riya K. (Demo Sample)",
      city: "Bengaluru",
      rating: 5,
      title: "Structured 240 GSM drape holds its shape",
      comment:
        "Sample demo review: Heavyweight collar sits cleanly without sagging and the water-based print feels seamless after washing.",
      isVerified: true,
      isDemoData: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "rev_demo_2",
      productId: "prod_brutalist_hoodie",
      userId: null,
      authorName: "Kabir S. (Demo Sample)",
      city: "Mumbai",
      rating: 5,
      title: "Clean boxy fit with substantial fleece",
      comment:
        "Sample demo review: Double-lined hood and tonal mark feel on par with international D2C labels.",
      isVerified: true,
      isDemoData: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "rev_demo_3",
      productId: "prod_bauhaus_tote",
      userId: null,
      authorName: "Ananya R. (Demo Sample)",
      city: "New Delhi",
      rating: 5,
      title: "Carries a 16-inch laptop effortlessly",
      comment:
        "Sample demo review: Thick unbleached duck canvas with crisp graphic detail and sturdy stitching.",
      isVerified: true,
      isDemoData: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "rev_demo_4",
      productId: "prod_western_blazer",
      userId: null,
      authorName: "Devika M. (Demo Sample)",
      city: "Mumbai",
      rating: 5,
      title: "Razor-clean cropped proportion",
      comment:
        "Sample demo review: Pairs effortlessly over relaxed ivory trousers without feeling stiff.",
      isVerified: true,
      isDemoData: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "rev_demo_5",
      productId: "prod_kora_court_sneaker",
      userId: null,
      authorName: "Siddharth N. (Demo Sample)",
      city: "Bengaluru",
      rating: 5,
      title: "True-to-size UK fit with minimal profile",
      comment:
        "Sample demo review: Clean bone finish complements wide-leg trousers and oversized tees.",
      isVerified: true,
      isDemoData: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  return {
    users,
    categories,
    products,
    variants,
    designs,
    podMappings,
    coupons,
    reviews,
  };
}
