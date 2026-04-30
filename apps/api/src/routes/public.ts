import { Router } from "express";
import rateLimit from "express-rate-limit";
import { subscriberSchema } from "@crazyfisher/shared";
import { prisma } from "../lib/prisma.js";
import { validateBody } from "../middleware/validate.js";

export const publicRouter = Router();

publicRouter.get("/profile", async (_req, res) => {
  const profile = await prisma.profile.findUnique({ where: { id: 1 } });
  res.json(profile);
});

publicRouter.get("/links", async (_req, res) => {
  const links = await prisma.link.findMany({ orderBy: { order: "asc" } });
  res.json(links);
});

publicRouter.get("/games", async (_req, res) => {
  const games = await prisma.game.findMany({ orderBy: { order: "asc" } });
  res.json(games);
});

publicRouter.get("/schedule", async (_req, res) => {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const rows = await prisma.schedule.findMany();
  // Sort by canonical order
  rows.sort((a, b) => days.indexOf(a.day) - days.indexOf(b.day));
  res.json(rows);
});

publicRouter.get("/products", async (_req, res) => {
  const products = await prisma.product.findMany({
    orderBy: { order: "asc" },
  });
  res.json(products);
});

publicRouter.get("/shop", async (_req, res) => {
  const settings = await prisma.shopSettings.findUnique({ where: { id: 1 } });
  res.json(settings);
});

const subscribeLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests — please slow down." },
});

publicRouter.post(
  "/subscribers",
  subscribeLimiter,
  validateBody(subscriberSchema),
  async (req, res) => {
    const { email, source } = req.body;
    const existing = await prisma.subscriber.findUnique({ where: { email } });
    if (existing) return res.status(200).json(existing); // idempotent
    const created = await prisma.subscriber.create({
      data: { email, source: source ?? "landing" },
    });
    return res.status(201).json(created);
  }
);
