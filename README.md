# KORA STUDIO — India Print-on-Demand (POD) E-Commerce Platform

A full-stack, independent Indian D2C Print-on-Demand e-commerce platform built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Node.js / Express**, **PostgreSQL**, **Prisma ORM**, **BullMQ / Redis**, **Razorpay**, **Cloudinary**, and an extensible **POD Provider Adapter** targeting **Qikink**.

> **Important Note on Sample Data & Mock Fulfilment**
> - Initial storefront items and reviews are seeded as realistic sample data and explicitly labeled as **Demo Content**.
> - No fake sales metrics or fake order tracking timelines are fabricated: analytics and tracking milestones reflect only backend-confirmed order and POD provider events.
> - When `POD_PROVIDER=mock_qikink` (default in local development), orders are processed by `MockQikinkProvider` (`isSimulated: true`) and never claim to have been transmitted to live Qikink factories.

---

## Architecture Overview

```
pod-commerce/
├── docker-compose.yml               # PostgreSQL 16 + Redis 7 containers
├── backend/                         # Express + TypeScript + Prisma + BullMQ API
│   ├── prisma/
│   │   ├── schema.prisma            # 21 relational PostgreSQL tables (paise integers, immutable snapshots)
│   │   └── seed.ts                  # Idempotent catalog, 8 categories, variants, Qikink SKU mappings
│   ├── src/
│   │   ├── config/                  # Zod env validation, secret-redacting logger, Cloudinary signer
│   │   ├── db/                      # PrismaStore (Postgres) + MemoryStore (zero-DB dev/test fallback)
│   │   ├── middleware/              # JWT auth (cookies + Bearer), RBAC, Helmet, Zod validation, rate limits
│   │   ├── providers/pod/           # PODProvider interface, MockQikinkProvider, QikinkProvider
│   │   ├── queue/                   # BullMQ + Redis worker (with graceful in-process dev fallback)
│   │   ├── services/                # Auth, Catalog, Cart, Pricing, Razorpay Payments, Fulfilment, Admin
│   │   └── routes/                  # Modular REST API routers
│   └── tests/                       # Vitest + Supertest integration suite
└── frontend/                        # Next.js 16 + React 19 + TypeScript + Tailwind CSS v4
    └── src/
        ├── config/brand.ts          # Replaceable brand name, tagline, contact & collection config
        ├── components/              # Navbar, Footer, ProductCard, CartDrawer, SizeGuideModal, TrackTimeline
        └── app/                     # Homepage, Shop, Product Detail, Cart, Checkout, Track, Account, Admin
```

---

## Qikink Integration Status & Swappable POD Adapter

- **Interface**: `backend/src/providers/pod/PODProvider.ts` decouples order submission, address validation, SKU mapping validation, status/tracking sync, and webhook signature verification from core commerce logic.
- **Official Docs Inspected**: `https://server.qikink.com/doc/api/` (Swagger UI OpenAPI v3 specification `Qikink v1.0`). That public spec documents Qikink's creator-store platform endpoints (e.g. `GET /api/addresses/postal-code/{pincode}`), while Qikink Merchant Fulfillment Open API credentials (`QIKINK_CLIENT_ID`, `QIKINK_CLIENT_SECRET`) and merchant-specific order-push payload contracts require active Qikink merchant API onboarding.
- **Safety Guardrail**: `QikinkProvider` (`backend/src/providers/pod/QikinkProvider.ts`) does **not** invent unverified fulfilment endpoints or request payloads. Until merchant onboarding credentials and verified fulfilment endpoints are configured, `MockQikinkProvider` (`POD_PROVIDER=mock_qikink`) handles development and testing transparently.

---

## Local Development Setup

### Option A: Zero-Dependency Dev Mode (No Docker/Postgres Required)

1. **Start Backend API** (`http://localhost:4000`):
```bash
cd pod-commerce/backend
cp .env.example .env
npm install
npx prisma generate
npm run dev
```

2. **Start Frontend Storefront** (`http://localhost:3000`):
```bash
cd pod-commerce/frontend
cp .env.example .env.local
npm install
npm run dev
```

### Option B: Full PostgreSQL + Redis Mode (Production Parity)

1. Start PostgreSQL and Redis:
```bash
cd pod-commerce
docker compose up -d
```

2. Update `pod-commerce/backend/.env`:
```env
STORAGE_MODE=prisma
QUEUE_MODE=bullmq
DATABASE_URL=postgresql://kora:kora_dev_password@localhost:5432/kora_pod?schema=public
REDIS_URL=redis://localhost:6379
```

3. Push Prisma schema and seed the database:
```bash
cd pod-commerce/backend
npx prisma db push
npm run prisma:seed
npm run dev
```

---

## Demo Accounts (Development Seed Only)

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@korastudio.in` | `Admin@Kora2026!` |
| **Customer** | `riya@example.in` | `Customer@Kora2026!` |

Demo Coupons: `KORA10` (10% off orders >= ₹999, capped at ₹500), `STUDIO200` (₹200 off orders >= ₹2,000).

---

## Testing & Verification Commands

```bash
# Backend typecheck, build & integration tests
cd pod-commerce/backend
npm run typecheck
npm run build
npm test

# Frontend typecheck, lint & production build
cd pod-commerce/frontend
npm run typecheck
npm run lint
npm run build
```

---

## Security & Production Checklist

Before deploying to production:
1. Set `NODE_ENV=production`, `STORAGE_MODE=prisma`, `QUEUE_MODE=bullmq`, and a strong `DATABASE_URL` + `REDIS_URL`.
2. Generate strong random 64-char secrets for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.
3. Configure live `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` (and `NEXT_PUBLIC_RAZORPAY_KEY_ID` on the frontend). Never expose `RAZORPAY_KEY_SECRET` or `QIKINK_CLIENT_SECRET` to frontend code.
4. Change or delete seeded demo user passwords immediately.
5. Configure `CLOUDINARY_*` credentials for Admin product image uploads and `APP_BASE_URL` for strict CORS allowlisting.
6. Bind verified Qikink Merchant Open API credentials (`QIKINK_CLIENT_ID`, `QIKINK_CLIENT_SECRET`, `QIKINK_WEBHOOK_SECRET`) before switching `POD_PROVIDER=qikink`.
