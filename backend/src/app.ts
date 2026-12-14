import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { optionalAuth } from "./middleware/auth.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { apiRateLimiter } from "./middleware/rateLimit.js";
import { getActivePODProvider } from "./providers/pod/index.js";
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import catalogRoutes from "./routes/catalogRoutes.js";
import checkoutRoutes from "./routes/checkoutRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import webhookRoutes from "./routes/webhookRoutes.js";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  const allowedOrigins = new Set([
    env.APP_BASE_URL,
    "http://localhost:3000",
    "http://localhost:3005",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3005",
  ]);
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.NODE_ENV === "development" || allowedOrigins.has(origin)) {
          callback(null, true);
        } else {
          callback(new Error("Origin not allowed by CORS"));
        }
      },
      credentials: true,
    })
  );

  // Preserve raw bytes on webhook endpoints for cryptographic HMAC verification
  app.use("/api/webhooks", express.raw({ type: "application/json", limit: "1mb" }));

  app.use(express.json({ limit: "2mb" }));
  app.use(cookieParser());
  app.use("/api", apiRateLimiter);
  app.use(optionalAuth);

  app.get("/health", (_req, res) => {
    const pod = getActivePODProvider();
    res.json({
      status: "ok",
      service: "nowear-pod-backend",
      storageMode: env.STORAGE_MODE,
      queueMode: env.QUEUE_MODE,
      podProvider: {
        name: pod.name,
        isSimulated: pod.isSimulated,
        integrationStatus: pod.integrationStatus,
      },
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/api/health", (_req, res) => {
    const pod = getActivePODProvider();
    res.json({
      status: "ok",
      service: "nowear-pod-backend",
      storageMode: env.STORAGE_MODE,
      queueMode: env.QUEUE_MODE,
      podProvider: {
        name: pod.name,
        isSimulated: pod.isSimulated,
        integrationStatus: pod.integrationStatus,
      },
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/catalog", catalogRoutes);
  app.use("/api/cart", cartRoutes);
  app.use("/api/checkout", checkoutRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/webhooks", webhookRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
