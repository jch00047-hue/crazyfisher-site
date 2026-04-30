import { Router, type Request, type Response, type NextFunction } from "express"
import rateLimit from "express-rate-limit"
import { checkoutRequestSchema } from "@crazyfisher/shared"
import { prisma } from "../lib/prisma.js"
import { validateBody } from "../middleware/validate.js"
import { env } from "../lib/env.js"
import { ConfigError, printful } from "../lib/printful.js"
import { stripeLib } from "../lib/stripe.js"

export const shopRouter = Router()

// ── Helpers ───────────────────────────────────────────────────────────────────

function notConfigured(res: Response, service: string) {
  return res.status(503).json({ error: `Merch system not configured — ${service} key missing` })
}

// ── Rate limiter (matches subscriber pattern) ─────────────────────────────────

const checkoutLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many checkout requests — please slow down." },
})

// ── GET /shop/products ────────────────────────────────────────────────────────

shopRouter.get("/products", async (_req, res) => {
  const products = await prisma.merchProduct.findMany({
    where: { isPublished: true },
    include: { variants: true },
    orderBy: { sortOrder: "asc" },
  })
  res.json(products)
})

// ── GET /shop/products/:slug ──────────────────────────────────────────────────

shopRouter.get("/products/:slug", async (req, res) => {
  const product = await prisma.merchProduct.findUnique({
    where: { slug: req.params.slug, isPublished: true },
    include: { variants: true },
  })
  if (!product) return res.status(404).json({ error: "Product not found" })
  res.json(product)
})

// ── POST /shop/checkout ───────────────────────────────────────────────────────

shopRouter.post(
  "/checkout",
  checkoutLimiter,
  validateBody(checkoutRequestSchema),
  async (req, res) => {
    if (!env.STRIPE_SECRET_KEY) return notConfigured(res, "STRIPE_SECRET_KEY")

    const { items, customerEmail } = req.body

    // Load variants from DB
    const variantIds = items.map((i: { variantId: string }) => i.variantId)
    const variants = await prisma.merchVariant.findMany({
      where: { id: { in: variantIds } },
      include: { product: true },
    })

    // Validate all variants exist
    const missingIds = variantIds.filter(
      (id: string) => !variants.find((v) => v.id === id)
    )
    if (missingIds.length > 0) {
      return res.status(400).json({ error: "Invalid variant IDs", ids: missingIds })
    }

    // Build cart lines
    const cartLines = items.map((item: { variantId: string; quantity: number }) => {
      const variant = variants.find((v) => v.id === item.variantId)!
      const name = `${variant.product.title} — ${variant.name}`
      return {
        variantId: item.variantId,
        quantity: item.quantity,
        name,
        unitPrice: variant.retailPrice,
        imageUrl: variant.imageUrl || variant.product.thumbnailUrl || undefined,
      }
    })

    try {
      const { url, sessionId } = await stripeLib.createCheckoutSession({
        items: cartLines,
        customerEmail,
        successUrl: env.SHOP_SUCCESS_URL,
        cancelUrl: env.SHOP_CANCEL_URL,
        metadata: { source: "crazyfisher-shop" },
      })

      // Pre-create a PENDING order row so /order/:sessionId returns something immediately
      await prisma.merchOrder.create({
        data: {
          stripeSessionId: sessionId,
          customerEmail: customerEmail ?? "",
          totalAmount: cartLines.reduce(
            (sum: number, l: { unitPrice: number; quantity: number }) => sum + l.unitPrice * l.quantity,
            0
          ),
          currency: env.SHOP_CURRENCY,
          status: "PENDING",
          shippingAddress: "{}",
        },
      })

      res.json({ url, sessionId })
    } catch (e) {
      if (e instanceof ConfigError) return notConfigured(res, e.message)
      throw e
    }
  }
)

// ── GET /shop/order/:sessionId ────────────────────────────────────────────────

shopRouter.get("/order/:sessionId", async (req, res) => {
  const order = await prisma.merchOrder.findUnique({
    where: { stripeSessionId: req.params.sessionId },
    include: { items: true },
  })
  if (!order) return res.status(404).json({ error: "Order not found" })
  res.json(order)
})

