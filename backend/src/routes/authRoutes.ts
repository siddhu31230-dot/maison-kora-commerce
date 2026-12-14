import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import { authRateLimiter } from "../middleware/rateLimit.js";
import { validateBody } from "../middleware/validate.js";
import {
  addUserAddress,
  getUserProfile,
  loginUser,
  refreshAuthTokens,
  registerUser,
  removeUserAddress,
  updateUserProfile,
} from "../services/authService.js";

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  phone: z
    .string()
    .regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit Indian mobile number")
    .optional(),
  password: z.string().min(8).max(100),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const addressSchema = z.object({
  fullName: z.string().min(2).max(100),
  phone: z.string().regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit Indian mobile number"),
  line1: z.string().min(5).max(200),
  line2: z.string().max(200).optional(),
  landmark: z.string().max(120).optional(),
  city: z.string().min(2).max(80),
  state: z.string().min(2).max(80),
  pincode: z.string().regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian pincode"),
  isDefault: z.boolean().optional(),
});

function setAuthCookies(res: import("express").Response, accessToken: string, refreshToken: string) {
  const isProd = env.NODE_ENV === "production";
  res.cookie("nowear_access_token", accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie("nowear_refresh_token", refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

router.post("/register", authRateLimiter, validateBody(registerSchema), async (req, res, next) => {
  try {
    const result = await registerUser({
      ...req.body,
      sessionId: req.cartSessionId,
    });
    setAuthCookies(res, result.accessToken, result.refreshToken);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

router.post("/login", authRateLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const result = await loginUser({
      ...req.body,
      sessionId: req.cartSessionId,
    });
    setAuthCookies(res, result.accessToken, result.refreshToken);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post("/refresh", async (req, res, next) => {
  try {
    const token =
      req.body?.refreshToken || req.cookies?.nowear_refresh_token || req.cookies?.kora_refresh_token;
    if (!token) {
      res.status(401).json({ error: { code: "NO_REFRESH_TOKEN", message: "Refresh token required" } });
      return;
    }
    const result = await refreshAuthTokens(String(token));
    setAuthCookies(res, result.accessToken, result.refreshToken);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie("nowear_access_token");
  res.clearCookie("nowear_refresh_token");
  res.clearCookie("kora_access_token");
  res.clearCookie("kora_refresh_token");
  res.json({ ok: true });
});

router.get("/session", async (req, res, next) => {
  try {
    if (!req.user) {
      res.json({ user: null, addresses: [] });
      return;
    }
    const profile = await getUserProfile(req.user.id);
    res.json(profile);
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const profile = await getUserProfile(req.user!.id);
    res.json(profile);
  } catch (err) {
    next(err);
  }
});

router.patch(
  "/me",
  requireAuth,
  validateBody(
    z.object({
      name: z.string().min(2).max(80).optional(),
      phone: z.string().regex(/^[6-9][0-9]{9}$/).nullable().optional(),
    })
  ),
  async (req, res, next) => {
    try {
      const updated = await updateUserProfile(req.user!.id, req.body);
      res.json({ user: updated });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/addresses", requireAuth, async (req, res, next) => {
  try {
    const { addresses } = await getUserProfile(req.user!.id);
    res.json({ addresses });
  } catch (err) {
    next(err);
  }
});

router.post("/addresses", requireAuth, validateBody(addressSchema), async (req, res, next) => {
  try {
    const address = await addUserAddress(req.user!.id, req.body);
    res.status(201).json({ address });
  } catch (err) {
    next(err);
  }
});

router.delete("/addresses/:id", requireAuth, async (req, res, next) => {
  try {
    await removeUserAddress(req.user!.id, String(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
