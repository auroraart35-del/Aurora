---
last_mapped_commit: 3af28a7349d33f2f08688bc94f7d07385615dabc
last_mapped_at: 2026-12-14
---
# External Integrations

**Analysis Date:** 2026-12-13

## APIs & External Services

**Content ingestion (build-time, CI-side):**
- Substack RSS — `https://orgaoaurora.substack.com/feed` (constant `FEED`, `scripts/substack.mjs:6`) — the site's only data-feed integration. Fetched during GitHub Actions, parsed with `fast-xml-parser` (`scripts/substack.mjs:33`), sanitized with `sanitize-html` (`scripts/substack.mjs:39`), merged into `src/data/substack.json`.
  - Client: native `fetch` (no SDK), browser-like `User-Agent: Mozilla/5.0`, `Accept: application/rss+xml`, `AbortSignal.timeout(30000)` (`scripts/substack.mjs:16`).
  - Auth: none (public feed; the Substack account itself is edited outside this repo).
  - Resilience: Substack 403s GitHub's servers, so the script retries through a public CORS proxy — `https://api.allorigins.win/raw?url=<encoded feed>` (source list `fontes`, `scripts/substack.mjs:9`). On total failure it emits a `::warning::` annotation and exits 0 (`scripts/substack.mjs:29`), so the deploy keeps the previously committed texts.
  - Merge: id derived from the item link pathname; `Map`-merged over the existing file; newest-first; reading time computed from word count.
- Substack media CDN — post images are hotlinked from `substackcdn.com` / `substack-post-media.s3.amazonaws.com` inside the HTML stored in `src/data/substack.json` (rendered by `set:html` in `src/pages/publicacoes/[slug].astro`). Not fetched by the build; loaded by the reader's browser.

**Audio storage (runtime, browser-side):**
- Cloudflare R2 (public dev URL) — the radio: 121 of the 144 tracks in `src/data/radio.json` point at `https://pub-b5366b5f197840a1a820017935eb6c0f.r2.dev/<NNN>.mp3`; the player in `src/layouts/Gazeta.astro:22` reads that list and streams those URLs. The remaining 23 tracks are local files under `public/audio/`.
  - Client: plain `<audio>` src strings; no SDK, no signed URLs (public bucket prefix).
  - Repo-side config: **none** — no `wrangler.toml` is committed. The bucket is maintained out-of-band; Wrangler/R2 credentials exist only as operator environment variables, never in the repo.
  - Rule: new radio audio goes to R2, not to `public/` (the git tree must not grow past the current 85 MB of committed mp3s).

**Counter API (runtime, browser-side + CI):**
- Abacus (open-source visitor counter, `https://abacus.jasoncameron.dev`) — the odometer in the footer: `src/components/Anos2000.astro:29` calls `hit` (first visit of a session, official host only — `location.hostname.endsWith('ligaurora.com.br')`, `src/components/Anos2000.astro:26`) or `get` for `ligaurora.com.br/visitantes2`. `?dev=1` sets `aurora_dev` in localStorage so a dev browser never counts (`src/components/Anos2000.astro:23`).
  - Auth: read endpoints are public; the reset is admin-token authenticated.
  - Reset: `.github/workflows/zerar-contador.yml:27` POSTs `/reset/ligaurora.com.br/visitantes2` with `Authorization: Bearer $ABACUS_TOKEN`, where `ABACUS_TOKEN` comes from the repository secret `ABACUS_ADMIN_KEY` (`.github/workflows/zerar-contador.yml:23`), then verifies with a second `get` call (line 40) and fails the run with `::error::` if the value is not 0. Only the key's length is echoed in logs — never the value.

**CMS (git-based, external UI):**
- Pages CMS — a static, git-based CMS; the repo carries only its config, `.pages.yml` (277 lines): media `public/uploads` → served at `/uploads` (lines 1-3), an action button mapped to `zerar-contador.yml` (lines 4-11), 9 file collections mapped to `src/data/*.json`, and the markdown collection `ensaios` → `src/content/ensaios` (line 215). Its auth is GitHub OAuth handled by the CMS host — no login code, no token, and no `/admin` route exist in `src/pages/`.

