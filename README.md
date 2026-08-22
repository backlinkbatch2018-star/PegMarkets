# PEG Markets

**Pinpoint the setup. Read the market.**

PEG Markets is an AI-powered market-intelligence platform for individual traders. Enter a US ticker and receive a visual research brief covering trend structure, momentum, relative strength, volume, volatility, market regime, setup quality, risk and scenario analysis — built from real market data, scored deterministically, and interpreted in calibrated language.

Production: https://pegmarkets.com

---

## What it does

| Route | Purpose |
|---|---|
| `/` | Editorial homepage with the ticker analyzer (sign-in required to run an analysis) |
| `/analyze/[symbol]` | The brief: PEG Score, Market Regime, Market Terrain, price chart, The Read, Signal Matrix, Scenario Map, supports/risks, Under the Surface |
| `/pulse` | Market Pulse — regime across SPY/QQQ/IWM, AI market read, ranked tracked universe |
| `/compare` | Side-by-side terrain profiles + comparison matrix (2 symbols free, 4 on Pro) |
| `/pricing` | Free / Pro / Desk |
| `/method` | Methodology — every value labelled CALCULATED / CLASSIFIED / AI INTERPRETED |
| `/s/[id]` | Public share page; `/s/[id]/image` renders a 1200×675 share graphic |
| `/watchlist`, `/history`, `/history/[id]`, `/alerts` | Authenticated workspace |
| `/disclaimer`, `/privacy`, `/terms` | Legal |

## Architecture

```
src/
  app/                    Next.js App Router pages, route handlers, OG images, sitemap/robots
  components/
    analysis/             StockHeader, PEGScore, MarketRegime, MarketTerrain, AIRead, SignalMatrix,
                          ScenarioMap, SupportsRisks, UnderTheSurface, ShareAnalysis, UsageMeter,
                          TickerSearch, AnalysisLoading, AnalysisState, AnalysisView
    charts/PriceChart     Recharts price + volume + MA overlays
    compare/, pulse/, marketing/, account/, layout/, brand/, ui/
  lib/
    market-data/          MarketDataProvider interface + Yahoo implementation, TTL cache, symbol validation
    quant/                Deterministic indicators, classifications, PEG Score, market regime, formatting
    ai/                   OpenAI Responses API (structured output), sanitizer, schemas
    analysis/             Orchestration: computeQuant → analyzeSymbol (AI read with deterministic fallback)
    usage/                Signed anonymous cookie, rolling 24h limiter, throttle, subject/plan resolution
    db/                   Drizzle schema + Postgres client (optional)
    share/, account/, og/ Share snapshots, account services, share-card renderer
  config/                 site, nav, limits, tracked universe
scripts/                  generate-brand-assets.ts, generate-logo.ts, capture-orynth.ts, render-orynth-hero.ts
drizzle/                  SQL migrations
orynth-assets/            Listing hero + screenshots
```

**Data flow:** `TICKER → provider (quote + 2y daily bars + SPY/QQQ/IWM) → quant engine (indicators, classifications, PEG Score, regime) → AI read (structured JSON from supplied facts only) → editorial brief`.

If OpenAI is unavailable the brief still renders with a deterministic, value-templated read. If the database is not configured, anonymous analysis keeps working with in-memory usage accounting.

### PEG Score

0–100 weighted classification of alignment between observable conditions (not a forecast):
Trend 30% · Momentum 20% · Relative Strength 20% · Volume 10% · Volatility 10% · Market Regime 10%.
Bands: 85–100 Exceptional · 70–84 Strong · 55–69 Constructive · 40–54 Mixed · 25–39 Weakening · 0–24 Defensive.
See `src/lib/quant/score.ts` and `/method`.

## Installation

```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev
```

Requires Node 20+.

## Environment

| Variable | Required | Notes |
|---|---|---|
| `OPENAI_API_KEY` | for AI read + asset generation | Server-side only. Without it, deterministic reads render. |
| `OPENAI_MODEL` | no | Default `gpt-5.4-mini` (Responses API, strict JSON schema) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | for auth | Clerk app. Sign-in/up URLs are in `.env.example`. |
| `DATABASE_URL` | for history/watchlists/alerts/shared links persistence | Supabase Postgres. Use the **pooler** URL (`aws-0-<region>.pooler.supabase.com:6543`, user `postgres.<ref>`) — direct `db.*` hosts are IPv6-only. |
| `ANON_COOKIE_SECRET` | recommended in prod | HMAC key for the anonymous usage cookie (falls back to `CLERK_SECRET_KEY`) |
| `MARKET_DATA_PROVIDER` | no | `yahoo` (default). Add Polygon/Finnhub/Twelve Data in `src/lib/market-data/index.ts`. |
| `NEXT_PUBLIC_APP_URL` | yes | `https://pegmarkets.com` in production |

Never commit `.env.local`.

## OpenAI

- The Read, Scenario Map and supports/risks use `openai.responses.create` with `text.format = json_schema (strict)`; output is validated with Zod and sanitized (no "buy/sell/guaranteed/will rise" language, no markup).
- The model receives only computed values — never raw price arrays, news or fundamentals.
- Brand artwork: `npm run assets` (`scripts/generate-brand-assets.ts`, gpt-image-2 → WebP in `public/art`). Logo candidates: `npx tsx scripts/generate-logo.ts`.