// ── POST /shop/webhooks/stripe ────────────────────────────────────────────────
// NOTE: Must be mounted with express.raw() BEFORE global express.json().
// See index.ts for registration.

export async function stripeWebhookHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!env.STRIPE_WEBHOOK_SECRET) {
    return res.status(503).json({ error: "Stripe webhook not configured" })
  }

  const sig = req.headers["stripe-signature"] as string | undefined
  if (!sig) return res.status(400).json({ error: "Missing stripe-signature header" })

  let event: any
  try {
    event = stripeLib.constructWebhookEvent(req.body as Buffer, sig)
  } catch (e) {
    return res.status(400).json({ error: `Webhook signature invalid: ${(e as Error).message}` })
  }

  try {
    if (event.type === "checkout.session.completed") {
      await handleCheckoutComplete(event.data.object)
    } else if (event.type === "payment_intent.payment_failed") {
      await handlePaymentFailed(event.data.object)
    }
    res.json({ received: true })
  } catch (err) {
    next(err)
  }
}

async function handleCheckoutComplete(session: any) {
  const sessionId: string = session.id

  // Retrieve full session with line_items expanded
  let fullSession: any
  try {
    fullSession = await stripeLib.getSession(sessionId)
  } catch {
    fullSession = session
  }

  const shipping = fullSession.shipping_details ?? fullSession.shipping ?? {}
  const shippingAddress = {
    name: shipping.name ?? "",
    address: shipping.address ?? {},
  }

  const customerEmail: string =
    fullSession.customer_details?.email ?? fullSession.customer_email ?? ""
  const customerName: string = fullSession.customer_details?.name ?? shipping.name ?? ""
  const paymentIntentId: string =
    typeof fullSession.payment_intent === "string"
      ? fullSession.payment_intent
      : fullSession.payment_intent?.id ?? ""

  // Re-hydrate cart from payment_intent metadata
  let cartItems: Array<{ variantId: string; qty: number }> = []
  try {
    const cartJson =
      (typeof fullSession.payment_intent === "object"
        ? fullSession.payment_intent?.metadata?.cart
        : null) ??
      fullSession.metadata?.cart ??
      "[]"
    cartItems = JSON.parse(cartJson)
  } catch {
    cartItems = []
  }

  // Load variants
  const variantIds = cartItems.map((c) => c.variantId)
  const variants = await prisma.merchVariant.findMany({
    where: { id: { in: variantIds } },
    include: { product: true },
  })

  const totalAmount = (fullSession.amount_total ?? 0) / 100

  // Upsert the MerchOrder (may already exist as PENDING)
  const existing = await prisma.merchOrder.findUnique({ where: { stripeSessionId: sessionId } })

  let order: any
  if (existing) {
    order = await prisma.merchOrder.update({
      where: { stripeSessionId: sessionId },
      data: {
        status: "PAID",
        stripePaymentIntentId: paymentIntentId,
        customerEmail,
        customerName,
        shippingAddress: JSON.stringify(shippingAddress),
        totalAmount,
      },
    })
  } else {
    order = await prisma.merchOrder.create({
      data: {
        stripeSessionId: sessionId,
        stripePaymentIntentId: paymentIntentId,
        customerEmail,
        customerName,
        shippingAddress: JSON.stringify(shippingAddress),
        totalAmount,
        currency: env.SHOP_CURRENCY,
        status: "PAID",
      },
    })
  }

  // Create order items
  if (cartItems.length > 0) {
    // Delete any pre-existing items (idempotency)
    await prisma.orderItem.deleteMany({ where: { orderId: order.id } })
    for (const ci of cartItems) {
      const variant = variants.find((v) => v.id === ci.variantId)
      if (!variant) continue
      await prisma.orderItem.create({
        data: {
          orderId: order.id,
          variantId: ci.variantId,
          quantity: ci.qty,
          unitPrice: variant.retailPrice,
          name: `${variant.product.title} — ${variant.name}`,
          size: variant.size,
          color: variant.color,
          imageUrl: variant.imageUrl,
        },
      })
    }
  }

  // Create Printful order if configured
  if (env.PRINTFUL_API_KEY && cartItems.length > 0 && shippingAddress.address) {
    try {
      const addr = shippingAddress.address as any
      const recipient = {
        name: customerName || customerEmail,
        address1: addr.line1 ?? "",
        address2: addr.line2 ?? undefined,
        city: addr.city ?? "",
        state_code: addr.state ?? "",
        country_code: addr.country ?? "US",
        zip: addr.postal_code ?? "",
        email: customerEmail,
      }

      const pfItems = cartItems
        .map((ci) => {
          const variant = variants.find((v) => v.id === ci.variantId)
          if (!variant) return null
          return {
            sync_variant_id: variant.printfulSyncVariantId,
            quantity: ci.qty,
            retail_price: variant.retailPrice.toFixed(2),
            name: variant.name,
          }
        })
        .filter(Boolean) as any[]

      const pfOrder = await printful.createOrder({
        external_id: order.id,
        recipient,
        items: pfItems,
        retail_costs: { currency: env.SHOP_CURRENCY },
      })

      await prisma.merchOrder.update({
        where: { id: order.id },
        data: {
          printfulOrderId: pfOrder.id,
          status: "FULFILLING",
        },
      })
    } catch (e) {
      // Log but don't fail the webhook — order is paid, Printful can be retried
      console.error("Printful order creation failed:", e)
    }
  }
}

