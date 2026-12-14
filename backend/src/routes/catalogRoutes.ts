import { Router } from "express";
import { z } from "zod";
import { db } from "../db/store.js";
import { requireAuth } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import {
  getActiveCategories,
  getProductBySlugWithRelated,
  queryProducts,
} from "../services/catalogService.js";
import { getSiteContent } from "../services/siteContent.js";

const router = Router();

const productQuerySchema = z.object({
  search: z.string().max(100).optional(),
  category: z.string().max(80).optional(),
  collection: z.string().max(80).optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  size: z.string().max(40).optional(),
  color: z.string().max(40).optional(),
  featured: z.enum(["true", "false"]).optional(),
  newArrival: z.enum(["true", "false"]).optional(),
  bestseller: z.enum(["true", "false"]).optional(),
  sort: z.enum(["newest", "price_asc", "price_desc", "bestseller"]).optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(48).optional(),
});

router.get("/categories", async (_req, res, next) => {
  try {
    const categories = await getActiveCategories();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.get("/content", (_req, res) => {
  res.json({ content: getSiteContent() });
});

router.get("/products", async (req, res, next) => {
  try {
    const q = productQuerySchema.parse(req.query);
    const result = await queryProducts({
      search: q.search,
      category: q.category,
      collection: q.collection,
      minPricePaise: q.minPrice !== undefined ? q.minPrice * 100 : undefined,
      maxPricePaise: q.maxPrice !== undefined ? q.maxPrice * 100 : undefined,
      size: q.size,
      color: q.color,
      featured: q.featured === "true",
      newArrival: q.newArrival === "true",
      bestseller: q.bestseller === "true",
      sort: q.sort,
      page: q.page,
      limit: q.limit,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get("/products/:slug", async (req, res, next) => {
  try {
    const data = await getProductBySlugWithRelated(String(req.params.slug));
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.post(
  "/products/:slug/reviews",
  requireAuth,
  validateBody(
    z.object({
      rating: z.number().int().min(1).max(5),
      title: z.string().min(3).max(120),
      comment: z.string().min(5).max(1000),
      city: z.string().max(80).optional(),
    })
  ),
  async (req, res, next) => {
    try {
      const product = await db.findProductBySlug(String(req.params.slug), false);
      if (!product) {
        throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");
      }
      const review = await db.createReview({
        productId: product.id,
        userId: req.user!.id,
        authorName: req.user!.name,
        city: req.body.city?.trim() || null,
        rating: req.body.rating,
        title: req.body.title.trim(),
        comment: req.body.comment.trim(),
        isVerified: true,
        isDemoData: false,
      });
      res.status(201).json({ review });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/newsletter",
  validateBody(z.object({ email: z.string().email() })),
  async (req, res, next) => {
    try {
      const sub = await db.subscribeNewsletter(req.body.email);
      res.status(201).json({ subscriber: sub, message: "Subscribed to KORA STUDIO dispatches." });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
