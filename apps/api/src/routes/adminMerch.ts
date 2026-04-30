import { Router } from "express"
import { z } from "zod"
import { updateMerchProductSchema } from "@crazyfisher/shared"
import { prisma } from "../lib/prisma.js"
import { requireAuth, requireAdmin } from "../middleware/auth.js"
import { validateBody } from "../middleware/validate.js"
import { env } from "../lib/env.js"
import { printful, ConfigError } from "../lib/printful.js"

export const adminMerchRouter = Router()
adminMerchRouter.use(requireAuth, requireAdmin)

// ── Helpers ───────────────────────────────────────────────────────────────────

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function notConfigured(res: any, detail = "") {
  return res
    .status(503)
    .json({ error: `Printful not configured — set PRINTFUL_API_KEY in .env${detail ? ": " + detail : ""}` })
}

// ── POST /admin/merch/sync ────────────────────────────────────────────────────

adminMerchRouter.post("/sync", async (_req, res, next) => {
  if (!env.PRINTFUL_API_KEY) return notConfigured(res)

  try {
    const products = await printful.listSyncProducts()
    let created = 0
    let updated = 0

    for (const sp of products) {
      // Fetch full detail with variants
      const detail = await printful.getSyncProduct(sp.id)
      const { sync_product: prod, sync_variants: variants } = detail

      const slug = slugify(prod.name)
      const basePrice =
        variants.length > 0
          ? Math.min(...variants.map((v) => parseFloat(v.retail_price ?? "0")))
          : 0

      // Upsert the product
      const existing = await prisma.merchProduct.findUnique({
        where: { printfulSyncProductId: prod.id },
      })

      let dbProduct: any
      if (existing) {
        dbProduct = await prisma.merchProduct.update({
          where: { printfulSyncProductId: prod.id },
          data: {
            title: prod.name,
            thumbnailUrl: prod.thumbnail_url ?? "",
            // Don't overwrite manually-set base price unless 0
            basePrice: existing.basePrice === 0 ? basePrice : existing.basePrice,
          },
        })
        updated++
      } else {
        dbProduct = await prisma.merchProduct.create({
          data: {
            printfulSyncProductId: prod.id,
            title: prod.name,
            slug: slug,
            basePrice,
            thumbnailUrl: prod.thumbnail_url ?? "",
          },
        })
        created++
      }

      // Upsert variants
      for (const sv of variants) {
        const price = parseFloat(sv.retail_price ?? "0")
        const imageUrl =
          sv.files?.find((f) => f.type === "preview")?.preview_url ??
          sv.files?.find((f) => f.type === "preview")?.thumbnail_url ??
          sv.product?.image ??
          ""

        await prisma.merchVariant.upsert({
          where: { printfulSyncVariantId: sv.id },
          create: {
            productId: dbProduct.id,
            printfulSyncVariantId: sv.id,
            printfulVariantId: sv.variant_id,
            sku: sv.sku ?? "",
            name: sv.name,
            size: sv.size ?? "",
            color: sv.color ?? "",
            retailPrice: price,
            currency: sv.currency ?? "USD",
            imageUrl,
          },
          update: {
            name: sv.name,
            size: sv.size ?? "",
            color: sv.color ?? "",
            retailPrice: price,
            imageUrl,
          },
        })
      }
    }

    res.json({ ok: true, created, updated, total: products.length })
  } catch (e) {
    if (e instanceof ConfigError) return notConfigured(res, e.message)
    next(e)
  }
})

// ── GET /admin/merch/products ─────────────────────────────────────────────────

adminMerchRouter.get("/products", async (_req, res) => {
  const products = await prisma.merchProduct.findMany({
    include: { variants: true },
    orderBy: { sortOrder: "asc" },
  })
  res.json(products)
})

// ── PATCH /admin/merch/products/:id ──────────────────────────────────────────

adminMerchRouter.patch(
  "/products/:id",
  validateBody(updateMerchProductSchema),
  async (req, res, next) => {
    try {
      const product = await prisma.merchProduct.update({
        where: { id: req.params.id },
        data: req.body,
        include: { variants: true },
      })
      res.json(product)
    } catch (e: any) {
      if (e?.code === "P2025") return res.status(404).json({ error: "Product not found" })
      next(e)
    }
  }
)

// ── GET /admin/merch/orders ───────────────────────────────────────────────────

adminMerchRouter.get("/orders", async (req, res) => {
  const page = Math.max(1, Number(req.query.page ?? 1))
  const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 20)))
  const status = req.query.status as string | undefined

  const where = status ? { status } : {}

  const [items, total] = await Promise.all([
    prisma.merchOrder.findMany({
      where,
      include: { items: { include: { variant: { include: { product: true } } } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.merchOrder.count({ where }),
  ])

  res.json({ items, total, page, limit })
})

// ── GET /admin/merch/orders/:id ───────────────────────────────────────────────

adminMerchRouter.get("/orders/:id", async (req, res) => {
  const order = await prisma.merchOrder.findUnique({
    where: { id: req.params.id },
    include: { items: { include: { variant: { include: { product: true } } } } },
  })
  if (!order) return res.status(404).json({ error: "Order not found" })
  res.json(order)
})

// ── POST /admin/merch/orders/:id/confirm ─────────────────────────────────────

adminMerchRouter.post("/orders/:id/confirm", async (req, res, next) => {
  if (!env.PRINTFUL_API_KEY) return notConfigured(res)

  const order = await prisma.merchOrder.findUnique({ where: { id: req.params.id } })
  if (!order) return res.status(404).json({ error: "Order not found" })
  if (!order.printfulOrderId) {
    return res.status(400).json({ error: "No Printful order ID on this order" })
  }

  try {
    await printful.confirmOrder(order.printfulOrderId)
    const updated = await prisma.merchOrder.update({
      where: { id: order.id },
      data: { status: "FULFILLING" },
    })
    res.json(updated)
  } catch (e) {
    if (e instanceof ConfigError) return notConfigured(res, e.message)
    next(e)
  }
})

// ── POST /admin/merch/orders/:id/cancel ──────────────────────────────────────

adminMerchRouter.post("/orders/:id/cancel", async (req, res, next) => {
  const order = await prisma.merchOrder.findUnique({ where: { id: req.params.id } })
  if (!order) return res.status(404).json({ error: "Order not found" })

  try {
    // Cancel on Printful if we have a PF order ID and key is configured
    if (env.PRINTFUL_API_KEY && order.printfulOrderId) {
      try {
        await printful.cancelOrder(order.printfulOrderId)
      } catch (e) {
        console.error("Printful cancel failed:", e)
        // Proceed to mark local order canceled anyway
      }
    }

    const updated = await prisma.merchOrder.update({
      where: { id: order.id },
      data: { status: "CANCELED" },
    })
    res.json(updated)
  } catch (e) {
    next(e)
  }
})
