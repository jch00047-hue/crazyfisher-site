# 🐟 CrazyFisher — Streamer Landing Page + Admin CMS

A toxic-green, dark-mode landing page for streamer **CrazyFisher** with a full admin panel where you (or the streamer) can edit every piece of content without touching code.

> One public landing page on `/`, a JWT-protected dashboard on `/admin`. Drop in your FB Gaming, Twitch, YouTube, Instagram links, edit your weekly schedule, manage merch, collect email subscribers, and flip the storefront live with a single toggle.

---

## ✨ Features

- React 18 + Vite + Tailwind + shadcn-style components, Unbounded + Outfit, custom skull-fish-skeleton SVG logo
- Express + Prisma API (SQLite for dev, Postgres for prod via `DATABASE_URL`)
- JWT access + refresh tokens, bcrypt password hashing, admin seeded from `.env`
- Multer file uploads to local `/uploads` or S3-compatible storage (Cloudflare R2/AWS) toggled by `STORAGE`
- Optional Gemini `gemini-2.5-flash-image` mockup generation for merch (graceful fallback when key is absent)
- **Merch shop** — Printful sync, Stripe Checkout, order tracking; `/shop` public storefront with Zustand cart + sessionStorage persistence ([setup guide](docs/SHOP_SETUP.md#option-4--printful--stripe-built-in))
- Public REST endpoints: profile, links, games, schedule, products, shop, subscriber signup
- Admin CRUD + drag-to-reorder games + CSV export of subscribers
- Vitest tests covering auth, subscriber idempotency, CRUD, shop-live toggle, and shop endpoints
- One-command Docker dev (`docker compose up`) and GitHub Actions CI

---

## 🚀 Quickstart

```bash
git clone https://github.com/<you>/crazyfisher-site.git
cd crazyfisher-site
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

- Public site: <http://localhost:5173>
- API: <http://localhost:3001/health>
- Admin: <http://localhost:5173/admin/login>
  Default credentials come from `.env`:
  - `ADMIN_EMAIL=owner@example.com`
  - `ADMIN_PASSWORD=ChangeThisOnFirstLogin!`
  Log in once, then change your password from **Settings**.

> SQLite is the default dev database (`file:./prisma/dev.db`). Switch to Postgres in production by changing `DATABASE_URL` and the `provider` line in `prisma/schema.prisma` to `postgresql`.

### One-command Docker

```bash
docker compose up --build
# api → http://localhost:3001
# web → http://localhost:5173
# pg  → localhost:5432  (user: crazyfisher / pass: crazyfisher)
```

---

## 🗂  Repo layout

```
apps/
  web/       Vite + React (public landing + /admin)
  api/       Express + Prisma
shared/      zod schemas shared by web + api
prisma/      schema.prisma (SQLite dev / Postgres prod)
docs/        SHOP_SETUP.md
.github/workflows/ci.yml
docker-compose.yml
```

---

## 🔐 Environment variables

See [`.env.example`](./.env.example).

| Var | What it does |
| --- | --- |
| `DATABASE_URL` | Prisma connection string. SQLite for dev, Postgres for prod. |
| `JWT_SECRET` / `JWT_REFRESH_SECRET` | **Change these.** Long random strings. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeds the first admin user on first run. |
| `STORAGE` | `local` or `s3`. |
| `S3_BUCKET` / `S3_REGION` / `S3_ACCESS_KEY` / `S3_SECRET_KEY` / `S3_PUBLIC_URL` | Required when `STORAGE=s3`. |
| `GEMINI_API_KEY` | Optional. Enables the “Generate mockup from logo” button. |
| `CORS_ORIGINS` | Comma-separated list. Add your Vercel domain in prod. |
| `VITE_API_URL` | The web app talks to this URL. |

---

## ☁️ Deploy

### Frontend → Vercel
1. Push this repo to GitHub.
2. In Vercel, **Import Project** → pick the repo.
3. **Root Directory:** `apps/web`. **Framework Preset:** Vite.
4. **Build Command:** `npm run build` · **Output Directory:** `dist`.
5. Set env var `VITE_API_URL` to your backend URL (e.g. the Railway URL from below).
6. Deploy. Hit `/` and `/admin/login` to verify.

### Backend + DB → Railway (or Render)
1. **New Project → Provision Postgres**. Copy the connection URL.
2. **+ New → Deploy from Repo** → pick `apps/api`. Set:
   - `DATABASE_URL` = the Postgres URL
   - `JWT_SECRET` / `JWT_REFRESH_SECRET` = long random strings
   - `ADMIN_EMAIL` + `ADMIN_PASSWORD`
   - `CORS_ORIGINS` = your Vercel domain
3. **Pre-deploy command:** `npx prisma migrate deploy && npx tsx prisma/seed.ts`
4. **Start command:** `npm start`
5. Switch the Prisma `provider` from `sqlite` to `postgresql` in `prisma/schema.prisma`, then commit + push.
6. Set `VITE_API_URL` in Vercel to the Railway URL.

> If you prefer Render, use a Web Service for `apps/api` and a Postgres add-on, with the same env vars.

---

## 🛠 Common tasks

### Change the logo
Log into `/admin` → **Settings** → upload a new logo (or edit `apps/web/src/components/Logo.tsx` for the inline SVG).

### Set the shop live
`/admin` → **Shop** → toggle “Shop is live”, paste your store URL into **Primary URL**, save.
The “Coming soon” ribbons disappear and every merch card links to the shop. A giant **Shop All Merch** CTA renders below.

### Change admin password
`/admin` → **Settings** → **Change password**.

### Generate a merch mockup
Set `GEMINI_API_KEY` in `.env`, then in **Merch** click the **Mockup** button on any product card.
Without a key, the API returns a branded placeholder so the UI keeps working.

---

## 🧪 Testing

```bash
npm test            # run all
npm test -w @crazyfisher/api
npm test -w @crazyfisher/web
```

Backend uses **vitest + supertest**, frontend uses **vitest + React Testing Library**. CI runs lint → typecheck → test on every PR.

---

## 📜 License

MIT — go build something.
