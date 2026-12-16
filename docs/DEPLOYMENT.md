<!-- generated-by: gsd-doc-writer -->
# Deployment

**Project:** Aurora · **Date:** 2026-12-13

Aurora Coletivo is a pure Astro static site: `npm run build` produces a self-contained `dist/` (19 HTML pages + `rss.xml` + all media) with no server, no runtime and no API. The artifact is published to **two static hosts of the same site** — Vercel (primary) and a GitHub Pages mirror built by `.github/workflows/deploy.yml`. Pushing to `main` rebuilds and republishes it. For the build-time data flow see [ARCHITECTURE.md](./ARCHITECTURE.md); for local commands see [DEVELOPMENT.md](./DEVELOPMENT.md); for the live-site checks after a deploy see [TESTING.md](./TESTING.md).

## Deployment targets

| Target | Role | Config in repo | How it gets updated |
| :--- | :--- | :--- | :--- |
| Vercel — `https://www.ligaurora.com.br` | **Primary production host** | none (no `vercel.json`, no `wrangler.toml`) | Astro preset defaults; the repo has no Vercel config and no Vercel CLI workflow. <!-- VERIFY: the Vercel project is linked to auroraart35-del/Aurora and auto-deploys on push to main; build command/output are Vercel's Astro defaults (no overrides in the project settings) --> |
| GitHub Pages — same custom domain | **Mirror of the same artifact** | `.github/workflows/deploy.yml` | `actions/upload-pages-artifact@v3` (`path: dist`) → `actions/deploy-pages@v4` on the `github-pages` environment. Fully reproducible from the YAML. |

Both hosts serve the **same site at the root of the same domain**: `public/CNAME` (`www.ligaurora.com.br`) is copied into `dist/` by the build and read by GitHub Pages, so the Pages deployment binds the custom domain at `/` — not under a repository path. Astro's `base` is the default `/` (`astro.config.mjs` sets no `base`), so every built link is root-absolute and resolves identically on both hosts.

<!-- VERIFY: which host answers for www.ligaurora.com.br (and the apex ligaurora.com.br) — the Vercel project's domain settings, the Pages custom-domain binding, and the DNS records (A/CNAME) are platform and DNS configuration outside the repository; the repo only proves the CNAME file and the canonical site URL -->

Supporting configuration:

- `astro.config.mjs` — the whole Astro config: `site: 'https://www.ligaurora.com.br'`. This is the canonical URL consumed at build time by `src/pages/rss.xml.js` (`context.site`, line 9) for absolute URLs in `dist/rss.xml`; no `base`, no integrations, no sitemap, no `vite:`/`image:` overrides.
- `public/CNAME` — `www.ligaurora.com.br`, shipped inside the artifact.
- `.github/workflows/deploy.yml` — the only CI/CD pipeline.

There is **no `gh-pages` branch** (the Pages site is published from the Actions artifact), **no `ASTRO_BASE` environment variable anywhere** — commit `2ff2087` removed `ASTRO_BASE=/Aurora/` from the Build step and the `base`/`ASTRO_SITE` indirection from `astro.config.mjs` — and no `Dockerfile`, `docker-compose.yml`, `vercel.json`, `netlify.toml`, `fly.toml`, `railway.json` or `serverless.yml`.

## Build pipeline

Workflow `Deploy to GitHub Pages` (`.github/workflows/deploy.yml`, 51 lines), two jobs: `build` → `deploy`.

**Triggers** (`deploy.yml:3-8`):

1. `push` to `main`
2. `workflow_dispatch` (manual run from the Actions tab)
3. No scheduled runs — the former 6-hour cron (`17 */6 * * *`) that re-polled the Substack feed was removed on 2026-12-16 with the importer; `deploy.yml` fires only on push to `main` and `workflow_dispatch`

**Workflow-level settings:**

- `permissions` (`deploy.yml:10-13`): `contents: write`, `pages: write`, `id-token: write`. `contents: write` lets the bot commit the refreshed feed back to `main`; `pages` + `id-token` are what `actions/deploy-pages` needs.
- `concurrency` (`deploy.yml:15-17`): group `pages`, `cancel-in-progress: false` — overlapping runs queue instead of cancelling each other (the 6-hour poll and a manual push never kill each other mid-deploy).

**`build` job steps, in order (`deploy.yml:20-41`):**

| # | Step | Command / action |
| :--- | :--- | :--- |
| 1 | Checkout | `actions/checkout@v4` |
| 2 | Node | `actions/setup-node@v4` with `node-version: 22` (repo requires Node `>=22.23.4` via `package.json` → `engines`) |
| 3 | Install | `npm ci` (lockfileVersion 3 `package-lock.json` is the source of truth) |
| 4 | Build | `npm run build` (`deploy.yml:30-31`) — plain `astro build`, **no `env:` block, no overrides** |
| 5 | Upload | `actions/upload-pages-artifact@v3` with `path: dist` (`deploy.yml:32-34`) |

