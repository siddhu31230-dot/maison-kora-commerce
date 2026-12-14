import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  APP_BASE_URL: z.string().url().default("http://localhost:3000"),
  API_BASE_URL: z.string().url().default("http://localhost:4000"),
  STORAGE_MODE: z.enum(["prisma", "memory"]).default("memory"),
  DATABASE_URL: z.string().optional(),
  REDIS_URL: z.string().optional(),
  QUEUE_MODE: z.enum(["bullmq", "memory"]).default("memory"),
  JWT_ACCESS_SECRET: z
    .string()
    .min(16)
    .default("dev-only-access-secret-change-in-production-64chars"),
  JWT_REFRESH_SECRET: z
    .string()
    .min(16)
    .default("dev-only-refresh-secret-change-in-production-64chars"),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(14).default(10),
  RAZORPAY_KEY_ID: z.string().optional().default(""),
  RAZORPAY_KEY_SECRET: z.string().optional().default(""),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional().default(""),
  POD_PROVIDER: z.enum(["mock_qikink", "qikink"]).default("mock_qikink"),
  QIKINK_MODE: z.enum(["sandbox", "live"]).default("sandbox"),
  QIKINK_BASE_URL: z.string().optional().default("https://sandbox.qikink.com"),
  QIKINK_CLIENT_ID: z.string().optional().default(""),
  QIKINK_CLIENT_SECRET: z.string().optional().default(""),
  QIKINK_WEBHOOK_SECRET: z.string().optional().default(""),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(""),
  CLOUDINARY_API_KEY: z.string().optional().default(""),
  CLOUDINARY_API_SECRET: z.string().optional().default(""),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment configuration:", parsed.error.flatten().fieldErrors);
  throw new Error("Environment validation failed");
}

export const env = parsed.data;

if (
  env.NODE_ENV === "production" &&
  (env.JWT_ACCESS_SECRET.includes("dev-only") || env.JWT_REFRESH_SECRET.includes("dev-only"))
) {
  throw new Error("Production requires strong JWT_ACCESS_SECRET and JWT_REFRESH_SECRET");
}
