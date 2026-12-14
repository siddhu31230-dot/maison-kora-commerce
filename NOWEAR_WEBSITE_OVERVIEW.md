# NOWEAR — Luxury Contemporary Streetwear & POD E-Commerce Platform

**Tagline:** `Nowear: wear the now`  
**Repository:** https://github.com/siddhu31230-dot/maison-kora-commerce  
**Local Storefront:** `http://localhost:3005`  
**Local Backend API:** `http://localhost:4000`

---

## 1. Brand & Design System

- **Brand Name:** Nowear (`NW` Monogram Crest + `NOWEAR` Wordmark)
- **Visual Direction:** Quiet luxury × minimalist editorial fashion × contemporary streetwear & Western tailoring.
- **Colour Palette:**
  - Deep Black: `#111111`
  - Royal Burgundy: `#541C27`
  - Warm Ivory: `#F7F4EE`
  - Champagne Gold: `#D5C4A5`
  - Muted Taupe: `#A69A89`
  - Charcoal: `#242424`
  - Pure White: `#FFFFFF`
- **Typography:**
  - `Cormorant Garamond` — Editorial headlines
  - `Playfair Display` — Campaign titles (`.font-campaign`)
  - `Inter` — Interface, navigation, and body text
  - `JetBrains Mono` — Technical labels, SKUs, and order references

---

## 2. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js `16.5.1` (App Router, Turbopack), React `19.3.1`, TypeScript `5`, Tailwind CSS `4`, Framer Motion, Lucide Icons |
| **Backend** | Node.js, Express, TypeScript (`tsx` dev + `tsc` build), Zod validation, Helmet, Rate Limiting |
| **Database & ORM** | PostgreSQL with Prisma ORM (`schema.prisma`), plus an in-memory store (`STORAGE_MODE=memory`) for zero-setup dev/tests |
| **Fulfilment & Payments** | Razorpay + HMAC Dev Verification, Qikink Adapter Interface (`PODProvider` / `QikinkProvider` / `MockQikinkProvider`), Cloudinary signed uploads, Redis/BullMQ or in-memory fulfilment queue |

---

## 3. Storefront Pages & User Flows

- **`/` (Homepage):**
  1. Slim announcement strip (editable via Admin Website Content)
  2. Transparent sticky navigation (`Home`, `Men`, `Women`, `Collections`, `Lookbook`, `Our Story`, `Journal`, Search with live autocomplete & recent searches, Account, Wishlist, Bag drawer)
  3. **Cinematic Royal Train Hero:** Golden-hour Rajasthan horizon with chhatri fortresses, Thar dunes, multi-arch sandstone viaduct, royal burgundy & gold coaches carrying metallic gold **`NOWEAR`** lettering, headline **`THE ART OF MOVING DIFFERENTLY.`**, and **`Nowear: wear the now`**
  4. **New Arrivals** product grid
  5. **Collections by Category (7 Core Curations):** `MEN`, `WOMEN`, `OVERSIZED T-SHIRTS`, `HOODIES`, `SWEATSHIRTS`, `ACCESSORIES`, `LIFESTYLE`
  6. **Modern Era Wardrobe Trio:** `WESTERN WEAR`, `MODERN BAGS`, `MODERN SHOES`
  7. **Featured Campaign (`Monolith 01`)**, **Brand Story**, **Digital Lookbook Preview**, **Best Sellers**, **Newsletter**, and **Dark `#111111` Footer**
