export const BRAND_CONFIG = {
  name: "Nowear",
  shortMark: "NW",
  tagline: "Considered Design & Contemporary Streetwear — Made to Order in India.",
  description:
    "An independent Indian fashion house crafting considered contemporary streetwear, modern western tailoring, and made-to-order essentials.",
  supportEmail: "care@nowear.in",
  supportPhone: "+91 80 4120 9840",
  city: "Bengaluru, India",
  currency: "INR",
  currencySymbol: "₹",
  freeShippingThresholdPaise: 149900, // ₹1,499
  standardShippingPaise: 9900, // ₹99
  gstRatePercent: 5,
  social: {
    instagram: "https://instagram.com/nowear.in",
    x: "https://x.com/nowear_in",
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