**`deploy` job (`deploy.yml:36-44`):** `needs: build`, runs `actions/deploy-pages@v4` against the `github-pages` environment; the environment URL is taken from the deployment output (`${{ steps.deployment.outputs.page_url }}`).

There are no lint, format, `astro check` or test steps in CI — the build itself is the gate (see [TESTING.md](./TESTING.md) → *What `npm run build` catches*).

## Articles (Substack import removed 2026-12-16)

Articles are edited only through Pages CMS (ensaios collection → `src/content/ensaios/*.md`) or by committing those files by hand. The deploy-time import — `node scripts/substack.mjs` fetching `https://orgaoaurora.substack.com/feed` (fast-xml-parser + sanitize-html), merging into `src/data/substack.json`, and the `github-actions[bot]` commit "substack: textos novos" that re-triggered the workflow — was removed on owner request: the site pulls no text from any platform. The two feed posts were migrated into the collection, `src/data/substack.json` is deleted, and the old `/publicacoes/<slug>/` URLs redirect via static stubs in `public/publicacoes/`. The 6-hour cron trigger went with the importer. The subscription link is gone as well — readers are pointed to the site's own `/assine` pre-lista (email + consent capture), not any external platform.

## Auxiliary workflows

| Workflow | Triggers | What it does |
| :--- | :--- | :--- |
| `arquivar-indicacoes.yml` — *Arquivar indicações da semana* | `cron: '0 8 * * 1'` (Mondays 08:00 UTC / 05:00 BRT, line 5); `push` to `main` filtered to `src/data/indicacoes.json` (lines 6-9); `workflow_dispatch` | Runs `node scripts/arquivar-indicacoes.mjs` (line 26) to append the finished week to `src/data/indicacoes_acervo.json`, then bot-commits that file (lines 27-36, with `git pull --rebase` before pushing). `actions/checkout@v4` uses `fetch-depth: 0` (lines 20-21) because the script reads the file's history via `git show`. `permissions: contents: write` only (lines 12-13) — it never deploys. Its output is consumed by `/acervo/` at the next build. |
| `zerar-contador.yml` — *Zerar contador de visitantes* | `workflow_dispatch` only, with an optional string input `payload` (lines 6-12) | POSTs `/reset/ligaurora.com.br/visitantes2` to the Abacus counter service with `Authorization: Bearer $ABACUS_TOKEN`, where `ABACUS_TOKEN` is the repository secret **`ABACUS_ADMIN_KEY`** (lines 22-23), then verifies with an unauthenticated `get` and fails with `::error::` if the value is not `0` (lines 36-45). The logs print the key's **length only**, never the value. The dispatch used to be wired to a Pages CMS action button; the CMS's first save (`8f17601`) dropped the un-modeled `actions:` block from `.pages.yml`, so the reset is now triggered manually (`workflow_dispatch` from the Actions UI or `gh workflow run`). `permissions: contents: read` — it touches no files. <!-- VERIFY: the Abacus service at https://abacus.jasoncameron.dev and the repository secret ABACUS_ADMIN_KEY are external configuration, not repo contents --> |

`zerar-contador.yml` does not deploy anything; the other two workflows are the deploy path.

## Environment setup

The production build needs **no secrets and no configuration at all**: `process.env` appears nowhere in `src/`, `scripts/` or `astro.config.mjs`, and the build needs no credential. The full table lives in [CONFIGURATION.md](./CONFIGURATION.md); the deployment-relevant rows:

- `GITHUB_TOKEN` — implicit, granted by the `permissions:` blocks; used by `github-actions[bot]` for the feed/acervo commits and by the Pages deploy action. Never set manually.
- `ABACUS_ADMIN_KEY` — the only repository secret, consumed solely by `zerar-contador.yml`.
- No `.env` files exist and none are tracked (`.gitignore` reserves `.env` / `.env.production`).
- Operator-side, outside the repo: Wrangler/R2 credentials (uploading radio audio). Nothing in the repo reads them. <!-- VERIFY: the Cloudflare R2 bucket behind https://pub-b5366b5f197840a1a820017935eb6c0f.r2.dev (public-read, maintained out-of-band; no wrangler.toml in the repo) -->

## Media and asset budget

Deploy-relevant sizes measured on today's tree:

