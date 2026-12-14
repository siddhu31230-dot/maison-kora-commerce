import { Router } from "express";
import { processRazorpayWebhook } from "../services/orderService.js";

const router = Router();

router.post("/razorpay", async (req, res, next) => {
  try {
    const rawBody =
      typeof req.body === "string"
        ? req.body
        : Buffer.isBuffer(req.body)
          ? req.body.toString("utf8")
          : JSON.stringify(req.body);
    const signature = String(req.headers["x-razorpay-signature"] ?? "");
    const result = await processRazorpayWebhook(rawBody, signature);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
