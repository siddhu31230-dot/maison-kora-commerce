import { Router } from "express";
import { z } from "zod";
import { validateBody } from "../middleware/validate.js";
import {
  addOrUpdateCartItem,
  applyCouponToCart,
  getCart,
  removeCartItem,
  setCartItemQuantity,
} from "../services/cartService.js";

const router = Router();

function getIdentity(req: import("express").Request) {
  return {
    userId: req.user?.id,
    sessionId: req.cartSessionId,
  };
}

router.get("/", async (req, res, next) => {
  try {
    const cart = await getCart(getIdentity(req));
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/items",
  validateBody(
    z.object({
      variantId: z.string().min(1),
      quantity: z.number().int().min(1).max(20).default(1),
    })
  ),
  async (req, res, next) => {
    try {
      const cart = await addOrUpdateCartItem(
        getIdentity(req),
        req.body.variantId,
        req.body.quantity
      );
      res.json({ cart });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  "/items",
  validateBody(
    z.object({
      variantId: z.string().min(1),
      quantity: z.number().int().min(0).max(20),
    })
  ),
  async (req, res, next) => {
    try {
      const cart = await setCartItemQuantity(
        getIdentity(req),
        req.body.variantId,
        req.body.quantity
      );
      res.json({ cart });
    } catch (err) {
      next(err);
    }
  }
);

router.delete("/items/:itemId", async (req, res, next) => {
  try {
    const cart = await removeCartItem(getIdentity(req), String(req.params.itemId));
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/coupon",
  validateBody(z.object({ code: z.string().max(40).nullable() })),
  async (req, res, next) => {
    try {
      const cart = await applyCouponToCart(getIdentity(req), req.body.code);
      res.json({ cart });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
