import { Router } from "express";
import { z } from "zod";
import { checkoutRateLimiter } from "../middleware/rateLimit.js";
import { validateBody } from "../middleware/validate.js";
import {
  createCheckoutOrder,
  simulateDevPaymentAndConfirm,
  verifyAndConfirmPayment,
} from "../services/orderService.js";

const router = Router();

const checkoutSchema = z.object({
  idempotencyKey: z.string().min(8).max(120),
  paymentMethod: z
    .enum(["RAZORPAY_UPI", "RAZORPAY_CARD", "RAZORPAY_NETBANKING", "DEV_TEST_GATEWAY"])
    .default("RAZORPAY_UPI"),
  couponCode: z.string().max(40).nullable().optional(),
  notes: z.string().max(400).optional(),
  shippingAddress: z.object({
    fullName: z.string().min(2).max(100),
    phone: z.string().regex(/^[6-9][0-9]{9}$/, "Valid 10-digit Indian mobile number required"),
    email: z.string().email(),
    line1: z.string().min(5).max(200),
    line2: z.string().max(200).optional(),
    landmark: z.string().max(120).optional(),
    city: z.string().min(2).max(80),
    state: z.string().min(2).max(80),
    pincode: z.string().regex(/^[1-9][0-9]{5}$/, "Valid 6-digit Indian pincode required"),
    country: z.string().default("India"),
  }),
  directItem: z
    .object({
      variantId: z.string().min(1),
      quantity: z.number().int().min(1).max(20),
    })
    .optional(),
});

router.post("/", checkoutRateLimiter, validateBody(checkoutSchema), async (req, res, next) => {
  try {
    const result = await createCheckoutOrder({
      ...req.body,
      userId: req.user?.id ?? null,
      sessionId: req.cartSessionId ?? null,
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

router.post(
  "/verify-payment",
  checkoutRateLimiter,
  validateBody(
    z.object({
      gatewayOrderId: z.string().min(1),
      gatewayPaymentId: z.string().min(1),
      gatewaySignature: z.string().min(1),
    })
  ),
  async (req, res, next) => {
    try {
      const result = await verifyAndConfirmPayment(req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/dev-confirm",
  checkoutRateLimiter,
  validateBody(z.object({ gatewayOrderId: z.string().min(1) })),
  async (req, res, next) => {
    try {
      const result = await simulateDevPaymentAndConfirm(req.body.gatewayOrderId);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
