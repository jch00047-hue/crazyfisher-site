import { Router } from "express";
import { z } from "zod";
import {
  changePasswordSchema,
  gameSchema,
  generateMockupSchema,
  linkSchema,
  productSchema,
  profileSchema,
  scheduleSchema,
  shopSettingsSchema,
} from "@crazyfisher/shared";
import { prisma } from "../lib/prisma.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { hashPassword, verifyPassword } from "../lib/auth.js";
import { publicUrlFor, upload } from "../lib/storage.js";
import { generateMockup } from "../lib/gemini.js";

export const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

// ── Profile ────────────────────────────────────────────────────────────────
adminRouter.get("/profile", async (_req, res) => {
  res.json(await prisma.profile.findUnique({ where: { id: 1 } }));
});
adminRouter.put("/profile", validateBody(profileSchema), async (req, res) => {
  const updated = await prisma.profile.upsert({
    where: { id: 1 },
    create: { id: 1, ...req.body },
    update: req.body,
  });
  res.json(updated);
});

// ── Links ──────────────────────────────────────────────────────────────────
adminRouter.get("/links", async (_req, res) => {
  res.json(await prisma.link.findMany({ orderBy: { order: "asc" } }));
});
adminRouter.put("/links", validateBody(z.array(linkSchema)), async (req, res) => {
  // Replace strategy: clear and re-insert.
  await prisma.$transaction([
    prisma.link.deleteMany({}),
    prisma.link.createMany({ data: req.body }),
  ]);
  res.json(await prisma.link.findMany({ orderBy: { order: "asc" } }));
});

// ── Games ──────────────────────────────────────────────────────────────────
adminRouter.get("/games", async (_req, res) => {
  res.json(await prisma.game.findMany({ orderBy: { order: "asc" } }));
});
adminRouter.post("/games", validateBody(gameSchema), async (req, res) => {
  res.status(201).json(await prisma.game.create({ data: req.body }));
});
adminRouter.put(
  "/games/:id",
  validateBody(gameSchema.partial()),
  async (req, res) => {
    res.json(
      await prisma.game.update({ where: { id: req.params.id }, data: req.body })
    );
  }
);
adminRouter.delete("/games/:id", async (req, res) => {
  await prisma.game.delete({ where: { id: req.params.id } });
  res.status(204).end();
});
adminRouter.post(
  "/games/reorder",
  validateBody(z.array(z.object({ id: z.string(), order: z.number().int() }))),
  async (req, res) => {
    await prisma.$transaction(
      req.body.map((row: { id: string; order: number }) =>
        prisma.game.update({ where: { id: row.id }, data: { order: row.order } })
      )
    );
    res.json({ ok: true });
  }
);

// ── Schedule ───────────────────────────────────────────────────────────────
adminRouter.get("/schedule", async (_req, res) => {
  res.json(await prisma.schedule.findMany());
});
adminRouter.put(
  "/schedule",
  validateBody(z.array(scheduleSchema)),
  async (req, res) => {
    await prisma.$transaction([
      prisma.schedule.deleteMany({}),
      prisma.schedule.createMany({ data: req.body }),
    ]);
    res.json(await prisma.schedule.findMany());
  }
);

// ── Products ───────────────────────────────────────────────────────────────
adminRouter.get("/products", async (_req, res) => {
  res.json(await prisma.product.findMany({ orderBy: { order: "asc" } }));
});
adminRouter.post("/products", validateBody(productSchema), async (req, res) => {
  res.status(201).json(await prisma.product.create({ data: req.body }));
});
adminRouter.put(
  "/products/:id",
  validateBody(productSchema.partial()),
  async (req, res) => {
    res.json(
      await prisma.product.update({
        where: { id: req.params.id },
        data: req.body,
      })
    );
  }
);
adminRouter.delete("/products/:id", async (req, res) => {
  await prisma.product.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

// ── Shop ───────────────────────────────────────────────────────────────────
adminRouter.get("/shop", async (_req, res) => {
  res.json(await prisma.shopSettings.findUnique({ where: { id: 1 } }));
});
adminRouter.put(
  "/shop",
  validateBody(shopSettingsSchema),
  async (req, res) => {
    const updated = await prisma.shopSettings.upsert({
      where: { id: 1 },
      create: { id: 1, ...req.body },
      update: req.body,
    });
    res.json(updated);
  }
);

// ── Subscribers ────────────────────────────────────────────────────────────
adminRouter.get("/subscribers", async (req, res) => {
  const q = (req.query.q as string | undefined)?.trim();
  const page = Math.max(1, Number(req.query.page ?? 1));
  const pageSize = Math.min(200, Math.max(1, Number(req.query.pageSize ?? 50)));
  const where = q ? { email: { contains: q } } : {};
  const [items, total] = await Promise.all([
    prisma.subscriber.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.subscriber.count({ where }),
  ]);
  res.json({ items, total, page, pageSize });
});

adminRouter.get("/subscribers.csv", async (_req, res) => {
  const all = await prisma.subscriber.findMany({
    orderBy: { createdAt: "desc" },
  });
  const rows = [
    ["email", "createdAt", "source"],
    ...all.map((s) => [
      s.email,
      s.createdAt.toISOString(),
      s.source ?? "",
    ]),
  ];
  const csv = rows
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=subscribers.csv");
  res.send(csv);
});

adminRouter.delete("/subscribers/:id", async (req, res) => {
  await prisma.subscriber.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

// ── Settings: password ─────────────────────────────────────────────────────
adminRouter.post(
  "/change-password",
  validateBody(changePasswordSchema),
  async (req, res) => {
    const userId = req.user!.sub;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: "User not found" });
    const ok = await verifyPassword(req.body.currentPassword, user.passwordHash);
    if (!ok)
      return res.status(401).json({ error: "Current password is incorrect" });
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await hashPassword(req.body.newPassword) },
    });
    res.json({ ok: true });
  }
);

// ── Uploads ────────────────────────────────────────────────────────────────
adminRouter.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  res.json({ url: publicUrlFor(req.file.filename) });
});

// ── Mockup gen ─────────────────────────────────────────────────────────────
adminRouter.post(
  "/generate-mockup",
  validateBody(generateMockupSchema),
  async (req, res) => {
    try {
      const { imageUrl } = await generateMockup(req.body);
      res.json({ imageUrl });
    } catch (e) {
      res
        .status(500)
        .json({ error: e instanceof Error ? e.message : "mockup failed" });
    }
  }
);
