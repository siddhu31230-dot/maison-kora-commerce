export interface JournalEntry {
  slug: string;
  number: string;
  category: string;
  date: string;
  title: string;
  excerpt: string;
  coverImage: string;
  collectionSlug: string;
  collectionLabel: string;
  isEditorialSample: boolean;
  paragraphs: string[];
}

export const JOURNAL_ENTRIES: JournalEntry[] = [
  {
    slug: "architecture-as-everyday-proportion",
    number: "01",
    category: "Collection Story",
    date: "Season 01 · Bengaluru",
    title: "Architecture as Everyday Proportion",
    excerpt:
      "How civic stone geometry across Bengaluru and Chandigarh informed the shoulder drop and tonal palette of Monolith 01.",
    coverImage: "/images/hero-luxury-campaign.png",
    collectionSlug: "monolith-01",
    collectionLabel: "Explore Monolith 01",
    isEditorialSample: true,
    paragraphs: [
      "When shaping our opening apparel silhouettes, our design studio stepped away from loud seasonal graphics and looked toward travertine courtyards, deep portico shadows, and calm concrete facades.",
      "Across 240 GSM combed jerseys and 380 GSM fleece hoodies, a dropped shoulder line gives the garment natural structure without stiff interlining or heavy ornamentation.",
      "Neutral palettes—warm ivory, washed bone, deep charcoal black, and muted champagne—let wearer and environment take center stage.",
    ],
  },
  {
    slug: "made-when-confirmed-studio-practice",
    number: "02",
    category: "Studio Notes",
    date: "Production Essay · India",
    title: "Why We Print Only When Ordered",
    excerpt:
      "Replacing speculative bulk inventory with individual batch-of-one garments produced only after verified payment.",
    coverImage: "/images/brand-story-editorial.png",
    collectionSlug: "deccan-archive",
    collectionLabel: "View Deccan Archive",
    isEditorialSample: true,
    paragraphs: [
      "Traditional clothing calendars routinely overproduce runs based on guesswork. Instead, every MAISON KORA piece enters local Indian print-on-demand production only after an order is confirmed and payment is verified.",
      "From crisp typographic emblems on classic cotton tees to matte stoneware ceramics and heavy canvas carryalls, automated SKU routing matches each confirmed customer variant directly to fulfilment.",
      "Customers can follow verified backend milestones—Order Confirmed, Payment Confirmed, Sent to Production, Shipped, and Delivered—directly inside our tracking timeline.",
    ],
  },
  {
    slug: "layering-monochrome-fleece-for-transit",
    number: "03",
    category: "Styling Guide",
    date: "Season 01 · Styling",
    title: "Styling Monochrome Heavyweight Fleece for Travel",
    excerpt:
      "Pairing structured hoodies, wide-cut tees, and heavy duck canvas totes into effortless warm-to-cool layers.",
    coverImage: "/images/new-drop-campaign.png",
    collectionSlug: "hoodies",
    collectionLabel: "Shop Heavyweight Hoodies",
    isEditorialSample: true,
    paragraphs: [
      "Evening transit demands tactile weight balanced with breathability. Layering an oversized 240 GSM cotton tee beneath a double-lined 380 GSM hoodie creates clean collar framing at both neckline and hem.",
      "Unstructured washed cotton twill caps and 12 oz duck canvas totes finish the ensemble without contrasting hardware or distracting logos.",
    ],
  },
  {
    slug: "quiet-objects-for-worktables",
    number: "04",
    category: "Fashion & Form",
    date: "Object Series",
    title: "Objects Conceived for Calm Worktables",
    excerpt:
      "Extending the studio colour language into stoneware mugs, archival prints, and matte impact cases.",
    coverImage: "/images/cat-ed-lifestyle.webp",
    collectionSlug: "object-series",
    collectionLabel: "Explore Object Series",
    isEditorialSample: true,
    paragraphs: [
      "Daily rituals between transit and studio hours are shaped by the objects within arm's reach. Our Object Series extends the house ivory, charcoal, and taupe palette to ceramic drinkware, paper editions, and protective mobile cases.",
      "Designed alongside our apparel graphics, each object balances visual quietness with daily utility.",
    ],
  },
];
