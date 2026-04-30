# Storefront Setup — CrazyFisher

Pick **one** of the three options below, then paste the URL into Admin → Shop Settings and toggle **isLive**.

---

## Option A — Fourthwall (recommended for streamers)

1. Go to **<https://fourthwall.com/sign-up>** and create a free creator account.
2. Verify your email, then in the dashboard click **“Start a shop.”**
3. Add products — Fourthwall has built-in print-on-demand hoodies, tees, mugs, mousepads, stickers, and beanies. Upload the CrazyFisher logo and apply it to each product using their mockup designer (the AI-generated PNGs from this app’s **Mockup** button can be used as visual reference for placement).
4. Set product prices. Fourthwall takes the base cost + their small fee — the rest is your margin.
5. Under **Settings → Shop URL**, pick a subdomain like `crazyfisher.fourthwall.com`, **or** connect your own domain.
6. Click **Publish** in the dashboard.
7. In this app, log into `/admin`, open **Shop Settings**, toggle `isLive = true`, paste `https://crazyfisher.fourthwall.com` into **Primary URL**, save.
8. Done — every merch card on the public site now links to Fourthwall, and the giant **Shop All Merch** CTA appears beneath the merch grid.

**Why pick this:** fastest path, free tier, built for streamers.

---

## Option B — Printful + Shopify (bigger catalog, more control)

1. Create a Shopify account at **<https://shopify.com>** (14-day free trial, then ~$29/month).
2. Pick a minimal dark theme (customised Dawn, or buy a gaming theme from the Shopify theme store).
3. Install the **Printful** app from the Shopify App Store (free).
4. In Printful, upload the CrazyFisher logo, design products from the 300+ blanks they offer, and push them to your Shopify store.
5. Set retail prices in Shopify (base cost + your margin).
6. Publish the Shopify store. Point a custom domain like `shop.crazyfisher.com` if you have one.
7. In this app’s `/admin` → **Shop Settings**, set **Primary URL** to your Shopify URL, toggle `isLive = true`, save.

**Why pick this:** biggest product range, most polish, custom domain, full Shopify analytics + apps.

---

## Option C — Printful Direct (bargain solo)

1. Go to **<https://www.printful.com/dashboard>**.
2. Enable the **Printful Storefront** feature (~$9/month).
3. Add products, get a URL like `crazyfisher.printful.me`.
4. Paste that URL into `/admin` → **Shop Settings** → toggle `isLive = true`.

**Why pick this:** cheapest, no Shopify subscription needed.

---

---

## Option 4 — Printful + Stripe (built-in)

This option runs the entire checkout flow inside the CrazyFisher API — no Shopify, no third-party cart. Printful handles fulfillment; Stripe handles payment. The admin syncs products from Printful, marks them public, and the `/shop` page on the site handles the rest.

### Graphics Builder (sub-feature of Option 4)

Instead of designing products inside Printful's dashboard and then syncing them back, the **Graphics Builder** lets you create products entirely from within the CrazyFisher admin — uploading artwork files and automatically creating the Printful sync product, all in one flow.

**Requirements:** Only `PRINTFUL_API_KEY` is needed (see Step 1 below). This is completely free — Printful only charges when an actual order is fulfilled. Zero inventory, zero stock, zero upfront cost.

**Supported templates:**

| Template | Blank | Placements | Sizes | Default Colors |
|---|---|---|---|---|
| T-Shirt | Bella+Canvas 3001 (catalog ID 71*) | Front, Back, Left Chest, Left Sleeve, Right Sleeve | S, M, L, XL, 2XL | Black, White |
| Hoodie | Gildan 18500 (catalog ID 146*) | Front, Back, Left Chest, Left Sleeve, Right Sleeve | S, M, L, XL, 2XL | Black |
| Snapback | Yupoong 6089M (catalog ID 92*) | Front Embroidery | One Size | Black |
| Sticker | Kiss-Cut Vinyl (catalog ID 358*) | Sticker Graphic | 3"×3", 4"×4", 5.5"×5.5" | White |

*\* Verify catalog IDs match your Printful account at <https://www.printful.com/dashboard/sync> — they are set as constants in `apps/api/src/routes/adminMerch.ts`.*

**The 4-step flow:**

1. Go to **Admin → Builder** in the sidebar.
2. **Pick a template** — choose T-Shirt, Hoodie, Snapback, or Sticker.
3. **Upload art per placement** — drag and drop PNG/JPG/SVG files (max 10 MB each) into the drop zones. Optional placements can be left empty. At least one placement is required.
4. **Choose variants** — check/uncheck the size × color grid.
5. **Review & price** — set the product name, retail price (suggested at 2.5× base cost), and currency, then click **Create Product**.

The product is created in Printful automatically and saved locally as a **draft** (`isPublished: false`). Go to **Admin → Merch** to review the mockup (Printful generates it automatically) and toggle it live.

**env var required:**

```env
PRINTFUL_API_KEY=sk_live_...          # Required for the builder to function
API_BASE_URL=https://YOUR_API_DOMAIN  # Required in production so Printful can fetch uploaded art
```

