import path from "node:path";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./lib/env.js";
import { authRouter } from "./routes/auth.js";
import { publicRouter } from "./routes/public.js";
import { adminRouter } from "./routes/admin.js";
import { shopRouter, stripeWebhookHandler } from "./routes/shop.js";
import { adminMerchRouter } from "./routes/adminMerch.js";
import { ensureUploadDir } from "./lib/storage.js";

export function createApp() {
  const app = express();
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || env.CORS_ORIGINS.includes(origin) || env.CORS_ORIGINS.includes("*"))
          return cb(null, true);
        return cb(new Error(`CORS blocked: ${origin}`));
      },
      credentials: true,
    })
  );

  // ── Stripe webhook MUST be registered BEFORE express.json() so it gets raw body ──
  app.post(
    "/api/shop/webhooks/stripe",
    express.raw({ type: "application/json" }),
    stripeWebhookHandler
  );

  app.use(express.json({ limit: "1mb" }));
  if (env.NODE_ENV !== "test") app.use(morgan("dev"));

  // Static uploads served from /uploads
  app.use(
    "/uploads",
    express.static(path.resolve(process.cwd(), "uploads"), {
      fallthrough: true,
      maxAge: "7d",
    })
  );

  app.get("/health", (_req, res) =>
    res.json({ ok: true, name: "crazyfisher-api", time: new Date().toISOString() })
  );

  app.use("/api/auth", authRouter);
  app.use("/api/public", publicRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/shop", shopRouter);
  app.use("/api/admin/merch", adminMerchRouter);

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Server error" });
  });

  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  ensureUploadDir().catch(() => {});
  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`🐟  CrazyFisher API on http://localhost:${env.PORT}`);
  });
}
