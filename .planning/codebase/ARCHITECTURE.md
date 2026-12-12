---
last_mapped_commit: f0d2c5f27964a96f4cd3c0f6c5f42586c8190586
last_mapped_at: 2026-12-12
---
<!-- refreshed: 2026-12-12 -->
# Architecture

**Analysis Date:** 2026-12-12

## System Overview

```text
┌─────────────────────────────────────────────────────────────────────┐
│                       Static Site (GitHub Pages)                     │
│                    served under base path /Aurora/                   │
├──────────────────────────┬──────────────────────────┬───────────────┤
│  Pages (routes)          │  Layout (chrome + JS)    │  Global CSS   │
│  `src/pages/*.astro`     │  `src/layouts/           │  `src/styles/ │
│                          │   Gazeta.astro`          │   gazeta.css` │
└────────────┬─────────────┴────────────┬─────────────┴──────┬────────┘
             │                          │                    │
             ▼                          ▼                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    Data layer — single swap point                    │
│  `src/data/site.js`  (exports `site` + `posts`)                     │
│  reads `src/data/substack.json` + `src/data/indicacoes.json`        │
└────────────┬───────────────────────────────────────┬────────────────┘
             │                                       │
             ▼                                       ▼
┌──────────────────────────────┐      ┌──────────────────────────────┐
│ Ingestion (CI, every 6h)     │      │ CMS (config only, no route)  │
│ `scripts/substack.mjs`       │      │ `.pages.yml`                 │
│ `.github/workflows/deploy.yml│      │ writes `indicacoes.json` +   │
│  (fetch → commit → build)    │      │ `public/uploads/`            │
└──────────────────────────────┘      └──────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Config | Sets site base path from `ASTRO_BASE` env (default `/Aurora/`) | `astro.config.mjs` |
| Home page | Landing: manifesto, destaque, references rotator, indicações grid | `src/pages/index.astro` |
| Archive index | Lists all posts, subscribe form, countdown anchor | `src/pages/publicacoes.astro` |
| Reader | One static page per post via `getStaticPaths`; prev/next nav | `src/pages/publicacoes/[slug].astro` |
| Contact | Single email channel page | `src/pages/contato.astro` |
| 404 | Custom not-found route | `src/pages/404.astro` |
| Layout | Sole page shell: header/nav, SVG print filters, footer, marquee, ALL client-side JS | `src/layouts/Gazeta.astro` |
| Data swap point | Exports `site` (metadata, substack flags) and `posts` (feed: real or amostra) | `src/data/site.js` |
| Feed cache | Accumulated Substack posts (id, titulo, resumo, iso, tempo, html) | `src/data/substack.json` |
| Weekly picks | CMS-edited "indicações da semana" content | `src/data/indicacoes.json` |
| Styles | Single global stylesheet + self-hosted `@font-face` | `src/styles/gazeta.css` |
| Ingestion | Fetches Substack RSS, sanitizes HTML, merges into `substack.json` | `scripts/substack.mjs` |
| Deploy pipeline | Cron/push build: run ingestion, commit new feed, build with `ASTRO_BASE=/Aurora/`, deploy to Pages | `.github/workflows/deploy.yml` |
| CMS config | static-cms schema (media `public/uploads` → `/uploads`; collection `indicacoes`) — no `/admin` route exists | `.pages.yml` |

## Pattern Overview

**Overall:** Purely static Astro site (SSG), zero server runtime, zero framework components. All content flows through one data module; all interactivity is a single inline vanilla-JS block in the layout.

**Key Characteristics:**
- No `src/components/` directory — pages and the layout are the only components. Do not introduce framework islands; the project has none installed.
- Single data swap point: every page reads `posts` from `src/data/site.js`, never a JSON file directly. `site.js` decides between real Substack posts (`html` field) and sample posts (`corpo` array) based on whether `src/data/substack.json` is non-empty.
- Base-path discipline: every internal link is built from `import.meta.env.BASE_URL` (e.g. `` `${base}publicacoes/` `` in `src/layouts/Gazeta.astro:17-22`). The site is served at `/Aurora/` with trailing slashes.
- Content ingestion happens in CI, not in the site: `scripts/substack.mjs` runs on a 6-hour cron in `.github/workflows/deploy.yml`, commits changes to `src/data/substack.json`, then builds.
- Client JS lives inline in `src/layouts/Gazeta.astro` (lines 100-237) with per-feature null guards (`if (rot)`, `if (cd)`, `if (form)`), so one script block serves every page.

## Layers

**Route layer:**
- Purpose: Define URLs and per-page content composition
- Location: `src/pages/`
- Contains: `.astro` pages only (`index.astro`, `publicacoes.astro`, `publicacoes/[slug].astro`, `contato.astro`, `404.astro`). No API routes, no middleware.
- Depends on: `src/layouts/Gazeta.astro`, `src/data/site.js`, `src/data/indicacoes.json`, `src/assets/img/*`
- Used by: Astro's static file-based router at build time

**Layout layer:**
- Purpose: Shared chrome (header, nav panel, footer, marquee), SVG filter defs (`print-fx`, `stamp-fx`, `dither-3`), and all client-side behavior
- Location: `src/layouts/Gazeta.astro`
- Contains: HTML shell, inline `<script>`, `BASE_URL`-aware nav arrays
- Depends on: `src/styles/gazeta.css`, `src/data/site.js` (for `site.substack`)
- Used by: every page

**Data layer:**
- Purpose: Single source of truth for site metadata and the post feed
- Location: `src/data/`
- Contains: `site.js` (logic + amostra content), `substack.json` (generated feed), `indicacoes.json` (CMS-edited)
- Depends on: nothing (pure module + JSON)
- Used by: all pages

**Ingestion/CI layer:**
- Purpose: Keep the feed fresh without a server; produce the deployable `dist/`
- Location: `scripts/substack.mjs`, `.github/workflows/deploy.yml`
- Contains: Node ESM script (uses `fast-xml-parser`, `sanitize-html`), GitHub Actions workflow (Node 22, `npm ci`, cron `17 */6 * * *`)
- Depends on: Substack RSS (`https://orgaoaurora.substack.com/feed`), allorigins fallback proxy
- Used by: GitHub Actions only — never imported by site code

