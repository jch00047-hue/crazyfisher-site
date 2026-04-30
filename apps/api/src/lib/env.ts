import "dotenv/config";

function required(name: string, fallback?: string): string {
  const v = process.env[name] ?? fallback;
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: Number(process.env.PORT ?? 3001),
  DATABASE_URL: required("DATABASE_URL", "file:./prisma/dev.db"),
  JWT_SECRET: required("JWT_SECRET", "dev-jwt-secret-change-me"),
  JWT_REFRESH_SECRET: required(
    "JWT_REFRESH_SECRET",
    "dev-jwt-refresh-secret-change-me"
  ),
  ADMIN_EMAIL: required("ADMIN_EMAIL", "owner@example.com"),
  ADMIN_PASSWORD: required("ADMIN_PASSWORD", "ChangeThisOnFirstLogin!"),
  STORAGE: (process.env.STORAGE ?? "local") as "local" | "s3",
  S3_BUCKET: process.env.S3_BUCKET ?? "",
  S3_REGION: process.env.S3_REGION ?? "",
  S3_ACCESS_KEY: process.env.S3_ACCESS_KEY ?? "",
  S3_SECRET_KEY: process.env.S3_SECRET_KEY ?? "",
  S3_PUBLIC_URL: process.env.S3_PUBLIC_URL ?? "",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY ?? "",
  CORS_ORIGINS: (process.env.CORS_ORIGINS ?? "http://localhost:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  // ── Printful (optional — routes return 503 when unset) ──
  PRINTFUL_API_KEY: process.env.PRINTFUL_API_KEY ?? "",
  PRINTFUL_STORE_ID: process.env.PRINTFUL_STORE_ID ?? "",
  PRINTFUL_WEBHOOK_SECRET: process.env.PRINTFUL_WEBHOOK_SECRET ?? "",
  PRINTFUL_AUTOCONFIRM: process.env.PRINTFUL_AUTOCONFIRM === "true",
  // ── Stripe (optional — routes return 503 when unset) ──
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY ?? "",
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  STRIPE_PUBLISHABLE_KEY: process.env.STRIPE_PUBLISHABLE_KEY ?? "",
  // ── Builder: public base URL for uploading files to Printful (must be internet-reachable in prod) ──
  API_BASE_URL: process.env.API_BASE_URL ?? "",
  // ── Shop config ──
  SHOP_CURRENCY: process.env.SHOP_CURRENCY ?? "USD",
  SHOP_SUCCESS_URL:
    process.env.SHOP_SUCCESS_URL ??
    "http://localhost:5173/shop/success?session_id={CHECKOUT_SESSION_ID}",
  SHOP_CANCEL_URL: process.env.SHOP_CANCEL_URL ?? "http://localhost:5173/shop",
};
