---
last_mapped_commit: f0d2c5f27964a96f4cd3c0f6c5f42586c8190586
last_mapped_at: 2026-12-12
---
# External Integrations

**Analysis Date:** 2026-12-12

## APIs & External Services

**Content ingestion (build-time, CI-side):**
- Substack RSS feed — `https://orgaoaurora.substack.com/feed` — the site's only data-feed integration. Fetched by `scripts/substack.mjs` during GitHub Actions, parsed with `fast-xml-parser`, sanitized with `sanitize-html`, and accumulated into `src/data/substack.json`.
  - Client: native `fetch` (no SDK), `AbortSignal.timeout(30000)`, browser-like `User-Agent: Mozilla/5.0`
  - Auth: none (public RSS)
  - Resilience: Substack 403s GitHub's servers, so the script falls back to a CORS proxy — `https://api.allorigins.win/raw?url=<encoded feed>` (source list in `scripts/substack.mjs`, constant `fontes`). On total failure it emits a `::warning::` annotation and exits 0, keeping previously committed texts.
  - Dedupe/merge: items keyed by slug derived from `i.link` pathname; merged into the existing JSON via a `Map` keyed on `id`; output sorted newest-first.
- `substackcdn.com` / `substack-post-media.s3.amazonaws.com` — image URLs hotlinked inside stored post HTML in `src/data/substack.json` (rendered by `<Fragment set:html={p.html} />` in `src/pages/publicacoes/[slug].astro`). Not fetched by the build; loaded by the reader's browser.

**Outbound links (no code integration — plain `<a href>`):**
- Substack subscription: `https://orgaoaurora.substack.com/subscribe` (`src/pages/index.astro:137`, form action in `src/pages/publicacoes.astro:27`); profile link with UTM in `src/pages/index.astro:48`
- X/Twitter: `https://x.com/orgaoaurora` (`src/pages/index.astro:51`)
- Wikipedia (pt) reference links for the "references" rotator (`src/pages/index.astro:15-20`)
- Editorial links stored in `src/data/indicacoes.json` (Spotify, Letterboxd, Amazon) — rendered as plain links on the home page

## Data Storage

**Databases:**
- None. Zero-runtime-content architecture: all content is committed JSON/JS read at build time.
  - `src/data/site.js` — single swap point for site config + post feed (samples vs. real Substack posts)
  - `src/data/substack.json` — fetched posts, committed to git by CI
  - `src/data/indicacoes.json` — weekly picks ("Indicações da semana")

**File Storage:**
- Local filesystem only, tracked in git:
  - `public/uploads/` — media directory (currently tracked: cover images for `indicacoes`); served at `/uploads` per `.pages.yml` media mapping
  - `src/assets/img/` — build-processed images (imported in `src/pages/*.astro`, hashed by Astro)
  - `src/styles/fonts/` — self-hosted `.woff2` fonts (Arimo, Archivo Black); no font CDN
  - `dist/` — build output, gitignored, produced only in CI

**Caching:**
- None (static site; no service worker, no HTTP caching layer beyond GitHub Pages defaults)

## Authentication & Identity

**Auth Provider:**
- None. Fully static public site; no login, no user accounts, no API tokens in app code.
- CI identity: GitHub Actions bot (`github-actions[bot]`, `41898282+github-actions[bot]@users.noreply.github.com`) commits `src/data/substack.json` back to `main` using the implicit `GITHUB_TOKEN` granted by `permissions: contents: write` in `.github/workflows/deploy.yml`.

## CMS

**Config present, UI not built:**
- `.pages.yml` (repo root) — Pages CMS–format config: media `public/uploads` → `/uploads`; one file collection `indicacoes` → `src/data/indicacoes.json` (fields: semana, data, itens[tipo, titulo, autor, link, capa]).
- No admin interface exists in the site source — there is no `/admin` route under `src/pages/`. Any CMS UI (e.g. a planned Phase 4) is future work, not current state.

## Monitoring & Observability

**Error Tracking:**
- None (no Sentry/Plausible/etc.; no analytics of any kind — zero third-party scripts in `src/`)

**Logs:**
- GitHub Actions run logs only. The ingestion script signals failure via workflow annotations (`::warning::` in `scripts/substack.mjs`) rather than failing the build — the site keeps its previous texts when the feed is unreachable.

## CI/CD & Deployment

**Hosting:**
- GitHub Pages project site: `https://auroraart35-del.github.io/Aurora/` (repo `auroraart35-del/Aurora`, branch `main`). Base path `/Aurora/` — set via `ASTRO_BASE` env in CI and defaulted in `astro.config.mjs`.

**CI Pipeline:**
- GitHub Actions — `.github/workflows/deploy.yml`, single workflow, two jobs (`build` → `deploy`):
  - Triggers: push to `main`, `workflow_dispatch`, and `schedule: cron '17 */6 * * *'` (every 6 hours — re-polls the Substack feed on a timer)
  - `build` job: checkout → setup-node 22 → `npm ci` → `node scripts/substack.mjs` → commit+push `src/data/substack.json` if changed → `ASTRO_BASE=/Aurora/ npm run build` → `actions/upload-pages-artifact@v3`
  - `deploy` job: `actions/deploy-pages@v4` against the `github-pages` environment
  - Concurrency group `pages`, `cancel-in-progress: false`
- No lint/test/format steps in CI (no tooling configured in the repo either).

## Environment Configuration

**Required env vars:**
- `ASTRO_BASE` — base path (`/Aurora/`); defaulted in `astro.config.mjs`, set explicitly by CI. This is the only env var the build reads.

**Secrets location:**
- No `.env` files exist (`.gitignore` reserves patterns `.env` / `.env.production`; none present). No secrets in the repo. CI uses the implicit `GITHUB_TOKEN` only.

## Webhooks & Callbacks

**Incoming:**
- None (static site; no server, no endpoints)

**Outgoing:**
- None (no API calls from the deployed site; the only outbound HTTP is the CI-side RSS fetch described above)

---

*Integration audit: 2026-12-12*
