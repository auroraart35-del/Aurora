---
last_mapped_commit: 8b16181af8bbdb0c26cb530b9fa44f9b98efbb59
last_mapped_at: 2026-12-12
---
# External Integrations

**Analysis Date:** 2026-12-12

## APIs & External Services

**Subscription channel (PENDING — sample):**
- Substack — the collective's publication channel; site links out but does NOT call any API.
  - Current URL: `https://orgaoaurora.substack.com` — flagged AMOSTRA in `src/data/site.js:13-15` with `substackReal: false`
  - Swap point: replace `substack` + flip `substackReal` in `src/data/site.js`; pages render the sample notice from that flag (`src/pages/publicacoes/[slug].astro:80-85`)
  - No SDK/client, no fetch calls anywhere in the codebase

**Contact channel (PENDING — sample):**
- Email only — `mailto:` link, hardcoded in `src/pages/contato.astro:18` (NOT read from `site.email` in `src/data/site.js:17`; duplication noted in CONCERNS.md)

**Reference links (external, static):**
- Wikipedia (pt) — 7 "mortos" reference links, hardcoded in `src/pages/index.astro:14-22`

**Social (mismatched):**
- `src/pages/index.astro:53-58` — two stamp links both point to the Substack URL; the second carries an X logo with `aria-label="Aurora no X"` but href is Substack (bug, see CONCERNS.md)

## Data Storage

**Databases:**
- None. All content is a JS module: `src/data/site.js` (`site` config + `posts` array, 7 sample posts).

**File Storage:**
- Local filesystem only — images committed in `src/assets/img/` (12 files) and fonts in `src/styles/fonts/` (8 woff2)

**Caching:**
- None (static HTML; GitHub Pages CDN handles edge caching)

## Authentication & Identity

**Auth Provider:**
- None. No login, no accounts, no forms posting anywhere (the subscribe form is explicitly a no-backend sample: `src/pages/publicacoes.astro:50-56`, handler at `src/layouts/Gazeta.astro:209-219` announces the sample state).

## Monitoring & Observability

**Error Tracking:**
- None

**Logs:**
- None (static site; nothing to log)

## CI/CD & Deployment

**Hosting:**
- GitHub Pages — `retolc.github.io/aurora-violeta`

**CI Pipeline:**
- `.github/workflows/deploy.yml` — build `dist/` and deploy to Pages on push to `main`. No test/lint/check jobs (see CONCERNS.md).

## Environment Configuration

**Required env vars:**
- None

**Secrets location:**
- Not applicable — no secrets exist in this project

## Webhooks & Callbacks

**Incoming:**
- None

**Outgoing:**
- None

---

*Integration audit: 2026-12-12*
