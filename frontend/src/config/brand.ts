export const BRAND_CONFIG = {
  name: "MAISON KORA",
  shortMark: "MK",
  tagline: "Considered Design & Contemporary Streetwear — Made to Order in India.",
  description:
    "An independent Indian fashion house crafting made-to-order heavyweight silhouettes, canvas carryalls, and architectural objects.",
  supportEmail: "care@korastudio.in",
  supportPhone: "+91 80 4120 9840",
  city: "Bengaluru, India",
  currency: "INR",
  currencySymbol: "₹",
  freeShippingThresholdPaise: 149900, // ₹1,499
  standardShippingPaise: 9900, // ₹99
  gstRatePercent: 5,
  social: {
    instagram: "https://instagram.com",
    x: "https://x.com",
  },
  collections: [
    {
      slug: "monolith-01",
      title: "MONOLITH 01",
      subtitle: "240 GSM drop-shoulder tees & heavyweight fleece",
    },
    {
      slug: "deccan-archive",
      title: "DECCAN ARCHIVE",
      subtitle: "Minimalist typographic graphics inspired by modernist Indian architecture",
    },
    {
      slug: "object-series",
      title: "OBJECT SERIES",
      subtitle: "Studio totes, stoneware mugs, archival posters & tactile tech cases",
    },
  ],
} as const;
