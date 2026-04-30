import crypto from "node:crypto"
import { env } from "./env.js"

// ── Config guard ──────────────────────────────────────────────────────────────

export class ConfigError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = "ConfigError"
  }
}

function assertConfigured() {
  if (!env.PRINTFUL_API_KEY) {
    throw new ConfigError("Printful not configured — set PRINTFUL_API_KEY in .env")
  }
}

// ── Typed interfaces ──────────────────────────────────────────────────────────

export interface PrintfulSyncVariant {
  id: number
  variant_id: number
  sync_product_id: number
  name: string
  synced: boolean
  variant_id_in_store: number
  retail_price: string | null
  sku: string
  currency: string
  product: {
    variant_id: number
    product_id: number
    image: string
    name: string
  }
  files: Array<{
    type: string
    preview_url: string | null
    thumbnail_url: string | null
  }>
  options: unknown[]
  main_category_id: number
  warehouse_product_variant_id: number | null
  size: string
  color: string
  availability_status: string
}

export interface PrintfulSyncProduct {
  id: number
  external_id: string
  name: string
  variants: number
  synced: number
  thumbnail_url: string | null
  is_ignored: boolean
}

export interface PrintfulSyncProductDetail {
  sync_product: PrintfulSyncProduct
  sync_variants: PrintfulSyncVariant[]
}

export interface PrintfulRecipient {
  name: string
  address1: string
  address2?: string
  city: string
  state_code: string
  country_code: string
  zip: string
  email?: string
  phone?: string
}

export interface PrintfulOrderItem {
  sync_variant_id: number
  quantity: number
  retail_price?: string
  name?: string
}

export interface PrintfulCreateOrderInput {
  external_id?: string
  recipient: PrintfulRecipient
  items: PrintfulOrderItem[]
  retail_costs?: {
    currency?: string
    subtotal?: string
    discount?: string
    shipping?: string
    tax?: string
  }
  gift?: { subject?: string; message?: string }
  confirm?: boolean
}

export interface PrintfulOrder {
  id: number
  external_id: string
  status: string
  shipping: string
  created: number
  updated: number
  recipient: PrintfulRecipient
  items: Array<{
    id: number
    external_id: string
    variant_id: number
    sync_variant_id: number
    quantity: number
    name: string
    status: string
    retail_price: string
    price: string
    sku: string
  }>
  retail_costs: {
    currency: string
    subtotal: string
    discount: string
    shipping: string
    tax: string
    total: string
  }
  shipments: Array<{
    id: number
    carrier: string
    service: string
    tracking_number: string | null
    tracking_url: string | null
    ship_date: string | null
    shipped_at: number | null
    reshipment: boolean
    items: unknown[]
  }>
}

export interface PrintfulWebhookEvent {
  type: string
  created: number
  retries: number
  store: number
  data: Record<string, unknown>
}

// ── API client ────────────────────────────────────────────────────────────────

const BASE = "https://api.printful.com"

async function pfetch<T>(path: string, init?: RequestInit): Promise<T> {
  assertConfigured()
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.PRINTFUL_API_KEY}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  })
  const json: any = await res.json()
  if (!res.ok) {
    throw new Error(
      `Printful API error ${res.status}: ${json?.result ?? JSON.stringify(json)}`
    )
  }
  return json.result as T
}

export const printful = {
  /** List all sync products in the store */
  async listSyncProducts(): Promise<PrintfulSyncProduct[]> {
    return pfetch<PrintfulSyncProduct[]>("/sync/products")
  },

  /** Get a single sync product with all its variants */
  async getSyncProduct(id: number): Promise<PrintfulSyncProductDetail> {
    return pfetch<PrintfulSyncProductDetail>(`/sync/products/${id}`)
  },

  /** Create an order (draft by default unless PRINTFUL_AUTOCONFIRM=true) */
  async createOrder(input: PrintfulCreateOrderInput): Promise<PrintfulOrder> {
    return pfetch<PrintfulOrder>("/orders", {
      method: "POST",
      body: JSON.stringify({
        ...input,
        confirm: input.confirm ?? env.PRINTFUL_AUTOCONFIRM,
      }),
    })
  },

  /** Confirm a draft order */
  async confirmOrder(id: number): Promise<PrintfulOrder> {
    return pfetch<PrintfulOrder>(`/orders/${id}/confirm`, { method: "POST" })
  },

  /** Cancel an order */
  async cancelOrder(id: number): Promise<PrintfulOrder> {
    return pfetch<PrintfulOrder>(`/orders/${id}`, { method: "DELETE" })
  },

  /** Fetch an order by Printful ID */
  async getOrder(id: number): Promise<PrintfulOrder> {
    return pfetch<PrintfulOrder>(`/orders/${id}`)
  },

  /**
   * Verify Printful webhook HMAC-SHA256 signature.
   * Returns true if valid, throws/returns false if not.
   */
  verifyWebhook(rawBody: Buffer | string, signatureHeader: string): boolean {
    if (!env.PRINTFUL_WEBHOOK_SECRET) return true // skip verification if no secret configured
    const body = typeof rawBody === "string" ? rawBody : rawBody.toString("utf8")
    const expected = crypto
      .createHmac("sha256", env.PRINTFUL_WEBHOOK_SECRET)
      .update(body)
      .digest("hex")
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader))
  },
}
