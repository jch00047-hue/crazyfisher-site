import path from "node:path"
import fs from "node:fs/promises"
import { Router } from "express"
import { z } from "zod"
import { updateMerchProductSchema, createBuilderProductSchema } from "@crazyfisher/shared"
import { prisma } from "../lib/prisma.js"
import { requireAuth, requireAdmin } from "../middleware/auth.js"
import { validateBody } from "../middleware/validate.js"
import { env } from "../lib/env.js"
import { printful, ConfigError } from "../lib/printful.js"
import { upload, publicUrlFor } from "../lib/storage.js"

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

// ── Graphics Builder ─────────────────────────────────────────────────────────

// TODO: verify these catalog product IDs against live Printful catalog at
// https://www.printful.com/dashboard/sync — admin can adjust IDs in env or DB.
const CATALOG_IDS = {
  tshirt: 71,   // Bella+Canvas 3001 unisex tee
  hoodie: 146,  // Gildan 18500 heavy blend hoodie
  snapback: 92, // Yupoong 6089M snapback
  sticker: 358, // Kiss-cut vinyl sticker
} as const

const BUILDER_TEMPLATES = [
  {
    id: "tshirt",
    label: "T-Shirt",
    brand: "Bella+Canvas 3001",
    catalogProductId: CATALOG_IDS.tshirt,
    placements: [
      { key: "front",       label: "Front",            width: "12\"", height: "16\"", required: true },
      { key: "back",        label: "Back",             width: "12\"", height: "16\"", required: false },
      { key: "left_chest", label: "Left Chest Pocket", width: "4\"",  height: "4\"",  required: false },
      { key: "sleeve_left", label: "Left Sleeve",      width: "3.5\"", height: "4\"", required: false },
      { key: "sleeve_right", label: "Right Sleeve",    width: "3.5\"", height: "4\"", required: false },
    ],
    sizes: ["S", "M", "L", "XL", "2XL"],
    defaultColors: ["Black", "White"],
  },
  {
    id: "hoodie",
    label: "Hoodie",
    brand: "Gildan 18500",
    catalogProductId: CATALOG_IDS.hoodie,
    placements: [
      { key: "front",       label: "Front",            width: "12\"", height: "16\"", required: true },
      { key: "back",        label: "Back",             width: "12\"", height: "16\"", required: false },
      { key: "left_chest", label: "Left Chest Pocket", width: "4\"",  height: "4\"",  required: false },
      { key: "sleeve_left", label: "Left Sleeve",      width: "3.5\"", height: "4\"", required: false },
      { key: "sleeve_right", label: "Right Sleeve",    width: "3.5\"", height: "4\"", required: false },
    ],
    sizes: ["S", "M", "L", "XL", "2XL"],
    defaultColors: ["Black"],
  },
  {
    id: "snapback",
    label: "Snapback",
    brand: "Yupoong 6089M",
    catalogProductId: CATALOG_IDS.snapback,
    placements: [
      { key: "embroidery_front", label: "Front Embroidery", width: "3.5\"", height: "2.25\"", required: true },
    ],
    sizes: ["One Size"],
    defaultColors: ["Black"],
  },
  {
    id: "sticker",
    label: "Sticker",
    brand: "Kiss-Cut Vinyl",
    catalogProductId: CATALOG_IDS.sticker,
    placements: [
      { key: "default", label: "Sticker Graphic", width: "varies", height: "varies", required: true },
    ],
    sizes: ["3\"\u00d73\"", "4\"\u00d74\"", "5.5\"\u00d75.5\""],
    defaultColors: ["White"],
  },
] as const

// ── POST /admin/merch/builder/upload ──────────────────────────────────

