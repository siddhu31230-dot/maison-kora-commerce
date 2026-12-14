export interface SiteContentConfig {
  announcementText: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroCtaText: string;
  featuredCampaignTitle: string;
  featuredCampaignSubtitle: string;
}

const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  announcementText: "Complimentary Shipping on Selected Orders Above ₹1,499",
  heroHeadline: "THE ART OF MOVING DIFFERENTLY.",
  heroSubheadline: "Discover a new expression of contemporary fashion.",
  heroCtaText: "Explore the Collection",
  featuredCampaignTitle: "Monolith 01 — Sculpted Contemporary Essentials.",
  featuredCampaignSubtitle:
    "Minimalist boxy silhouettes and architectural fleece engineered for modern uniformity.",
};

let currentContent: SiteContentConfig = { ...DEFAULT_SITE_CONTENT };

export function getSiteContent(): SiteContentConfig {
  return { ...currentContent };
}

export function updateSiteContent(patch: Partial<SiteContentConfig>): SiteContentConfig {
  currentContent = { ...currentContent, ...patch };
  return { ...currentContent };
}

export function resetSiteContent() {
  currentContent = { ...DEFAULT_SITE_CONTENT };
}
