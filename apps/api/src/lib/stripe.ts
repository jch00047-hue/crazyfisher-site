import Stripe from "stripe"
import { env } from "./env.js"
import { ConfigError } from "./printful.js"

// ── Types ────────────────────────────────────────────────────────────────────

export interface CartLine {
  variantId: string
  quantity: number
  name: string
  unitPrice: number  // in major currency units (e.g. 34.99)
  imageUrl?: string
}

// ── Client factory (lazy, so missing key → 503 not crash) ────────────────────

let _stripe: Stripe | null = null

function getStripe(): Stripe {
  if (!env.STRIPE_SECRET_KEY) {
    throw new ConfigError("Stripe not configured — set STRIPE_SECRET_KEY in .env")
  }
  if (!_stripe) {
    _stripe = new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: "2024-11-20.acacia" })
  }
  return _stripe
}

// ── Stripe helpers ────────────────────────────────────────────────────────────

const SHIPPING_COUNTRIES: Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[] =
  ["US", "CA", "GB", "AU", "MX", "DE", "FR", "NL", "SE", "NO", "DK", "FI", "BE", "AT", "CH"]

export const stripeLib = {
  /**
   * Create a Stripe Checkout Session for a cart of items.
   * Returns { url, sessionId }.
   */
  async createCheckoutSession({
    items,
    customerEmail,
    successUrl,
    cancelUrl,
    metadata,
  }: {
    items: CartLine[]
    customerEmail?: string
    successUrl: string
    cancelUrl: string
    metadata?: Record<string, string>
  }): Promise<{ url: string; sessionId: string }> {
    const stripe = getStripe()

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map((item) => ({
      price_data: {
        currency: env.SHOP_CURRENCY.toLowerCase(),
        product_data: {
          name: item.name,
          ...(item.imageUrl ? { images: [item.imageUrl] } : {}),
        },
        unit_amount: Math.round(item.unitPrice * 100), // cents
      },
      quantity: item.quantity,
    }))

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      success_url: successUrl,
      cancel_url: cancelUrl,
      ...(customerEmail ? { customer_email: customerEmail } : {}),
      shipping_address_collection: { allowed_countries: SHIPPING_COUNTRIES },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: { amount: 599, currency: env.SHOP_CURRENCY.toLowerCase() },
            display_name: "Standard Shipping",
            delivery_estimate: {
              minimum: { unit: "business_day", value: 5 },
              maximum: { unit: "business_day", value: 10 },
            },
          },
        },
      ],
      automatic_tax: { enabled: false },
      payment_intent_data: {
        metadata: {
          ...(metadata ?? {}),
          // Serialise cart variant IDs so we can re-hydrate on webhook
          cart: JSON.stringify(items.map((i) => ({ variantId: i.variantId, qty: i.quantity }))),
        },
      },
      metadata: metadata ?? {},
    })

    return { url: session.url!, sessionId: session.id }
  },

  /** Parse and verify an incoming Stripe webhook event */
  constructWebhookEvent(rawBody: Buffer, sig: string): Stripe.Event {
    if (!env.STRIPE_WEBHOOK_SECRET) {
      throw new ConfigError("STRIPE_WEBHOOK_SECRET not configured")
    }
    return getStripe().webhooks.constructEvent(rawBody, sig, env.STRIPE_WEBHOOK_SECRET)
  },

  /** Retrieve a completed checkout session with line_items expanded */
  async getSession(sessionId: string): Promise<Stripe.Checkout.Session> {
    return getStripe().checkout.sessions.retrieve(sessionId, {
      expand: ["line_items", "payment_intent"],
    })
  },
}
