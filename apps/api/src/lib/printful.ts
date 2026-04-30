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

// ── Catalog / Builder interfaces ─────────────────────────────────────────────

export interface PrintfulCatalogProduct {
  id: number
  main_category_id: number
  type: string
  type_name: string
  title: string
  brand: string | null
  model: string | null
  image: string
  variant_count: number
  currency: string
  is_discontinued: boolean
}

export interface PrintfulCatalogVariant {
  id: number
  product_id: number
  name: string
  size: string
  color: string
  color_code: string | null
  color_code2: string | null
  image: string
  price: string
  in_stock: boolean
}

export interface PrintfulCatalogProductDetail {
  product: PrintfulCatalogProduct
  variants: PrintfulCatalogVariant[]
}

export interface PrintfulUploadedFile {
  id: number
  type: string
  hash: string
  url: string | null
  filename: string
  mime_type: string
  size: number
  width: number
  height: number
  dpi: number | null
  status: string
  created: number
  thumbnail_url: string | null
  preview_url: string | null
  visible: boolean
}

export interface PrintfulSyncVariantInput {
  variant_id: number
  retail_price?: string
  files: Array<{
    placement: string
    id: number
  }>
  options?: unknown[]
}

export interface PrintfulCreateSyncProductInput {
  sync_product: {
    name: string
    thumbnail?: string
    external_id?: string
  }
  sync_variants: PrintfulSyncVariantInput[]
}

export interface PrintfulCreatedSyncProduct {
  sync_product: PrintfulSyncProduct
  sync_variants: PrintfulSyncVariant[]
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

  /** List catalog (blank) products */
  async listCatalogProducts(): Promise<PrintfulCatalogProduct[]> {
    return pfetch<PrintfulCatalogProduct[]>("/products")
  },

  /** Get catalog product detail including variants */
  async getCatalogProduct(productId: number): Promise<PrintfulCatalogProductDetail> {
    return pfetch<PrintfulCatalogProductDetail>(`/products/${productId}`)
  },

  /**
   * Upload an art file to Printful's file library by URL.
   * Returns the uploaded file record including id and thumbnail_url.
   */
  async uploadFileByUrl(url: string): Promise<PrintfulUploadedFile> {
    return pfetch<PrintfulUploadedFile>("/files", {
      method: "POST",
      body: JSON.stringify({ type: "default", url }),
    })
  },

  /**
   * Create a sync product in the store with variants and placement files.
   * This is the primary Graphics Builder action — no manual Printful dashboard work needed.
   */
  async createSyncProduct(
    input: PrintfulCreateSyncProductInput
  ): Promise<PrintfulCreatedSyncProduct> {
    return pfetch<PrintfulCreatedSyncProduct>("/store/products", {
      method: "POST",
      body: JSON.stringify(input),
    })
  },

  /**
   * Generate a mockup for a variant + placement files.
   * Mockups are also auto-generated by createSyncProduct, so this is
   * provided as a convenience stub — implement polling if needed.
   * @stub — returns the task_key for polling only
   */
  async generateMockup(
    _variantId: number,
    _placementUrls: Record<string, string>
  ): Promise<{ task_key: string }> {
    // Full implementation would POST to /mockup-generator/create-task and poll.
    // Auto-mockups from createSyncProduct cover the builder use-case.
    return { task_key: "" }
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