**Reference links (no code integration — plain `<a href>`):**
- Substack subscription/profile and X (`https://x.com/orgaoaurora`) — values live in `src/data/site.json` and are rendered by `src/pages/index.astro` / `src/pages/publicacoes.astro`.
- Editorial links (Spotify, Letterboxd, Amazon, YouTube) in `src/data/indicacoes.json` and `src/data/indicacoes_acervo.json`; Spotify track ids in the `spotifyId` field of `src/data/radio.json` (no Spotify API/SDK).
- Reference URLs in `src/data/muertos.json`.

## Data Storage

**Databases:**
- None. Zero-runtime-content architecture: every page is generated from committed JSON/JS at build time.
  - `src/data/site.js` — single swap point (site metadata + `posts` feed)
  - `src/data/substack.json` — Substack posts, refreshed and committed by CI
  - `src/data/indicacoes.json` / `src/data/indicacoes_acervo.json` — weekly picks + generated archive
  - `src/data/ensaios.js` + `src/content/ensaios/*.md` — essay catalogue via the Astro content layer (`src/content.config.ts`)

**File Storage:**
- Cloudflare R2 (public bucket URL) — the radio audio the site actually streams (121 tracks, `src/data/radio.json`).
- Local filesystem tracked in git:
  - `public/audio/` — 23 committed `.mp3`, 85 MB (legacy tracks)
  - `public/uploads/` — 46 files, 9.6 MB; CMS media target served at `/uploads`
  - `src/assets/img/` — 3 build-processed JPEGs (`press.jpg`, `metodo.jpg`, `rio-night.jpg`), hashed by Astro
  - `src/styles/fonts/` — 4 self-hosted `.woff2`
  - `dist/` — build output, gitignored

