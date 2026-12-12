---
last_mapped_commit: e069483584f592342395b207bb30cb3047cc7864
last_mapped_at: 2026-12-12
---
# External Integrations

**Analysis Date:** 2026-12-12

## APIs & External Services

**Newsletter / Publishing (planned, not wired):**
- Substack — intended subscription channel. Currently a placeholder: `src/data/site.js` exports `substack: 'https://orgaoaurora.substack.com'` with flag `substackReal: false` (pages render a "[amostra]" warning when false). Outbound links only (`src/pages/index.astro` social cells, `src/layouts/Gazeta.astro` ticker line); no Substack API/RSS client exists yet.
  - SDK/Client: none
  - Auth: none

**Reference links (outbound, static):**
- Wikipedia (pt) — six reference figures link out from the home rotator (`src/pages/index.astro`: Pessoa, Camões, Marinetti, Jünger, Deleuze, Nietzsche). Plain `<a href>`, no API.

## Data Storage

**Databases:**
- None. All content is hardcoded in `src/data/site.js` (exported `posts` array). Static prerendering via `getStaticPaths()` in `src/pages/publicacoes/[slug].astro`.

**File Storage:**
- Local filesystem only — images in `src/assets/img/` (processed by Astro) and `public/` (copied verbatim). No cloud storage.

**Caching:**
- None (GitHub Pages CDN handles delivery)

## Authentication & Identity

**Auth Provider:**
- None. Fully public static site; no login, no user accounts, no auth anywhere in `src/`.

## Monitoring & Observability

**Error Tracking:**
- None

**Logs:**
- None — pure static output; the only client JS is inline in `src/layouts/Gazeta.astro` (nav focus trap, marquee pause, rotator, countdown, sample-form handler). No telemetry, no analytics scripts.

## CI/CD & Deployment

**Hosting:**
- GitHub Pages — repo `auroraart35-del/Aurora` (remote in `.git`), served at `https://auroraart35-del.github.io/Aurora/` with base path `/Aurora/`

**CI Pipeline:**
- GitHub Actions — `.github/workflows/deploy.yml`: on push to `main` (+ manual dispatch) → `npm ci` → `npm run build` with `ASTRO_BASE: /Aurora/` → `actions/upload-pages-artifact@v3` → `actions/deploy-pages@v4`. Node 22. No test/lint steps in CI.

## Environment Configuration

**Required env vars:**
- `ASTRO_BASE` — base path for the build; read in `astro.config.mjs` (`process.env.ASTRO_BASE ?? '/Aurora/'`), set to `/Aurora/` in `.github/workflows/deploy.yml`. The only env var the repo uses.

**Secrets location:**
- None. No `.env` or credential files exist (verified 2026-12-12); `.gitignore` excludes `.env`/`.env.production` should they ever appear.

## Webhooks & Callbacks

**Incoming:**
- None — static site, no server endpoints.

**Outgoing:**
- None — no network calls at runtime. The subscribe form (`#subscribe-form` in `src/pages/publicacoes.astro`) is intentionally backend-less: its handler in `src/layouts/Gazeta.astro` calls `e.preventDefault()` and shows an honest "sample form" notice instead of submitting anywhere.

---

*Integration audit: 2026-12-12*