**Asset layer:**
- Purpose: Images, fonts, static files
- Location: `src/assets/img/` (import-processed), `src/styles/fonts/` (self-hosted woff2 referenced relatively from `gazeta.css`), `public/` (favicon, `uploads/` for CMS media)
- Depends on: nothing
- Used by: pages (via ES imports for `src/assets/img/`), CSS (fonts), layout (favicon via `BASE_URL`)

## Data Flow

### Primary Request Path (build-time)

1. GitHub Actions checks out repo and runs `node scripts/substack.mjs` (`.github/workflows/deploy.yml:29-30`) — fetches RSS, sanitizes, merges into `src/data/substack.json`, commits if changed.
2. `npm run build` runs with `ASTRO_BASE=/Aurora/` (`.github/workflows/deploy.yml:39-42`); `astro.config.mjs:6` sets `base`.
3. `src/data/site.js:13-19` reads `substack.json`; `temSubstack = substack.length > 0` selects real posts (`reais`, mapped at lines 148-156) or the `amostras` array (lines 32-144); exports `posts` (line 159).
4. `src/pages/publicacoes/[slug].astro:5-7` `getStaticPaths()` maps every post `id` to a route; index/archive pages render `posts` directly (`src/pages/index.astro:23`, `src/pages/publicacoes.astro:7`).
5. Astro emits static HTML/CSS/JS into `dist/`; `actions/deploy-pages@v4` publishes it (`.github/workflows/deploy.yml:47-55`).

### Content Update Flow (CMS, planned)

1. Editor uses static-cms (configured in `.pages.yml`) — note: the config file exists but there is **no `/admin` UI route yet**; Phase 4 is planned, not executed.
2. CMS writes `src/data/indicacoes.json` and uploads media to `public/uploads/` (served at `/uploads`, `.pages.yml:1-3`).
3. `src/pages/index.astro:4,25-26` reads `indicacoes.itens`; the `capa()` helper prefixes `BASE_URL` to local paths.
4. Next scheduled build picks up the changes automatically.