**Caching:**
- None server-side (static hosts' defaults only; no service worker, no cache manifest). Client state is browser storage only: `aurora_tema` (theme), `aurora_radio_canal`, `aurora_radio_vol`, `aurora_dev` in localStorage (`src/layouts/Gazeta.astro:44,268,471,549`, `src/components/Anos2000.astro:23`) and `aurora_visita` in `sessionStorage` (`src/components/Anos2000.astro:31`).

## Authentication & Identity

**Auth Provider:**
- None in app code. Fully static public site: no login, no accounts, no tokens in `src/`.
- Editor identity: Pages CMS authenticates against GitHub externally (configured by `.pages.yml`); writes land as commits to `main`.
- CI identity: `github-actions[bot]` (`41898282+github-actions[bot]@users.noreply.github.com`) commits refreshed data back to `main` using the implicit `GITHUB_TOKEN` granted by `permissions: contents: write` (`.github/workflows/deploy.yml:31-36`, `.github/workflows/arquivar-indicacoes.yml`).
- Admin identity: the Abacus reset uses the repository secret `ABACUS_ADMIN_KEY` (CI-only).

## Monitoring & Observability

**Error Tracking:**
- None. No Sentry/Plausible/GA — zero analytics scripts in `src/`. The only metric is the Abacus counter value rendered in `src/components/Anos2000.astro`.

**Logs:**
- GitHub Actions run logs only. Scripts signal through workflow annotations rather than failing the build: `::warning::` in `scripts/substack.mjs:29` (feed unreachable → keep old texts) and in `scripts/arquivar-indicacoes.mjs`; `::error::` in `.github/workflows/zerar-contador.yml:31,42` (reset failed).

## CI/CD & Deployment

**Hosting:**
- Vercel — primary production host `https://www.ligaurora.com.br`, base `/`, Astro preset defaults (no `vercel.json` in the repo; `astro.config.mjs:5` declares the canonical site URL).
- GitHub Pages — second host of the same artifact, custom domain via `public/CNAME` (`www.ligaurora.com.br`). Repo `origin` = `https://github.com/auroraart35-del/Aurora.git`, branch `main`, deployed with `actions/deploy-pages@v4` (no `gh-pages` branch).

**CI Pipeline:**
- GitHub Actions, 3 workflows, 131 lines total. No lint/test/format steps exist in any of them.
- `.github/workflows/deploy.yml` (51 lines) — `Deploy to GitHub Pages`, jobs `build` → `deploy`:
  - Triggers: push to `main`, `workflow_dispatch`, schedule `cron: '17 */6 * * *'` (re-polls Substack every 6 h)
  - Steps: `actions/checkout@v4` → `actions/setup-node@v4` (Node 22) → `npm ci` → `node scripts/substack.mjs` (lines 29-30) → conditional bot commit of `src/data/substack.json` (lines 31-36) → `npm run build` (line 37-38, no env overrides) → `actions/upload-pages-artifact@v3` with `path: dist` (lines 39-41) → `deploy` job `actions/deploy-pages@v4` against the `github-pages` environment (lines 43-51)
  - `permissions: contents: write, pages: write, id-token: write`; concurrency group `pages`, `cancel-in-progress: false`
- `.github/workflows/arquivar-indicacoes.yml` (36 lines) — `Arquivar indicações da semana`: cron `0 8 * * 1` (Mondays 08:00 UTC), push filtered to `src/data/indicacoes.json`, and `workflow_dispatch`; runs `node scripts/arquivar-indicacoes.mjs`, then bot-commits `src/data/indicacoes_acervo.json` (checkout uses `fetch-depth: 0` — the script reads file history via `git show`, `scripts/arquivar-indicacoes.mjs:72`).
- `.github/workflows/zerar-contador.yml` (44 lines) — `Zerar contador de visitantes`: `workflow_dispatch` only (triggered by the Pages CMS action button in `.pages.yml:4-11`); Abacus reset + independent verification.

**Build-time data pipelines (what `npm run build` consumes):**
- `scripts/substack.mjs` (CI, every deploy) → `src/data/substack.json` → `src/data/site.js` → `src/pages/publicacoes.astro` + `src/pages/publicacoes/[slug].astro`.
- `scripts/arquivar-indicacoes.mjs` (CI, weekly) → `src/data/indicacoes_acervo.json` → `src/pages/acervo.astro:3` + `src/layouts/Gazeta.astro:7`.
- `scripts/md-img-lazy.mjs` (run by hand) → rewrites image tags in `src/content/ensaios/*.md`; `scripts/optimize-images.mjs` (run by hand) → 400 KB cap on `src/assets/img/*` and `public/uploads/*`. Neither runs in CI — run them after adding markdown images, and commit the result.
- Pages CMS (editor, out-of-band) → `src/data/*.json` + `src/content/ensaios/*.md` → read at build time by `src/pages/index.astro:6-9`, `src/pages/contato.astro:5-6`, `src/pages/edicoes.astro:3`, `src/pages/ensaios/[...slug].astro`.

## Environment Configuration

**Required env vars:**
- Build/dev: **none**. `astro.config.mjs` reads no `process.env`; `npm ci && npm run build` needs no configuration.
- CI: implicit `GITHUB_TOKEN` (from `permissions` blocks), repository secret `ABACUS_ADMIN_KEY` (only in `.github/workflows/zerar-contador.yml:23`).
- Operator-side (outside the repo, env vars only): Wrangler/R2 credentials for uploading radio audio, and Substack account access for publishing. Substack's feed is public and needs no credential.

**Secrets location:**
- No `.env` files exist and none are tracked (`.gitignore:22-23` reserves `.env` / `.env.production`). No `wrangler.toml`, no credentials/key files in the repo. Secrets live exclusively in GitHub Actions secrets and operator environment variables — never commit a token, and never echo one in CI logs (the reset step prints only key length).

## Webhooks & Callbacks

**Incoming:**
- None. No server, no endpoints, no form handlers; the Pages CMS action is a `workflow_dispatch`, not an HTTP callback.

**Outgoing:**
- GitHub push from CI: bot commits of `src/data/substack.json` and `src/data/indicacoes_acervo.json` back to `main` (self-triggering the deploy workflow — the reason both commits are made from `github-actions[bot]`).
- Abacus reset POST from CI (`.github/workflows/zerar-contador.yml:27`).
- Scheduled Substack poll from CI every 6 h (cron in `.github/workflows/deploy.yml:7`).

---

*Integration audit: 2026-12-13*