`API_BASE_URL` must be the internet-reachable URL of your API server so Printful can download the uploaded artwork file from your `/uploads` directory. In local development you can use a tunnel such as [ngrok](https://ngrok.com) or upload art via public URL instead.

### Step 1 — Create a Printful account

1. Sign up at <https://www.printful.com/signup>.
2. Create a store or use your existing one.
3. Design your products inside Printful's dashboard (upload CrazyFisher artwork, pick blanks, set sizes and colors).
4. Go to **Dashboard → Store → API** (or <https://www.printful.com/dashboard/store>) and click **Generate token** under the API section.
5. Copy the `sk_live_...` key — this is your `PRINTFUL_API_KEY`.
6. Note your numeric **Store ID** from the same page — this is `PRINTFUL_STORE_ID`.

### Step 2 — Configure Printful webhooks

1. In the Printful dashboard go to **Settings → Webhooks** (docs: <https://developers.printful.com/docs/v1/>).
2. Add a webhook URL: `https://YOUR_API_DOMAIN/api/shop/webhooks/printful`.
3. Enable events: `package_shipped`, `order_updated`, `package_returned`.
4. Save. Copy the webhook signing secret into `PRINTFUL_WEBHOOK_SECRET`.

### Step 3 — Create a Stripe account

1. Sign up at <https://stripe.com> (free).
2. Go to **Developers → API keys** (<https://dashboard.stripe.com/apikeys>).
3. Copy the **Publishable key** (`pk_live_...`) → `STRIPE_PUBLISHABLE_KEY`.
4. Copy the **Secret key** (`sk_live_...`) → `STRIPE_SECRET_KEY`.

### Step 4 — Configure Stripe webhooks

1. In Stripe dashboard go to **Developers → Webhooks → Add endpoint**.
2. Endpoint URL: `https://YOUR_API_DOMAIN/api/shop/webhooks/stripe`.
3. Select events: `checkout.session.completed`, `payment_intent.payment_failed`.
4. Save. Click **Reveal** on the signing secret → paste into `STRIPE_WEBHOOK_SECRET`.

### Step 5 — Set env vars and start

Paste these into your `.env` (root of the monorepo or `apps/api/.env`):

```env
PRINTFUL_API_KEY=sk_live_...
PRINTFUL_STORE_ID=123456
PRINTFUL_WEBHOOK_SECRET=your-printful-secret
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
SHOP_SUCCESS_URL=https://crazyfisher.com/shop/success?session_id={CHECKOUT_SESSION_ID}
SHOP_CANCEL_URL=https://crazyfisher.com/shop
```

Then:

```bash
npm run dev
```

### Step 6 — Sync products in Admin

1. Log into `/admin` → click **Printful** in the sidebar.
2. Click **Sync from Printful** — this fetches all your Sync Products and variants and saves them locally.
3. For each product, click **Edit** to adjust the public-facing price and title, then toggle the eye icon to **Publish** it.
4. Visit `/shop` on the public site — the products appear immediately.

### Orders flow

- Customer adds items to cart → Stripe Checkout opens with shipping collection.
- On payment, the API automatically creates a Printful order (draft by default).
- In Admin → Printful → Orders, click **Confirm Printful Order** when ready to send to production.
- Set `PRINTFUL_AUTOCONFIRM=true` in `.env` to skip the draft review step and send orders directly.
- Printful ships; the `package_shipped` webhook updates tracking in the order.
- Customer can check order status + tracking at `/shop/success?session_id=...`.

### Testing locally

Use the [Stripe CLI](https://stripe.com/docs/stripe-cli) to forward webhooks to your local server:

```bash
stripe listen --forward-to localhost:3001/api/shop/webhooks/stripe
```

The CLI prints a `whsec_...` signing secret — paste it into `STRIPE_WEBHOOK_SECRET` for local testing.

Test card: `4242 4242 4242 4242` · any future expiry · any CVC · any ZIP.

> **Note on shipping rates:** A single flat-rate "Standard Shipping $5.99" option is pre-configured. For dynamic Printful shipping rates, use the Printful API's `/shipping/rates` endpoint and pass rates into `stripe.checkout.sessions.create` — this is a deferred enhancement.

> **Note on tax:** `automatic_tax` is disabled. Enable it in `apps/api/src/lib/stripe.ts` once Stripe Tax is configured for your account.

---

## Which to pick?

| You want | Pick |
| --- | --- |
| **Fastest launch + best for streamers** | Fourthwall |
| **Most control + biggest range** | Printful + Shopify |
| **Bargain / solo** | Printful Direct |
| **Native checkout in this app** | Printful + Stripe (Option 4) |

---

## 📣 Marketing checklist for launch day

- [ ] Post a merch drop announcement on **FB Gaming**, **Twitch**, **YouTube Shorts**, and **IG Reels** within a 24 h window.
- [ ] Offer a launch-day discount code valid for 48 h (set in Fourthwall / Shopify).
- [ ] Pin an **ORDER NOW** post on every social profile.
- [ ] Add the shop URL to every stream overlay + panel.
- [ ] Update the email subscriber list — log into `/admin` → **Subscribers** → **CSV** → import into your email tool, send the launch announcement.