### Reader Rendering Flow

1. Reader receives `p` (post object) via `Astro.props` (`src/pages/publicacoes/[slug].astro:9`).
2. Body renders conditionally: real posts use `p.html` via `<Fragment set:html={p.html} />`; amostras use `p.corpo.map(...)` (`src/pages/publicacoes/[slug].astro:39`).
3. Prev/next navigation derives from array position — `posts` is newest-first, so `posts[i+1]` is older, `posts[i-1]` is newer (`src/pages/publicacoes/[slug].astro:11-13`).
4. Amostra banner shows when `site.substackReal` is false (`src/pages/publicacoes/[slug].astro:79-84`).

**State Management:**
- None at runtime — fully static. The only client state is ephemeral DOM state in `src/layouts/Gazeta.astro` (nav panel open/closed, marquee pause, rotator index, countdown interval), all scoped inside the inline script with `let`/closures.
- Build-time state lives entirely in `src/data/site.js` module exports.

## Key Abstractions

**`posts` (the feed):**
- Purpose: The single content abstraction — both the archive index and the reader read from it, so swapping the backend (Substack vs amostras) changes zero page code.
- Examples: `src/data/site.js:159`, consumed at `src/pages/index.astro:23`, `src/pages/publicacoes.astro:7`, `src/pages/publicacoes/[slug].astro:6`
- Pattern: Module export with a runtime selector (`temSubstack`) — documented in the file header as "UM PONTO DE TROCA".

**`site` (metadata + reality flags):**
- Purpose: Site-wide strings (`nome`, `substack`, `email`, `protocolo`) plus boolean flags `substackReal`/`emailReal` that mark sample vs real data; pages show sample notices from these.
- Examples: `src/data/site.js:15-24`, used in `src/layouts/Gazeta.astro:67` and `src/pages/publicacoes/[slug].astro:79`
- Pattern: Plain exported object; flags derived from data presence, not hand-maintained (except `emailReal`, which is manual).

**`base` (BASE_URL):**
- Purpose: All internal links and asset URLs must be relative to the deploy base (`/Aurora/`).
- Examples: `src/layouts/Gazeta.astro:17`, `src/pages/index.astro:12`, `src/pages/404.astro:3`
- Pattern: `const base = import.meta.env.BASE_URL;` at the top of each page's frontmatter.

**Gazeta layout as behavior host:**
- Purpose: One `<script>` block implements nav focus-trap, marquee pause, sun spin, manifesto toggle, references rotator, dateline date, sample-form handler, and countdown — each guarded by element existence.
- Examples: `src/layouts/Gazeta.astro:100-237`
- Pattern: Progressive enhancement — every feature degrades gracefully (page content is complete without JS).

## Entry Points

**Home:**
- Location: `src/pages/index.astro`
- Triggers: Request to `/Aurora/`
- Responsibilities: Renders hero, manifesto, destaque, references, indicações, subscribe CTA.

**Archive:**
- Location: `src/pages/publicacoes.astro`
- Triggers: Request to `/Aurora/publicacoes/`
- Responsibilities: Full post list, subscribe form (GET to Substack), countdown placeholder.

**Reader (dynamic):**
- Location: `src/pages/publicacoes/[slug].astro`
- Triggers: Build-time expansion of `getStaticPaths()` — one page per post `id`
- Responsibilities: Article rendering, prev/next nav, amostra notice.

**Ingestion:**
- Location: `scripts/substack.mjs`
- Triggers: CI step in `.github/workflows/deploy.yml` (push to `main`, `workflow_dispatch`, cron every 6h)
- Responsibilities: RSS fetch with fallback proxy, sanitize, merge, rewrite `src/data/substack.json`.

**Deploy:**
- Location: `.github/workflows/deploy.yml`
- Triggers: Same as ingestion
- Responsibilities: Build with `ASTRO_BASE=/Aurora/`, upload `dist/`, deploy to GitHub Pages.