- Tracked media ≈ **96 MB**: `public/audio/` 85 MB (23 `.mp3`, legacy tracks) + `public/uploads/` 10.3 MB (52 files, the Pages CMS media target served at `/uploads`).
- Build output `dist/` ≈ **97 MB** — that is the Pages artifact and the Vercel deployment payload; every byte is copied verbatim from `public/` plus Astro-hashed assets in `_astro/`.
- Radio Aurora streams **121 of its 144 tracks** from Cloudflare R2 as plain `<audio>` src strings in `src/data/radio.json`; only the 23 legacy tracks ship in the artifact. New radio audio belongs in R2, not in `public/` — the git tree must not grow past the current 85 MB.
- Image cap: `scripts/optimize-images.mjs` re-encodes referenced raster to a 400 KB ceiling (heroes downsized to 1600 px, heavy uploads get a `.jpg` sibling, originals kept) and `scripts/md-img-lazy.mjs` rewrites markdown image tags. **Neither runs in CI** — run them by hand after adding images and commit the result. `optimize-images.mjs` imports `sharp`, which is not in `package.json` but resolves through the lockfile via Astro's `optionalDependencies` (`sharp ^0.35.4` → 0.35.6).
- The budget checks live in [TESTING.md](./TESTING.md) → *Image budget checks*.

A ~97 MB artifact on both hosts has platform-side implications (site size and bandwidth quotas, upload time) that are not expressible in the repo. <!-- VERIFY: the Vercel plan's bandwidth limits and the GitHub Pages site/bandwidth quotas as configured for this repository -->

## Post-deploy verification

The authoritative procedure is [TESTING.md](./TESTING.md) → **Live-site inspection after a deploy**: every route answers and an unknown path 404s, prose is genuinely server-rendered (served `<p>` count vs `dist/`), media references return 200, and served bytes match built bytes. Run it against the canonical host `https://www.ligaurora.com.br`, and once against the mirror host to prove both deployments carry the same artifact.

The artifact ships a root `404.html`; how each host maps it is platform behaviour. <!-- VERIFY: custom-404 handling on each host (Vercel serves /404 automatically; Pages' 404.html handling) -->

## Rollback procedure

The workflow has no rollback commands, so rollback is git-driven and uses the same pipeline:

1. **Revert on `main`.** `git revert <sha>` (or revert only the data file that broke) and push — the `push: branches: [main]` trigger redeploys the reverted state automatically. This is the normal path.
2. **Republish a known-good artifact.** Re-run the last good workflow run from the Actions tab (`workflow_dispatch`, or "Re-run jobs" on an older run) to publish that run's artifact again.
3. **Vercel side:** promote an earlier deployment to production in the Vercel dashboard, so the primary host rolls back independently of the mirror. <!-- VERIFY: Vercel's "Promote to Production" rollback is available for this project's deployment history -->
4. **Pages side:** the `github-pages` environment lists each deployment and its artifact, which is the record of what is live. <!-- VERIFY: GitHub Pages deployment history retention for this repository -->

One caution specific to this pipeline:

- **The counter reset cannot be rolled back.** `zerar-contador.yml` is destructive by design (its own confirmation warns the numbers are lost); nothing in the repo restores a counter value.

## Monitoring

**No monitoring, analytics, APM or error-tracking dependencies exist** — no Sentry, Datadog, New Relic, OpenTelemetry, Plausible or GA in `dependencies`, and no analytics script in `src/`. The only site-visible metric is the Abacus visitor counter rendered by `src/components/Anos2000.astro` (it self-hits only on `ligaurora.com.br` hostnames, and `?dev=1` keeps a dev browser from counting).

Observability is therefore:

- **GitHub Actions run logs** — the primary deploy-health signal (install, build, upload, deploy).
- **Workflow annotations** — `::error::` from `zerar-contador.yml` (reset failed). `scripts/arquivar-indicacoes.mjs` signals by plain `console.log` and always exits `0` (invalid week number, nothing new to archive), so a quiet archive run is normal.
- **Host dashboards** — the `github-pages` environment deployment list, and the Vercel project's deployments list. <!-- VERIFY: Vercel deployment/analytics dashboard URL for this project (account-specific; not in the repo) -->

## Repo hygiene notes (visible in git today)

- Default branch: `main` (origin `https://github.com/auroraart35-del/Aurora.git`); `origin` carries only `main`.
- Local-only, superseded branches kept as safety nets: `backup/pre-align-20261212`, `backup/pre-align-20261213`, and `fix/pages-cms-ensaios-body-type` (tip `244653a`, the Pages CMS rich-text fix). None is deployed — only pushes to `main` trigger a deploy — and none is pushed to `origin`.
- `dist/`, `.astro/`, `node_modules/`, `shots/`, `.wrangler/` and `graphify-out/` are gitignored; `dist/` is never committed, which is why the Pages artifact (not git) is the deploy payload.

## Related docs

[README.md](../README.md) · [ARCHITECTURE.md](./ARCHITECTURE.md) · [CONFIGURATION.md](./CONFIGURATION.md) · [GETTING-STARTED.md](./GETTING-STARTED.md) · [DEVELOPMENT.md](./DEVELOPMENT.md) · [TESTING.md](./TESTING.md)