async function handlePaymentFailed(paymentIntent: any) {
  // Find order by payment intent ID
  const order = await prisma.merchOrder.findFirst({
    where: { stripePaymentIntentId: paymentIntent.id },
  })
  if (order) {
    await prisma.merchOrder.update({
      where: { id: order.id },
      data: { status: "FAILED" },
    })
  }
}

// ── POST /shop/webhooks/printful ──────────────────────────────────────────────

shopRouter.post("/webhooks/printful", async (req, res, next) => {
  const sig = req.headers["x-printful-signature"] as string | undefined

  // Verify signature when secret is set
  if (env.PRINTFUL_WEBHOOK_SECRET && sig) {
    const rawBody = JSON.stringify(req.body)
    const valid = printful.verifyWebhook(rawBody, sig)
    if (!valid) return res.status(400).json({ error: "Invalid Printful webhook signature" })
  }

  const event = req.body as { type: string; data: any }

  try {
    if (event.type === "package_shipped") {
      const pfOrderId: number = event.data?.shipment?.order_id ?? event.data?.order?.id
      if (pfOrderId) {
        const shipment = event.data?.shipment ?? {}
        await prisma.merchOrder.updateMany({
          where: { printfulOrderId: pfOrderId },
          data: {
            status: "SHIPPED",
            trackingNumber: shipment.tracking_number ?? null,
            trackingUrl: shipment.tracking_url ?? null,
          },
        })
      }
    } else if (event.type === "order_updated" || event.type === "order_created") {
      const pfOrder = event.data?.order
      if (pfOrder?.id) {
        const statusMap: Record<string, string> = {
          draft: "FULFILLING",
          pending: "FULFILLING",
          inprocess: "FULFILLING",
          onhold: "FULFILLING",
          fulfilled: "SHIPPED",
          canceled: "CANCELED",
          archived: "CANCELED",
        }
        const newStatus = statusMap[pfOrder.status?.toLowerCase()] ?? null
        if (newStatus) {
          await prisma.merchOrder.updateMany({
            where: { printfulOrderId: pfOrder.id },
            data: { status: newStatus },
          })
        }
      }
    } else if (event.type === "package_returned") {
      const pfOrderId: number = event.data?.order?.id
      if (pfOrderId) {
        await prisma.merchOrder.updateMany({
          where: { printfulOrderId: pfOrderId },
          data: { status: "CANCELED" },
        })
      }
    }

    res.json({ received: true })
  } catch (err) {
    next(err)
  }
})