- **`/shop`:** Full 18-product paginated catalog with Search, Category filter, Size filter (Apparel `S–XXL`, `One Size`, Footwear `UK 7–UK 11`), Colour swatches, Price tiers, Sorting, and `QuickViewModal`.
- **`/collections/[slug]`:** Dedicated magazine-style campaign pages for `monolith-01`, `deccan-archive`, `object-series`, `men`, `women`, `t-shirts`, `oversized-t-shirts`, `hoodies`, `sweatshirts`, `outerwear`, `western-wear`, `modern-bags`, `footwear`, `accessories`, and `lifestyle` — each with live `CollectionBrowser` search/filters/sorting.
- **`/product/[slug]`:** Multi-angle swipeable/zoomable gallery, Size & Colour selection, **Size Guide Modal** (including Oversized Tees & UK/EU/cm Footwear chart), Quantity controls, Add to Bag, Buy Now, Product JSON-LD structured data, Complete the Look, Related Pieces, Recently Viewed, and authenticated Customer Reviews (`Demo Sample` / `Verified Client` badged).
- **`/lookbook`:** 3-chapter shoppable Digital Lookbook.
- **`/world` & `/journal` + `/journal/[slug]`:** Brand story, design inspiration, philosophy, and 4 multi-paragraph editorial dispatches linking to matching collections.
- **`/account`:** Sign In, Create Account, **Demo Autofill** (`riya@example.in`, `admin@korastudio.in`), **Guest Mode** (Bag & Shopping, Wishlist, Recently Viewed, Track Guest Order), Orders, Saved Addresses, and Return/Replacement Requests.
- **`/checkout` & `/track`:** Inline form validation, Idempotent `/api/checkout`, Razorpay / HMAC Dev Payment Verification, automatic POD queue dispatch, and live milestone timeline (`Order confirmed` → `Payment confirmed` → `Sent to production` → `Production accepted` → `Shipped` → `In transit` → `Delivered`).
- **`/admin` (RBAC-Protected):** Overview & Revenue, Products & Qikink SKU Mappings, Categories, Orders & Fulfilment (with Retry, Sync Tracking, Refunds, Return Approvals), Coupons, Customers, Newsletter Subscribers, and Website Content Management.

---

## 4. Product Catalogue Summary (12 Categories · 18 Products)

1. **Oversized T-shirts:** `Monolith Drop-Shoulder Tee` (₹1,499), `Deccan Concrete Oversized Tee` (₹1,599)
2. **T-shirts:** `Atelier Emblem Crewneck Tee` (₹1,099)
3. **Hoodies:** `Studio 380 Heavyweight Hoodie` (₹2,799)
4. **Tote bags:** `Form & Grid Canvas Tote` (₹799)
5. **Caps:** `Archive 6-Panel Washed Cap` (₹899)
6. **Mugs:** `Drafting Line Ceramic Mug` (₹549)
7. **Posters:** `Chandigarh Grid Archival Poster` (₹699)
8. **Phone cases:** `Terracotta Geometry Phone Case` (₹749)
9. **Modern Outerwear:** `Studio Double-Breasted Blazer` (₹6,499), `Solis 420 Architecture Sweatshirt` (₹2,599)
10. **Western Wear:** `Deccan Slate Western Overshirt` (₹3,299), `Atelier Relaxed Camp Linen Set` (₹4,299), `Double-Pleated Wide-Leg Trouser` (₹3,499)
11. **Modern Bags:** `Architectural Pebbled Weekender Bag` (₹5,499), `Bordello Structured Crossbody Bag` (₹4,899)
12. **Modern Footwear:** `Kora Sculpted Court Sneaker` (₹5,999, `UK 7–11`), `Vanguard Lug-Sole Chelsea Boot` (₹7,499, `UK 7–11`)

---

## 5. Verification & Production Notes

- **Backend (`cd backend && npm run typecheck && npm run build && npm test`):** `7/7` integration tests pass (health/POD state, auth & RBAC, 12-category filtering + UK footwear sizing, idempotent checkout & HMAC verification, failure handling & Qikink guard, Razorpay webhook signature check, admin coupons/categories/content/newsletter/reviews).
- **Frontend (`cd frontend && npm run typecheck && npm run lint && npm run build`):** `19/19` routes compiled cleanly with zero TypeScript or ESLint errors.
- **POD Fulfilment Note:** Development runs with `MockQikinkProvider` (`isSimulated: true`) until verified live Qikink merchant credentials (`QIKINK_CLIENT_ID`, `QIKINK_CLIENT_SECRET`, merchant fulfilment endpoints) are supplied (`POD_PROVIDER=qikink`).
