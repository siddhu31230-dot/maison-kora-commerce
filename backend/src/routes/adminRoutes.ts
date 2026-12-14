import { Router } from "express";
import { z } from "zod";
import { createCloudinaryUploadSignature } from "../config/cloudinary.js";
import { db } from "../db/store.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import {
  adminCreateProduct,
  adminListCustomers,
  adminMapVariantToQikink,
  adminProcessRefund,
  adminRetryFulfilment,
  adminSyncOrderTracking,
  adminUpdateProduct,
  getAdminDashboardAnalytics,
} from "../services/adminService.js";
import { buildVerifiedTrackingTimeline } from "../services/orderService.js";
import { getSiteContent, updateSiteContent } from "../services/siteContent.js";

const router = Router();

router.use(requireAuth, requireRole("ADMIN"));

router.get("/analytics", async (_req, res, next) => {
  try {
    const data = await getAdminDashboardAnalytics();
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get("/products", async (_req, res, next) => {
  try {
    const [products, categories] = await Promise.all([
      db.listProducts(true),
      db.listCategories(true),
    ]);
    res.json({ products, categories });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/products",
  validateBody(
    z.object({
      categoryId: z.string().min(1),
      name: z.string().min(2).max(120),
      slug: z.string().min(2).max(120),
      subtitle: z.string().max(160).optional(),
      description: z.string().min(10).max(4000),
      fabricDetails: z.string().max(300).optional(),
      careInstructions: z.string().max(300).optional(),
      basePricePaise: z.number().int().positive(),
      compareAtPaise: z.number().int().positive().nullable().optional(),
      images: z.array(z.string().min(1)).min(1),
      tags: z.array(z.string()).optional(),
      collection: z.string().nullable().optional(),
      isFeatured: z.boolean().optional(),
      isNewArrival: z.boolean().optional(),
      isBestseller: z.boolean().optional(),
      variants: z
        .array(
          z.object({
            sku: z.string().min(2).max(60),
            size: z.string().min(1).max(30),
            colorName: z.string().min(1).max(40),
            colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
            pricePaise: z.number().int().positive(),
            externalQikinkSku: z.string().max(80).optional(),
          })
        )
        .min(1),
    })
  ),
  async (req, res, next) => {
    try {
      const product = await adminCreateProduct(req.body);
      res.status(201).json({ product });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  "/products/:id",
  validateBody(
    z.object({
      name: z.string().min(2).max(120).optional(),
      basePricePaise: z.number().int().positive().optional(),
      isActive: z.boolean().optional(),
      isFeatured: z.boolean().optional(),
      isNewArrival: z.boolean().optional(),
      isBestseller: z.boolean().optional(),
      description: z.string().min(10).max(4000).optional(),
      images: z.array(z.string().min(1)).optional(),
    })
  ),
  async (req, res, next) => {
    try {
      const product = await adminUpdateProduct(String(req.params.id), req.body);
      res.json({ product });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/pod-mappings",
  validateBody(
    z.object({
      variantId: z.string().min(1),
      externalSku: z.string().min(2).max(80),
      externalProductId: z.string().max(80).optional(),
      externalPrintTypeId: z.string().max(40).optional(),
      provider: z.string().default("qikink"),
    })
  ),
  async (req, res, next) => {
    try {
      const mapping = await adminMapVariantToQikink(req.body);
      res.json({ mapping });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/orders", async (_req, res, next) => {
  try {
    const orders = await db.listOrders();
    res.json({
      orders: orders.map((order) => ({
        ...order,
        tracking: buildVerifiedTrackingTimeline(order),
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post("/orders/:id/retry-fulfilment", async (req, res, next) => {
  try {
    const out = await adminRetryFulfilment(String(req.params.id));
    res.json(out);
  } catch (err) {
    next(err);
  }
});

router.post("/orders/:id/sync-tracking", async (req, res, next) => {
  try {
    const order = await adminSyncOrderTracking(String(req.params.id));
    res.json({ order, tracking: order ? buildVerifiedTrackingTimeline(order) : null });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/orders/:id/refund",
  validateBody(
    z.object({
      amountPaise: z.number().int().positive().optional(),
      reason: z.string().min(3).max(200),
    })
  ),
  async (req, res, next) => {
    try {
      const refund = await adminProcessRefund({
        orderId: String(req.params.id),
        amountPaise: req.body.amountPaise,
        reason: req.body.reason,
      });
      res.status(201).json({ refund });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/returns", async (_req, res, next) => {
  try {
    const returns = await db.listReturns();
    res.json({ returns });
  } catch (err) {
    next(err);
  }
});

router.patch(
  "/returns/:id",
  validateBody(
    z.object({
      status: z.enum(["APPROVED", "REJECTED", "COMPLETED"]),
      adminNotes: z.string().max(400).optional(),
    })
  ),
  async (req, res, next) => {
    try {
      const updated = await db.updateReturnRequest(String(req.params.id), req.body);
      if (!updated) throw new AppError(404, "RETURN_NOT_FOUND", "Return request not found");
      res.json({ returnRequest: updated });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/customers", async (_req, res, next) => {
  try {
    const customers = await adminListCustomers();
    res.json({ customers });
  } catch (err) {
    next(err);
  }
});

router.post("/uploads/sign", (_req, res) => {
  const signed = createCloudinaryUploadSignature("kora-studio/products");
  if (!signed) {
    res.json({
      configured: false,
      message: "Cloudinary env vars not set; enter a hosted image URL or local /images/* asset path.",
    });
    return;
  }
  res.json({ configured: true, ...signed });
});

router.get("/categories", async (_req, res, next) => {
  try {
    const categories = await db.listCategories(true);
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/categories",
  validateBody(
    z.object({
      name: z.string().min(2).max(80),
      slug: z.string().min(2).max(80),
      description: z.string().max(300).optional(),
      imageUrl: z.string().max(300).optional(),
      sortOrder: z.number().int().default(10),
    })
  ),
  async (req, res, next) => {
    try {
      const category = await db.createCategory({
        name: req.body.name.trim(),
        slug: req.body.slug.trim().toLowerCase(),
        description: req.body.description?.trim() || null,
        imageUrl: req.body.imageUrl?.trim() || null,
        sortOrder: req.body.sortOrder,
        isActive: true,
      });
      res.status(201).json({ category });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  "/categories/:id",
  validateBody(
    z.object({
      name: z.string().min(2).max(80).optional(),
      isActive: z.boolean().optional(),
      sortOrder: z.number().int().optional(),
    })
  ),
  async (req, res, next) => {
    try {
      const category = await db.updateCategory(String(req.params.id), req.body);
      if (!category) throw new AppError(404, "CATEGORY_NOT_FOUND", "Category not found");
      res.json({ category });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/coupons", async (_req, res, next) => {
  try {
    const coupons = await db.listCoupons();
    res.json({ coupons });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/coupons",
  validateBody(
    z.object({
      code: z.string().min(3).max(40),
      description: z.string().max(200).optional(),
      discountType: z.enum(["PERCENTAGE", "FLAT_PAISE"]),
      discountValue: z.number().int().positive(),
      minOrderPaise: z.number().int().nonnegative().default(0),
      maxDiscountPaise: z.number().int().positive().nullable().optional(),
      usageLimit: z.number().int().positive().nullable().optional(),
    })
  ),
  async (req, res, next) => {
    try {
      const existing = await db.findCouponByCode(req.body.code);
      if (existing) {
        throw new AppError(409, "COUPON_EXISTS", "Coupon code already exists");
      }
      const coupon = await db.createCoupon({
        code: req.body.code.trim().toUpperCase(),
        description: req.body.description?.trim() || null,
        discountType: req.body.discountType,
        discountValue: req.body.discountValue,
        minOrderPaise: req.body.minOrderPaise,
        maxDiscountPaise: req.body.maxDiscountPaise ?? null,
        usageLimit: req.body.usageLimit ?? null,
        startsAt: null,
        expiresAt: null,
        isActive: true,
      });
      res.status(201).json({ coupon });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  "/coupons/:id",
  validateBody(z.object({ isActive: z.boolean() })),
  async (req, res, next) => {
    try {
      const coupon = await db.updateCoupon(String(req.params.id), req.body);
      if (!coupon) throw new AppError(404, "COUPON_NOT_FOUND", "Coupon not found");
      res.json({ coupon });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/content", (_req, res) => {
  res.json({ content: getSiteContent() });
});

router.patch(
  "/content",
  validateBody(
    z.object({
      announcementText: z.string().min(3).max(140).optional(),
      heroHeadline: z.string().min(3).max(120).optional(),
      heroSubheadline: z.string().min(3).max(200).optional(),
      heroCtaText: z.string().min(2).max(60).optional(),
      featuredCampaignTitle: z.string().min(3).max(140).optional(),
      featuredCampaignSubtitle: z.string().min(3).max(240).optional(),
    })
  ),
  (req, res) => {
    const content = updateSiteContent(req.body);
    res.json({ content });
  }
);

router.get("/newsletter", async (_req, res, next) => {
  try {
    const subscribers = await db.listNewsletterSubscribers();
    res.json({ subscribers });
  } catch (err) {
    next(err);
  }
});

export default router;
