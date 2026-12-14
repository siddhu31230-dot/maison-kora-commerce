import { Router } from "express";
import { z } from "zod";
import { db } from "../db/store.js";
import { requireAuth } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import {
  buildVerifiedTrackingTimeline,
  createCustomerReturnRequest,
  getOrderTrackingPublic,
} from "../services/orderService.js";

const router = Router();

router.get("/track", async (req, res, next) => {
  try {
    const orderNumber = String(req.query.orderNumber ?? "");
    const contact = String(req.query.contact ?? "");
    if (!orderNumber || !contact) {
      throw new AppError(400, "MISSING_PARAMS", "orderNumber and contact (email or phone) are required");
    }
    const result = await getOrderTrackingPublic(orderNumber, contact);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get("/my", requireAuth, async (req, res, next) => {
  try {
    const orders = await db.listOrders({ userId: req.user!.id });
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

router.get("/my/:orderId", requireAuth, async (req, res, next) => {
  try {
    const order = await db.findOrderById(String(req.params.orderId));
    if (!order || order.userId !== req.user!.id) {
      throw new AppError(404, "ORDER_NOT_FOUND", "Order not found");
    }
    res.json({
      order,
      tracking: buildVerifiedTrackingTimeline(order),
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/my/:orderId/returns",
  requireAuth,
  validateBody(
    z.object({
      type: z.enum(["RETURN", "REPLACEMENT"]),
      reason: z.string().min(4).max(200),
      details: z.string().max(1000).optional(),
    })
  ),
  async (req, res, next) => {
    try {
      const returnRequest = await createCustomerReturnRequest({
        orderId: String(req.params.orderId),
        userId: req.user!.id,
        type: req.body.type,
        reason: req.body.reason,
        details: req.body.details,
      });
      res.status(201).json({ returnRequest });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/returns/my", requireAuth, async (req, res, next) => {
  try {
    const returns = await db.listReturns(req.user!.id);
    res.json({ returns });
  } catch (err) {
    next(err);
  }
});

export default router;
