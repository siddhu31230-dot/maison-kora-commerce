const SENSITIVE_KEYS = new Set([
  "password",
  "passwordHash",
  "client_secret",
  "clientSecret",
  "authorization",
  "cookie",
  "x-api-key",
  "x-razorpay-signature",
  "razorpay_signature",
  "secret",
  "token",
  "accessToken",
  "refreshToken",
  "apiKey",
  "apiSecret",
]);

export function redactSecrets(input: unknown): unknown {
  if (input === null || input === undefined) return input;
  if (typeof input === "string") return input;
  if (Array.isArray(input)) return input.map(redactSecrets);
  if (typeof input === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.has(k) || SENSITIVE_KEYS.has(k.toLowerCase())) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = redactSecrets(v);
      }
    }
    return out;
  }
  return input;
}

export const logger = {
  info(message: string, meta?: Record<string, unknown>) {
    console.log(
      JSON.stringify({
        level: "info",
        ts: new Date().toISOString(),
        message,
        ...(meta ? { meta: redactSecrets(meta) } : {}),
      })
    );
  },
  warn(message: string, meta?: Record<string, unknown>) {
    console.warn(
      JSON.stringify({
        level: "warn",
        ts: new Date().toISOString(),
        message,
        ...(meta ? { meta: redactSecrets(meta) } : {}),
      })
    );
  },
  error(message: string, meta?: Record<string, unknown>) {
    console.error(
      JSON.stringify({
        level: "error",
        ts: new Date().toISOString(),
        message,
        ...(meta ? { meta: redactSecrets(meta) } : {}),
      })
    );
  },
};