## Architectural Constraints

- **Runtime model:** Static output only — no Node server, no API routes, no SSR. Any "backend" behavior must be a build-time or CI-time process.
- **Global state:** No module-level mutable state except `src/data/site.js` computed exports (`temSubstack`, `posts`). Client JS state is local to the layout script.
- **Circular imports:** None. Dependency graph is strictly `pages → layout → data → JSON`.
- **Base path:** The site only works correctly under `/Aurora/` with trailing slashes; hardcoding root-absolute paths (`/publicacoes/`) breaks the deploy. Always use `import.meta.env.BASE_URL`.
- **Node version:** `package.json` engines require Node `>=22.23.4`; CI uses Node 22.
- **Tag system removed:** Tags were removed site-wide; do not reintroduce tag UI or filtering. Legacy `tag` fields remain in the amostra data in `src/data/site.js` but are unused by any page.
- **`/admin` does not exist:** `.pages.yml` is a config-only artifact; there is no admin route in `src/pages/`. Do not document or link an admin UI.
- **Orphaned directory:** `assets/fonts/` at repo root is not referenced by any code — the fonts actually used are in `src/styles/fonts/` (referenced relatively from `src/styles/gazeta.css:8-34`).

## Anti-Patterns

### Hardcoding root-absolute URLs

**What happens:** Writing `href="/publicacoes/"` or `src="/favicon.svg"` without the `base` prefix.
**Why it's wrong:** The site deploys to `https://auroraart35-del.github.io/Aurora/`; root-absolute links 404.
**Do this instead:** Use `const base = import.meta.env.BASE_URL` and template strings — see `src/layouts/Gazeta.astro:17-22` and `src/pages/404.astro:13-14`. For CMS-uploaded images, prefix via the `capa()` helper pattern in `src/pages/index.astro:26`.

### Adding content inside page templates

**What happens:** Putting post lists or site metadata directly in `.astro` markup instead of `src/data/site.js`.
**Why it's wrong:** It breaks the single-swap-point principle — the whole point of `src/data/site.js` is that index, reader, and layout keep working when the Substack feed goes live.
**Do this instead:** Add content to `src/data/site.js` (amostras) or the JSON feeds it reads; pages should only map over `posts`/`site`, as `src/pages/publicacoes.astro:37-44` does.

### Introducing a framework component or separate JS bundle

**What happens:** Adding React/Vue/Svelte islands or per-page `<script src>` bundles.
**Why it's wrong:** No framework is installed; the established pattern is one inline guarded script in `src/layouts/Gazeta.astro:100-237` plus zero-dependency `.astro` markup.
**Do this instead:** Extend the layout script with an existence-guarded block (`const x = document.getElementById('x'); if (x) { ... }`), matching the countdown block at `src/layouts/Gazeta.astro:218-236`.

## Error Handling

**Strategy:** Fail-soft everywhere; the static site never errors at runtime.

**Patterns:**
- Ingestion failure: `scripts/substack.mjs:27-31` emits a GitHub Actions `::warning::` annotation and exits 0, keeping the previous `substack.json` intact.
- Feed source fallback: direct RSS then allorigins proxy (`scripts/substack.mjs:6-25`).
- Missing route: dedicated `src/pages/404.astro` with in-voice copy and links back.
- Boundary posts: `[slug].astro:54-75` renders explicit "mais antiga"/"próxima chega" placeholders instead of dead links.
- Client features: every JS block is null-guarded, so pages work without JS; `prefers-reduced-motion` disables the rotator interval and countdown seconds (`src/layouts/Gazeta.astro:101,192,232`).

## Cross-Cutting Concerns

**Logging:** None in site code; CI logs via `console.log` in `scripts/substack.mjs`.
**Validation:** Inbound HTML is sanitized with `sanitize-html` (allowlist + Substack-link filter) at ingestion (`scripts/substack.mjs:39-43`); render-time uses `set:html` only on that sanitized content.
**Authentication:** None — fully public static site. The planned CMS (`.pages.yml`) has no route and no auth wired.

---

*Architecture analysis: 2026-12-12*
