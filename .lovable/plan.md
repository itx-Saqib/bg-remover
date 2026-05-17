
# SnapCut AI — Phase 1 Build Plan

A realistic, deployable MVP. Admin panel, blog, public API platform, and analytics are deferred (architecture stays open for them).

## Scope this phase

**In:** Landing, Auth (email + Google), Upload workspace with real AI removal, Result preview/download, User dashboard (history + credits), Pricing + Razorpay checkout UI, Account settings, 404 / error pages.

**Out (later phases):** Admin panel, Blog, Public API platform, Advanced analytics, Team features.

## Important conflict to resolve

You asked for "real AI removal — no mocks" but also "decide AI provider later." Compromise: I'll build the full pipeline against **Remove.bg** (most popular, simple REST). When you add the `REMOVE_BG_API_KEY` secret, it works end‑to‑end. Until then, the pipeline returns a clear "Add your Remove.bg key" error — no fake results. Swapping to ClipDrop/Photoroom later = changing one n8n node.

## Architecture

```text
Browser (React + Vite + TS)
   │  signed upload  →  Cloudinary (temp, 24h auto-delete)
   │  POST webhook   →  n8n Cloud
   │                     ├─ validate payload + JWT
   │                     ├─ download from Cloudinary
   │                     ├─ POST to Remove.bg
   │                     ├─ upload result → Cloudinary
   │                     ├─ insert row → Supabase (uploads)
   │                     └─ return { resultUrl }
   │  ← result URL
   └─ render preview + download
```

Supabase is used for **Auth + Postgres only** (per your "keep n8n + Cloudinary + Razorpay" choice). No Lovable Cloud server functions — all server work happens in n8n.

## Tech stack (locked)

React 18 + Vite + TS, TanStack Router (file-based, already scaffolded), Tailwind + ShadCN, Zustand (client UI state), TanStack Query (server state), React Hook Form + Zod, Framer Motion (sparingly), Supabase JS, Cloudinary unsigned upload widget, Razorpay Checkout.js.

## Design system (from your logo)

Dark futuristic SaaS. Tokens added to `src/styles.css` in **oklch** equivalents of your hex palette:

- bg `#020617`, surface `#0B1120`, card `#111827`
- primary `#00A6FF`, secondary `#B14DFF`, accent `#35E0FF`, highlight `#FF4FD8`
- gradients: `--gradient-brand` (blue→purple), `--gradient-cta` (cyan→purple), `--gradient-glow` radial
- text `#F8FAFC` / muted `#94A3B8`, success/error tokens
- Inter (body) + Poppins (display), rounded 14–18px, glassmorphism cards, neon hover glow

Logo copied to `src/assets/logo.png` and used in navbar + footer + favicon.

## Route map (TanStack file-based)

```text
src/routes/
  __root.tsx                       (providers, nav, footer)
  index.tsx                        landing
  features.tsx
  pricing.tsx
  faq.tsx
  about.tsx
  contact.tsx
  privacy.tsx
  terms.tsx
  login.tsx
  register.tsx
  forgot-password.tsx
  reset-password.tsx
  _authenticated.tsx               (beforeLoad guard)
  _authenticated/dashboard.tsx
  _authenticated/workspace.tsx     (upload + preview)
  _authenticated/history.tsx
  _authenticated/billing.tsx
  _authenticated/credits.tsx
  _authenticated/settings.tsx
```

Each public route gets its own `head()` (title, description, og:*). Sitemap + robots.txt in `public/`.

## Database (Supabase, via migrations)

Tables with RLS (`auth.uid()` scoped), timestamps, indexes:

- `profiles` (id→auth.users, full_name, avatar_url, plan, credits_remaining, daily_count, daily_reset_at)
- `uploads` (id, user_id, original_url, result_url, status, bytes, width, height, created_at, expires_at)
- `subscriptions` (id, user_id, plan, status, razorpay_sub_id, current_period_end)
- `transactions` (id, user_id, amount, currency, razorpay_payment_id, status, credits_added, created_at)
- `credit_packs` (catalog: id, name, credits, price_inr) — seeded
- `webhook_events` (id, source, event_id unique, payload, processed_at) — idempotency

Trigger: on `auth.users` insert → create `profiles` row with free plan (5/day).

## n8n workflows (JSON delivered in `/n8n/`)

1. **process-image.json** — Webhook → verify Supabase JWT → check quota → download from Cloudinary → Remove.bg → upload result → insert `uploads` → decrement credits → return JSON.
2. **razorpay-webhook.json** — Webhook → HMAC verify → upsert `transactions` / `subscriptions` → credit user → idempotency via `webhook_events`.
3. **cleanup-daily.json** — Cron 02:00 UTC → delete Cloudinary assets where `expires_at < now()` → soft-delete `uploads` rows → reset `daily_count`.

Secrets needed (you'll add via Lovable secrets and copy into n8n env): `SUPABASE_SERVICE_ROLE_KEY`, `CLOUDINARY_API_KEY/SECRET/CLOUD_NAME`, `REMOVE_BG_API_KEY`, `RAZORPAY_KEY_ID/SECRET/WEBHOOK_SECRET`, `N8N_WEBHOOK_SECRET`.

## Folder structure

```text
src/
  assets/            logo, gradients
  components/        ui/ (shadcn), brand/ (Logo, GradientButton, GlowCard), marketing/, workspace/
  features/
    auth/            hooks, forms, supabase client
    upload/          dropzone, cloudinary client, n8n client, store (zustand)
    billing/         razorpay client, plan cards
    dashboard/       stat cards, history table
  lib/               supabase.ts, cloudinary.ts, n8n.ts, razorpay.ts, env.ts, seo.ts
  hooks/
  stores/            uiStore, uploadStore
  routes/            (above)
n8n/                 *.json workflows
supabase/migrations/ schema + RLS
```

## Build order (single pass, this turn)

1. Design tokens + base layout (nav, footer, gradient/glow primitives).
2. Landing page (hero with upload demo, features, before/after slider, pricing teaser, FAQ, CTA, footer).
3. Public pages stubs with proper SEO heads.
4. Supabase auth (email/password + Google) + protected layout.
5. Workspace: Cloudinary unsigned upload → call n8n webhook → poll/await → show result with download.
6. Dashboard, history, billing/credits UI (Razorpay checkout client-side; server verification lives in n8n).
7. Settings + 404/error pages.
8. Migrations + RLS + seed `credit_packs`.
9. n8n workflow JSON files + README + deploy guide.

## What you'll need to provide (after I build)

I'll request these via the secrets prompt at the right step — don't paste them in chat:

- `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (auto from Lovable Cloud if enabled; otherwise from your Supabase project)
- `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET` (unsigned)
- `VITE_N8N_WEBHOOK_URL`
- `VITE_RAZORPAY_KEY_ID`
- Inside n8n: `REMOVE_BG_API_KEY`, Cloudinary admin keys, Razorpay secret + webhook secret, Supabase service role

## Acceptance criteria

- Lighthouse ≥90 on landing (mobile)
- New user can sign up, upload a JPG/PNG ≤10MB, get a transparent PNG back, download it
- Quota enforced (5/day free), error states for over-quota and provider failures
- All protected routes redirect to `/login` with redirect-back
- RLS verified: user can only read their own uploads
- No mock results — pipeline returns a real error if `REMOVE_BG_API_KEY` is missing

## Out of scope (Phase 2+)

Admin dashboard, public API + keys, blog, advanced analytics, team seats, light mode polish, i18n.

---

Approve to start building. I'll request the Supabase + Cloudinary + n8n config one batch at a time as each layer is ready, so you're never blocked guessing what to paste.