## Clerk

Created with `clerk init`. Google + email sign-in are configured in the Clerk dashboard (User & Authentication → Social connections). All Clerk UI is themed via `src/lib/clerk-appearance.ts`; branding badges are hidden in `globals.css`. Auth is only required for watchlist, history, alerts and subscriptions.

## Market data

`yahoo-finance2` (server-side, no credentials). Quotes are cached 60 s, history 15 min, benchmark context 10 min. Every brief displays its timestamp and "Data may be delayed". Values that cannot be computed render as **Unavailable** — never NaN or placeholders.

## Database

Drizzle ORM + Postgres. Tables: `users`, `subscriptions`, `analyses`, `shared_analyses`, `watchlists`, `watchlist_items`, `usage_records`, `alerts`.

```bash
npm run db:generate   # create migration from schema
npx drizzle-kit migrate   # apply (uses DATABASE_URL)
```

## Billing

Plans and limits live in `src/config/site.ts` and `src/lib/usage/limiter.ts`; the `subscriptions` table stores plan/status with a provider reference. Stripe checkout/webhooks are **not** wired in this build — the Pro/Desk CTAs route to sign-up and plans are activated by setting `subscriptions.plan` (see Known limitations).

## Testing & quality

```bash
npm run lint        # eslint
npm run typecheck   # tsc --noEmit
npm test            # vitest — SMA, ROC, RSI, ATR, RS, volatility, drawdown, PEG Score bands, regime, null handling
npm run build       # production build
```

## Orynth assets

`orynth-assets/` contains the hero and screenshot set. Regenerate with `scripts/capture-orynth.ts` (needs `playwright`) against a running build; the hero is rendered by `/api/orynth-hero`.

## Deployment (Cloudflare Workers — primary)

The app ships with the OpenNext Cloudflare adapter (`open-next.config.ts`, `wrangler.jsonc`). Middleware runs on the edge runtime (`src/middleware.ts`) and OG fonts/background are embedded (`src/lib/og/embedded.ts`, regenerate with `npx tsx scripts/embed-og-assets.ts`).

Two workers keep the app inside the free-plan 3 MiB limit:

| Worker | Source | Purpose |
|---|---|---|
| `pegmarkets` | repo root (`wrangler.jsonc`) | The Next.js app via OpenNext (~2.5 MiB compressed) |
| `pegmarkets-og` | `workers/og` | Share/OpenGraph PNG renderer (satori + resvg). Called through the `OG` service binding; locally via `OG_WORKER_URL` |

Deploy order: `cd workers/og && npm i && npx wrangler deploy`, then from the root `npx opennextjs-cloudflare build && npx opennextjs-cloudflare deploy`. On Workers Builds the root `postinstall` compiles the worker automatically (guarded by `WORKERS_CI`), so the deploy command can stay `npx wrangler deploy`.

Secrets (`npx wrangler secret put <NAME>`): `OPENAI_API_KEY`, `CLERK_SECRET_KEY`, `DATABASE_URL`, `ANON_COOKIE_SECRET`. Public `NEXT_PUBLIC_*` values are inlined at build time. Traffic for `pegmarkets.com/*` and `www.pegmarkets.com/*` is attached via zone routes (existing proxied DNS records are kept).

Add variables/secrets in the Worker settings: `OPENAI_API_KEY`, `CLERK_SECRET_KEY`, `DATABASE_URL` (pooler URL), `ANON_COOKIE_SECRET` as **secrets**; `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `NEXT_PUBLIC_CLERK_*_URL`, `NEXT_PUBLIC_APP_URL=https://pegmarkets.com` as **build-time variables** (NEXT_PUBLIC values are inlined at build). The custom domain route for pegmarkets.com is declared in `wrangler.jsonc`.

Local check: `npm run preview:cf` (builds the worker and serves it with wrangler).

## Deployment (Vercel — alternative)

1. Import the repo, framework preset Next.js.
2. Add the environment variables above (production Clerk keys, pooler `DATABASE_URL`, `OPENAI_API_KEY`, `NEXT_PUBLIC_APP_URL=https://pegmarkets.com`, `ANON_COOKIE_SECRET`).
3. Add `pegmarkets.com` as the domain; point DNS at Vercel.
4. In Clerk, create a production instance for `pegmarkets.com` and swap keys.
5. Run the migration against the production database.

No server filesystem writes; all artwork is static in `public/`. Fonts used by OG images are bundled in `src/assets/fonts`.

## Known limitations

- Market data comes from a free, possibly-delayed source; swap in a licensed provider for production-grade latency.
- Alert rules are persisted and modelled, but no notification delivery (email/push) or scheduled evaluation worker is included.
- Stripe billing is not integrated; plan upgrades require a subscription row.
- Scanner, CSV export and morning brief (Desk features) are defined in pricing but not yet implemented as routes.
- Share snapshots fall back to process memory when `DATABASE_URL` is unset (links then don't survive restarts).
- Historical PEG Scores are available only from saved analyses (no backfill).
