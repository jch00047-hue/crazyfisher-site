import { z } from "zod";

// ── Auth ────────────────────────────────────────────────────────────────────
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
export type LoginInput = z.infer<typeof loginSchema>;

// ── Profile ─────────────────────────────────────────────────────────────────
export const profileSchema = z.object({
  name: z.string().min(1).max(60),
  tagline: z.string().min(1).max(200),
  heroQuote: z.string().min(1).max(280),
  statPrimary: z.string().min(1).max(40),
  statVibe: z.string().min(1).max(40),
  statDrop: z.string().min(1).max(40),
  logoUrl: z.string().url().nullable().optional(),
  ogImageUrl: z.string().url().nullable().optional(),
});
export type ProfileInput = z.infer<typeof profileSchema>;

// ── Links ───────────────────────────────────────────────────────────────────
export const PLATFORMS = ["facebook", "twitch", "youtube", "instagram"] as const;
export const linkSchema = z.object({
  platform: z.enum(PLATFORMS),
  url: z.string().url(),
  order: z.number().int().nonnegative().default(0),
  liveOverride: z.boolean().default(false),
});
export type LinkInput = z.infer<typeof linkSchema>;

// ── Games ───────────────────────────────────────────────────────────────────
export const gameSchema = z.object({
  name: z.string().min(1).max(60),
  tag: z.string().min(1).max(40),
  order: z.number().int().nonnegative().default(0),
});
export type GameInput = z.infer<typeof gameSchema>;

// ── Schedule ────────────────────────────────────────────────────────────────
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export const scheduleSchema = z.object({
  day: z.enum(DAYS),
  time: z.string().min(1).max(40),
  label: z.string().min(1).max(80),
  live: z.boolean().default(true),
});
export type ScheduleInput = z.infer<typeof scheduleSchema>;

// ── Products ────────────────────────────────────────────────────────────────
export const PRODUCT_CATEGORIES = [
  "hoodie",
  "tee",
  "cap",
  "mousepad",
  "beanie",
  "sticker",
  "other",
] as const;
export const productSchema = z.object({
  name: z.string().min(1).max(80),
  category: z.enum(PRODUCT_CATEGORIES),
  imageUrl: z.string().min(1),
  price: z.number().nonnegative().nullable().optional(),
  productUrl: z.string().url().nullable().optional(),
  order: z.number().int().nonnegative().default(0),
  inStock: z.boolean().default(true),
});
export type ProductInput = z.infer<typeof productSchema>;

// ── Shop ────────────────────────────────────────────────────────────────────
export const shopSettingsSchema = z.object({
  isLive: z.boolean().default(false),
  primaryUrl: z.string().url().nullable().optional(),
  ctaLabel: z.string().min(1).max(40).default("Shop All Merch"),
});
export type ShopSettingsInput = z.infer<typeof shopSettingsSchema>;

// ── Subscribers ─────────────────────────────────────────────────────────────
export const subscriberSchema = z.object({
  email: z.string().email(),
  source: z.string().max(60).optional(),
});
export type SubscriberInput = z.infer<typeof subscriberSchema>;

// ── Mockup generation ───────────────────────────────────────────────────────
export const generateMockupSchema = z.object({
  productType: z.enum(PRODUCT_CATEGORIES),
  logoUrl: z.string().min(1),
});
export type GenerateMockupInput = z.infer<typeof generateMockupSchema>;

// ── Password change ─────────────────────────────────────────────────────────
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(8),
  newPassword: z.string().min(8).max(120),
});
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

// ── Merch shop ───────────────────────────────────────────────────────────────

export const ORDER_STATUSES = [
  "PENDING",
  "PAID",
  "FULFILLING",
  "SHIPPED",
  "DELIVERED",
  "CANCELED",
  "FAILED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const cartItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(99),
});
export type CartItem = z.infer<typeof cartItemSchema>;

export const checkoutRequestSchema = z.object({
  items: z.array(cartItemSchema).min(1).max(50),
  customerEmail: z.string().email().optional(),
});
export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;

export const updateMerchProductSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  basePrice: z.number().nonnegative().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});
export type UpdateMerchProductInput = z.infer<typeof updateMerchProductSchema>;

// ── Graphics Builder ───────────────────────────────────────────────────────────────────

export const BUILDER_TEMPLATE_IDS = ["tshirt", "hoodie", "snapback", "sticker"] as const;
export type BuilderTemplateId = (typeof BUILDER_TEMPLATE_IDS)[number];

export const placementFileSchema = z.object({
  fileId: z.number().int().positive(),
  localUrl: z.string().min(1),
});
export type PlacementFile = z.infer<typeof placementFileSchema>;

export const builderVariantSchema = z.object({
  size: z.string().min(1),
  color: z.string().min(1),
  catalogVariantId: z.number().int().positive(),
  retailPrice: z.number().nonnegative().optional(),
});
export type BuilderVariant = z.infer<typeof builderVariantSchema>;

export const createBuilderProductSchema = z.object({
  templateId: z.enum(BUILDER_TEMPLATE_IDS),
  productName: z.string().min(1).max(200),
  retailPrice: z.number().nonnegative(),
  currency: z.string().min(1).max(10).default("USD"),
  placements: z
    .object({
      front: placementFileSchema.optional(),
      back: placementFileSchema.optional(),
      left_chest: placementFileSchema.optional(),
      sleeve_left: placementFileSchema.optional(),
      sleeve_right: placementFileSchema.optional(),
      embroidery_front: placementFileSchema.optional(),
      default: placementFileSchema.optional(),
    })
    .refine(
      (p) => Object.values(p).some(Boolean),
      { message: "At least one placement file is required" }
    ),
  variants: z.array(builderVariantSchema).min(1),
});
export type CreateBuilderProductInput = z.infer<typeof createBuilderProductSchema>;