adminMerchRouter.post(
  "/builder/upload",
  upload.single("file"),
  async (req, res, next) => {
    if (!env.PRINTFUL_API_KEY) return notConfigured(res)
    try {
      const file = (req as any).file
      if (!file) return res.status(400).json({ error: "No file uploaded" })

      // Validate file type (PNG / JPG / SVG)
      const allowedMimes = ["image/png", "image/jpeg", "image/svg+xml"]
      if (!allowedMimes.includes(file.mimetype)) {
        return res.status(400).json({ error: "Only PNG, JPG, or SVG files are accepted" })
      }

      // File is already on disk via multer; build the local URL
      const localUrl = publicUrlFor(file.filename)

      // Upload to Printful file library by its public URL.
      // In development the API server may not be publicly reachable, so we pass
      // the local path URL as-is and let Printful attempt it. In production
      // the server must be reachable from the internet.
      const baseUrl = env.API_BASE_URL ?? `http://localhost:${env.PORT}`
      const absoluteUrl = localUrl.startsWith("http") ? localUrl : `${baseUrl}${localUrl}`

      const pfFile = await printful.uploadFileByUrl(absoluteUrl)

      res.json({
        localUrl,
        printfulFileId: pfFile.id,
        thumbnailUrl: pfFile.thumbnail_url,
        filename: file.filename,
      })
    } catch (e) {
      if (e instanceof ConfigError) return notConfigured(res, e.message)
      next(e)
    }
  }
)

// ── GET /admin/merch/builder/templates ──────────────────────────────

adminMerchRouter.get("/builder/templates", (_req, res) => {
  res.json(BUILDER_TEMPLATES)
})

// ── POST /admin/merch/builder/create ───────────────────────────────

adminMerchRouter.post(
  "/builder/create",
  validateBody(createBuilderProductSchema),
  async (req, res, next) => {
    if (!env.PRINTFUL_API_KEY) return notConfigured(res)

    try {
      const body = req.body as import("@crazyfisher/shared").CreateBuilderProductInput

      // Validate at least one placement
      const placementEntries = Object.entries(body.placements).filter(([, v]) => v != null) as [
        string,
        { fileId: number; localUrl: string }
      ][]
      if (placementEntries.length === 0) {
        return res.status(400).json({ error: "At least one placement file is required" })
      }

      // Build sync_variants array: each variant gets all chosen placements
      const syncVariants: import("../lib/printful.js").PrintfulSyncVariantInput[] =
        body.variants.map((v) => ({
          variant_id: v.catalogVariantId,
          retail_price: (v.retailPrice ?? body.retailPrice).toFixed(2),
          files: placementEntries.map(([placement, pf]) => ({
            placement,
            id: pf.fileId,
          })),
        }))

      // Create the sync product in Printful
      const created = await printful.createSyncProduct({
        sync_product: {
          name: body.productName,
          external_id: `builder-${Date.now()}`,
        },
        sync_variants: syncVariants,
      })

      const sp = created.sync_product

      // Store placement file refs as JSON string for re-edit
      const printfulFiles: Record<string, { fileId: number; url: string }> = {}
      for (const [placement, pf] of placementEntries) {
        printfulFiles[placement] = { fileId: pf.fileId, url: pf.localUrl }
      }

      // Upsert into local MerchProduct
      const dbProduct = await prisma.merchProduct.upsert({
        where: { printfulSyncProductId: sp.id },
        create: {
          printfulSyncProductId: sp.id,
          title: sp.name,
          slug: slugify(sp.name),
          basePrice: body.retailPrice,
          currency: body.currency,
          thumbnailUrl: sp.thumbnail_url ?? "",
          isPublished: false,
          printfulFiles: JSON.stringify(printfulFiles),
        },
        update: {
          title: sp.name,
          thumbnailUrl: sp.thumbnail_url ?? "",
          printfulFiles: JSON.stringify(printfulFiles),
        },
      })

      // Upsert variants
      for (const sv of created.sync_variants) {
        const price = parseFloat(sv.retail_price ?? String(body.retailPrice))
        const imageUrl =
          sv.files?.find((f) => f.type === "preview")?.preview_url ??
          sv.files?.find((f) => f.type === "preview")?.thumbnail_url ??
          sp.thumbnail_url ??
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
            currency: body.currency,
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

      const result = await prisma.merchProduct.findUnique({
        where: { id: dbProduct.id },
        include: { variants: true },
      })

      res.status(201).json(result)
    } catch (e) {
      if (e instanceof ConfigError) return notConfigured(res, e.message)
      next(e)
    }
  }
)
