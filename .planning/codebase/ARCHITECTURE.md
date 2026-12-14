---
last_mapped_commit: 3af28a7349d33f2f08688bc94f7d07385615dabc
last_mapped_at: 2026-12-14
---
<!-- refreshed: 2026-12-13 -->
# Architecture

**Analysis Date:** 2026-12-13

## System Overview

```text
┌──────────────────────────────────────────────────────────────────────┐
│                        Content sources                                │
├────────────────────────────┬─────────────────────────────────────────┤
│  Pages CMS (in-browser)    │   Substack feed (external backend)      │
│  `.pages.yml` → writes     │   `scripts/substack.mjs` (cron build)   │
│  `src/data/*.json` +       │   → `src/data/substack.json`            │
│  `src/content/ensaios/*.md`│   → committed by `deploy.yml` bot       │
└────────────┬───────────────┴─────────────────┬───────────────────────┘
             │                                 │
             ▼                                 ▼
┌──────────────────────────────────────────────────────────────────────┐
│                     Data layer (build-time "backend")                 │
│  `src/data/site.js` (posts swap point) · `src/data/ensaios.js`       │
│  (unified catalogue + editions) · `src/data/*.json` (12 stores)      │
└────────────────────────────┬─────────────────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────────────────┐
│              Astro 7 static generation (src/pages/**)                 │
│  9 .astro routes + `src/pages/rss.xml.js` · all wrapped by           │
│  `src/layouts/Gazeta.astro` (single shell: nav, radio, marquee,      │
│  footer, ClientRouter, theme bootstrap)                               │
└────────────────────────────┬─────────────────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────────────────┐
│   dist/ — 12 HTML pages + rss.xml + `_astro/` (956K, 11 files)       │
│   Deploy: Vercel base "/" (ligaurora.com.br, primary) +              │
│   GitHub Pages mirror "/Aurora/" via `.github/workflows/deploy.yml`  │
└──────────────────────────────────────────────────────────────────────┘

Runtime audio path (no server):  <audio> in `src/layouts/Gazeta.astro`
  plays 144 tracks from `src/data/radio.json` — 23 local MP3s
  (`public/audio/*.mp3`) + 121 Cloudflare R2 URLs (r2.dev public bucket).
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Layout shell | Single HTML shell for every page: head bootstrap, theme guard, nav, radio player, marquee, footer, view transitions, UI sounds | `src/layouts/Gazeta.astro` (913 lines) |
| Feed backend | The one swap point between demo content and real Substack posts; normalizes dates/authors/numbers | `src/data/site.js` (193 lines) |
| Catalogue aggregator | Merges local markdown ensaios + Substack posts into one numbered, date-sorted catalogue; builds editions | `src/data/ensaios.js` (130 lines) |
| Substack importer | Fetches the Substack RSS, sanitizes HTML, dedupes by id, accumulates into `src/data/substack.json` | `scripts/substack.mjs` (57 lines) |
| Indicações archiver | On week change, appends the current week to the acervo archive | `scripts/arquivar-indicacoes.mjs` (111 lines) |
| Image pipeline | 400KB per-image cap (`optimize-images.mjs`, 41 lines) and lazy+intrinsic-dimension rewrites (`md-img-lazy.mjs`, 53 lines) | `scripts/optimize-images.mjs`, `scripts/md-img-lazy.mjs` |
| Reader tools | Selection-to-citation copy, sidenotes rail (≥1100px), listener cleanup across view transitions | `src/components/LeitorTools.astro` (317 lines) |
| Visitor counter + theme toggle | Y2K footer: Abacus counter (hit once per session on official domain), `modo` theme button, site button | `src/components/Anos2000.astro` (39 lines) |
| Ring cursor | Custom pointer ring, mouse-only (`pointer: fine`) | `src/components/Cursor.astro` (58 lines) |
| Canvas emblems | Dawn animation canvas (home) · sun emblem button (all pages) | `src/components/Amanhecer.astro` (205 lines), `src/components/AustroBoros.astro` (4 lines) |
| Theme + print texture | Single global stylesheet: design tokens, light/dark, print-fx SVG filters, mobile guards | `src/styles/gazeta.css` (767 lines) |
| RSS endpoint | Generates `rss.xml` from the unified catalogue at build time | `src/pages/rss.xml.js` (26 lines) |
| CMS config | Pages CMS schema: media `public/uploads` → `/uploads`, 10 content collections, 1 admin action | `.pages.yml` (262 lines) |
| Deploy pipeline | Cron/push build: Substack import → commit → build → GitHub Pages | `.github/workflows/deploy.yml` (51 lines) |

## Pattern Overview

**Overall:** Astro 7 static site generation (SSG) with a JSON-file data layer edited in-browser by Pages CMS, fed by a build-time Substack import pipeline. No server runtime, no framework islands — pages are 100% static HTML.

**Key Characteristics:**
- Every route renders inside the single shell `src/layouts/Gazeta.astro`; there is exactly one layout.
- The data layer is plain JSON files under `src/data/` that Pages CMS writes directly — the JSON files ARE the store, versioned in git.
- `src/data/site.js` is an explicit backend-swap seam: with `substack.json` empty it exports `amostras` (demo posts), with content it exports normalized Substack posts. Pages never change.
- `src/data/ensaios.js` unifies two content sources — the `ensaios` content collection (`src/content/ensaios/*.md`, Zod schema in `src/content.config.ts`) and Substack posts — into one numbered catalogue consumed by index, indexes, readers, editions and the RSS feed.
- Interactivity is plain inline/module JS inside `.astro` files, re-bound on every `astro:page-load` behind `dataset.ready` guards (ClientRouter view transitions swap the DOM; document-level listeners persist and re-query, element listeners re-bind).
- Persistent state lives only in the browser: localStorage + sessionStorage keys; there is no server session.

## Layers

**Pages layer:**
- Purpose: File-based routes; each page assembles data and wraps markup in the shell.
- Location: `src/pages/`
- Contains: 9 `.astro` routes + 1 `.js` endpoint: `index.astro` (164), `acervo.astro` (177), `contato.astro` (36), `publicacoes.astro` (60), `publicacoes/[slug].astro` (99), `edicoes.astro` (63), `edicoes/[slug].astro` (51), `ensaios/[...slug].astro` (101), `404.astro` (20), `rss.xml.js` (26)
- Depends on: `src/layouts/Gazeta.astro`, `src/data/*`, `src/components/*`, `src/assets/img/*`
- Used by: the build (Astro) → `dist/`

**Layout shell layer:**
- Purpose: The one document template — head (theme bootstrap, WebKit view-transition guard, RSS link), telemetry ticker, header/nav, `<ClientRouter fallback="swap" />`, radio player, footer, marquee, theme toggle, radio persistence, session receipt, UI sounds.
- Location: `src/layouts/Gazeta.astro`
- Contains: frontmatter data imports + markup + 3 script blocks (module chrome, inline radio, inline persistence/session)
- Depends on: `src/data/site.js`, `src/data/ensaios.js`, `src/data/indicacoes.json`, `src/data/indicacoes_acervo.json`, `src/data/radio.json`, `src/data/faixa.json`, `src/components/Anos2000.astro`, `src/components/Cursor.astro`, `src/styles/gazeta.css`
- Used by: every `.astro` page

**Data layer (build-time backend):**
- Purpose: The single source of truth all pages read; edited by Pages CMS, written by scripts.
- Location: `src/data/` — 14 files: 12 JSON (`site.json`, `substack.json`, `indicacoes.json`, `indicacoes_acervo.json`, `muertos.json`, `contato.json`, `datelines.json`, `faixa.json`, `radio.json` — 144 tracks, 121 R2-hosted, `edicoes.json`, `edicoes_lista.json`, `sobre.json`) + 2 JS modules (`site.js`, `ensaios.js`)
- Contains: JSON stores + normalization/aggregation modules
- Depends on: nothing (leaf); `ensaios.js` imports `astro:content`
- Used by: all pages, the layout shell, `src/pages/rss.xml.js`

**Content collections layer:**
- Purpose: Author-managed ensaios in markdown with YAML frontmatter, edited through Pages CMS.
- Location: `src/content/ensaios/` (4 entries) with schema in `src/content.config.ts` (19 lines)
- Depends on: `astro:content` glob loader + Zod
- Used by: `src/data/ensaios.js`, `src/pages/ensaios/[...slug].astro`

**Styles layer:**
- Purpose: Design tokens, print texture, dark mode, responsive rules.
- Location: `src/styles/` (imported once, in `src/layouts/Gazeta.astro:3`)
- Contains: `gazeta.css` (767 lines) — token block, radical reset (12px base), components, media guards; fonts in `src/styles/fonts/` (4 woff2: arimo ×2, archivo-black ×2)
- Used by: every page through the shell

**Build-scripts layer:**
- Purpose: Content/payload maintenance run at deploy (cron) or manually.
- Location: `scripts/` (4 files, 262 lines total)
- Depends on: `node:fs`, `fast-xml-parser`, `sanitize-html`, `sharp` (see Architectural Constraints)
- Used by: `.github/workflows/deploy.yml` (substack import every 6h), `.github/workflows/arquivar-indicacoes.yml` (weekly Mondays 08:00 UTC), manual runs

**CI/CD layer:**
- Purpose: Fetch → build → deploy, plus one admin workflow.
- Location: `.github/workflows/` — `deploy.yml` (51 lines, GH Pages + Substack cron), `arquivar-indicacoes.yml` (36), `zerar-contador.yml` (44, resets the Abacus counter using `secrets.ABACUS_ADMIN_KEY`) — 131 lines total
- Used by: push to `main`, schedules, Pages CMS action button, `workflow_dispatch`

## Data Flow

### Primary Request Path (build-time)

1. `astro build` walks `src/pages/**`; each route's frontmatter pulls from the data layer (`src/pages/index.astro:3-9`).
2. `src/data/site.js:15,193` decides the feed: `posts = temSubstack ? reais : amostras`, normalizing Substack entries (decode entities, extract author, number `nº`, pt-BR dates).
3. `getCatalogoEnsaios()` in `src/data/ensaios.js` merges collection entries + posts, sorts by `pubDate`, assigns running `numero`; consumed by 4 pages + the RSS endpoint.
4. `getStaticPaths` in `src/pages/publicacoes/[slug].astro`, `src/pages/edicoes/[slug].astro`, `src/pages/ensaios/[...slug].astro` turns the catalogue into static pages; ensaios bodies render via `render(entry)` from `astro:content`.
5. Every page renders inside `src/layouts/Gazeta.astro` → `dist/` (12 HTML + `dist/rss.xml`), served with zero JS server.

### Substack import flow

1. `deploy.yml` cron (`17 */6 * * *`) runs `node scripts/substack.mjs` before build.
2. `scripts/substack.mjs` fetches `https://orgaoaurora.substack.com/feed` (GitHub IPs often 403 → falls back to the allorigins proxy), parses RSS, sanitizes HTML (allowlist + strips subscribe/share links), computes reading time.
3. Merges by post id into `src/data/substack.json`, newest-first, and the workflow commits it (`substack: textos novos`) — the importer never loses prior texts.
4. Next build reads the JSON through `site.js` — pages never touch the feed directly.

### CMS editing flow

1. Pages CMS (config `.pages.yml`, media input `public/uploads` served at `/uploads`) edits 10 content collections — 9 write JSON files in `src/data/` (indicacoes, site, sobre, mortos, contato, datelines, edicoes, faixa, edicoes_lista), 1 writes markdown into `src/content/ensaios/` (`format: yaml-frontmatter`; the `body` field type MUST be `rich-text`).
2. Edits land on `main` → `deploy.yml` rebuilds and republishes both hosts.
3. The `zerar-contador` action in `.pages.yml` dispatches `.github/workflows/zerar-contador.yml`, which POSTs to the Abacus reset endpoint with `secrets.ABACUS_ADMIN_KEY`.

### Radio flow (runtime, serverless)

1. The shell serializes `src/data/radio.json` into `#radio-box` `data-list` (`src/layouts/Gazeta.astro:126`).
2. The inline player filters by channel (`genz`/`millennials`), shuffles a no-repeat queue per channel (avoids same-artist neighbours), persists queue/position/volume/channel in sessionStorage + localStorage (`aurora_radio_q_*`, `aurora_radio_pos`, `aurora_radio_vol`, `aurora_radio_canal`).
3. `astro:before-swap`/`astro:after-swap` handlers keep playback continuous across view transitions (`src/layouts/Gazeta.astro:806-881`).
4. Audio sources are `public/audio/*.mp3` (23) or R2 public URLs `https://pub-…r2.dev/*.mp3` (121 of 144) — static files, no API.

### Reader rendering flow

1. Reader receives a catalogue item via `Astro.props` (`src/pages/publicacoes/[slug].astro:7-9`, `src/pages/ensaios/[...slug].astro:7-17`).
2. Body: Substack posts render sanitized `p.html` via `<Fragment set:html={p.html} />` falling back to `p.corpo.map(...)`; collection ensaios render `<Content />` from `astro:content`.
3. Prev/next nav derives from catalogue position (newest-first: `catalogo[i+1]` older, `catalogo[i-1]` newer); `<LeitorTools />` adds citation-copy + sidenotes.
4. `site.substackReal === false` triggers the "amostra" notice.

**State Management:**
- Theme: `localStorage.aurora_tema` (`claro`/`escuro`) forces `data-theme` on `<html>` before first paint (inline head script, `src/layouts/Gazeta.astro:41-48`); absent = follow OS `prefers-color-scheme`; light is the default ground.
- Radio: sessionStorage queue/position/state + localStorage channel/volume (keys above).
- Visit counter: Abacus (`abacus.jasoncameron.dev`) — counted once per session, only on `*.ligaurora.com.br`; `?dev=1` sets `localStorage.aurora_dev` so the browser reads only (`src/components/Anos2000.astro:22-31`).
- Session receipt in footer: `sessionStorage.aurora_sessao_inicio`.
- No server-side state, no cookies, no auth.

## Key Abstractions

**Catalogue (`getCatalogoEnsaios`) — the unified article index:**
- Purpose: One ranked list of everything published, regardless of source; carries `origem: 'colecao' | 'publicacao'`, running `numero`, URLs, editions.
- Examples: `src/data/ensaios.js` (`getCatalogoEnsaios`, `getEdicoes`), consumed by `src/pages/index.astro`, `src/pages/publicacoes.astro`, `src/pages/edicoes.astro`, both readers, `src/pages/rss.xml.js`
- Pattern: async builder function + `getStaticPaths` fan-out

**Backend swap point (`src/data/site.js`):**
- Purpose: Single exported `posts`/`site` pair that swaps `amostras` ↔ real Substack posts when `src/data/substack.json` fills; `site.substackReal` drives the "amostra" disclaimers.
- Examples: `src/data/site.js:15,193`; documented in its header as "UM PONTO DE TROCA"
- Pattern: module façade over a JSON store — never import `substack.json` from pages.

**Slugified editions:**
- Purpose: Thematic editions (`edicoes_lista.json` + `edicao:` frontmatter) become routes.
- Examples: `slugifyEdicao()` in `src/data/ensaios.js:5-12`; `src/pages/edicoes/[slug].astro`
- Pattern: accent-stripping slug function shared by generation and readers.

**Print texture:**
- Purpose: Newsprint look via SVG filters (`#print-fx` turbulence/displacement, `#stamp-fx`, `#dither-3`) applied to `.layer-wrap`.
- Examples: `src/layouts/Gazeta.astro:70-91`, `src/styles/gazeta.css:84-95`
- Pattern: desktop-only — `filter: none` under `(pointer: coarse), (max-width: 680px)` (mobile WebKit software-rasterization guard).

**View-transition-safe JS:**
- Purpose: ClientRouter swaps the body DOM; scripts must survive it.
- Pattern: `transition:persist` on radio box/ring/ticker/footer receipt; document-level listeners re-query elements per event; per-element init guarded by `dataset.ready` and re-invoked on `astro:page-load` (see `initChrome()` at `src/layouts/Gazeta.astro:212-285`, `initRadio()`, `initLeitorTools()`).

## Entry Points

**Build/dev:**
- Location: `astro.config.mjs` (site URL only) · `package.json` scripts (`dev`, `build`, `preview`)
- Triggers: `npm run dev` / `astro dev` (AGENTS.md prescribes background mode), CI `npm run build`
- Responsibilities: static generation to `dist/`

**Site root:**
- Location: `src/pages/index.astro`
- Triggers: any visit to `/`
- Responsibilities: dateline, Amanhecer canvas, sobre/manifesto, lead post, mortos rotator, editions teaser, picks grid, subscribe CTA

**Feed endpoint:**
- Location: `src/pages/rss.xml.js` (`GET`)
- Triggers: build (static) → `dist/rss.xml`; linked from the shell head
- Responsibilities: catalogue → RSS with pt-BR language, edition categories

**Import/archival pipelines:**
- Location: `scripts/substack.mjs` (every 6h in `deploy.yml`), `scripts/arquivar-indicacoes.mjs` (`arquivar-indicacoes.yml` Mondays 08:00 UTC + on `indicacoes.json` push)
- Triggers: cron, push paths, `workflow_dispatch`
- Responsibilities: write `src/data/substack.json` / `src/data/indicacoes_acervo.json`, commit via bot

**Deployment:**
- Location: `.github/workflows/deploy.yml` → GitHub Pages (mirror, base `/Aurora/`); Vercel (primary, base `/`, `ligaurora.com.br`, builds the same `npm run build` — no committed vercel.json/wrangler.toml; platform config lives on the hosts)
- Triggers: push to `main`, `workflow_dispatch`, schedule

## Architectural Constraints

- **Runtime model:** Static output only — no Node server, no API routes, no SSR. Any "backend" behavior must be a build-time or CI-time process.
- **Threading:** Build and scripts run single-threaded Node; `engines.node >= 22.23.4` (package.json), CI Node 22.
- **Global state:** No module-level mutable state in src; runtime state lives on `window` (`window._rotTimer`, `window._sessaoTimer`, `window.__auroraAudioBound` in `src/layouts/Gazeta.astro`) and browser storage keys (`aurora_tema`, `aurora_radio_*`, `aurora_sessao_inicio`, `aurora_visita`, `aurora_dev`).
- **Circular imports:** None. Dependency graph is strictly `pages → layout/components → ensaios.js → site.js → JSON`; keep it that way (do not import `ensaios.js` from `site.js`).
- **BASE_URL discipline:** All internal links and asset URLs must be built from `import.meta.env.BASE_URL` (convention in every page + shell) — the GitHub Pages mirror lives under `/Aurora/`; root-absolute `/foo/` links break it. `astro.config.mjs` carries no base override — the base comes from the hosting platform.
- **CMS field types:** Pages CMS has no `markdown` field type — the ensaios `body` must be `type: rich-text` (`.pages.yml:215-247`), or the entire CMS config fails validation (fixed in commit e7b2ce0).
- **Payload caps:** no raster over 400KB (`scripts/optimize-images.mjs`); `dist/_astro` is 956KB/11 files after the mobile-first cut (4 woff2, 3 js, 1 css, 3 jpg); hero images are 1600w.
- **Secrets:** none in git. Wrangler/R2, Substack (public feed, no key), and the counter-reset key live only in environment variables/host config (`secrets.ABACUS_ADMIN_KEY` referenced in `.github/workflows/zerar-contador.yml`). No `.env` files present; `.env*` are gitignored.
- **Tags removed:** tag UI was removed site-wide; legacy `tag` fields remain in `src/data/site.js` amostras — do not reintroduce tag pages/filtering.
- **No test framework:** zero automated tests; verification is build + manual browse (see `TESTING.md`).

## Anti-Patterns

### Bypassing the data layer

**What happens:** A page imports `src/data/substack.json` (or another store's posts) directly and renders it.
**Why it's wrong:** `src/data/site.js` is the declared swap point — numbers, dates, authors, entity-decoding and the amostra/sample state are all normalized there. Reading raw stores forks the feed and breaks the amostra disclaimers.
**Do this instead:** consume `posts`/`site` from `src/data/site.js` and the catalogue from `src/data/ensaios.js` (`getCatalogoEnsaios`), as `src/pages/publicacoes.astro` does.

### Pages CMS `markdown` field type

**What happens:** Adding a field with `type: markdown` to `.pages.yml`.
**Why it's wrong:** the type does not exist in Pages CMS; the whole config validation fails and the CMS stops working for every collection (fixed in e7b2ce0).
**Do this instead:** `type: rich-text` for bodies (ensaios `body` in `.pages.yml`), `type: text` for plain paragraphs (`sobre`, `contato`).

### Un-guarded element listeners under view transitions

**What happens:** `document.getElementById('x').addEventListener(...)` at module scope with no rebind.
**Why it's wrong:** `ClientRouter` swaps `<body>`; the bound element is destroyed and the listener silently dies after the first navigation.
**Do this instead:** init functions guarded by `el.dataset.ready === '1'`, re-invoked on `astro:page-load` (pattern: `initChrome()`, `src/layouts/Gazeta.astro:212-285`), or document-level listeners that re-query the element per event.

### Absolute internal URLs

**What happens:** `href="/publicacoes/"` in a page or component.
**Why it's wrong:** the GitHub Pages mirror is served under base `/Aurora/`; absolute paths 404 there.
**Do this instead:** `const base = import.meta.env.BASE_URL` and `` `${base}publicacoes/` `` — the convention in every file under `src/pages/`; prefix CMS images via the `capa()` helper (`src/pages/index.astro:13`).

### Introducing a framework island

**What happens:** Adding React/Vue/Svelte components or a JS bundle dependency.
**Why it's wrong:** no framework is installed (package.json has only `astro`, `@astrojs/rss`, `fast-xml-parser`, `sanitize-html`); the established pattern is zero-dependency `.astro` markup + vanilla JS in the shell/components.
**Do this instead:** a `.astro` component under `src/components/` with inline script following the `dataset.ready` + `astro:page-load` pattern (`src/components/LeitorTools.astro`).

## Error Handling

**Strategy:** Fail soft and keep the site truthful — a missing store, feed or track must degrade to empty states, never a broken build.

**Patterns:**
- Feed fetch failure: `scripts/substack.mjs:29-33` prints a GH Actions `::warning::` and exits 0 keeping the previous `substack.json`.
- Graceful JSON: `parseJsonSafe` + empty-array fallbacks in `scripts/arquivar-indicacoes.mjs`; `Array.isArray` guards on indicacoes counts in `src/layouts/Gazeta.astro:17-21`; `getCollection('ensaios')` wrapped in try/catch in `src/data/ensaios.js`.
- Empty states are real UI: `src/pages/edicoes.astro` and `src/pages/acervo.astro` render "no editions/weeks" notices; radio shows "nenhuma faixa disponível" (`src/layouts/Gazeta.astro:462-469`); audio `error` events skip to the next track (`src/layouts/Gazeta.astro:739-743`).
- Sample truthfulness: `site.substackReal` toggles the "amostra" banners on readers/index instead of pretending demo posts are real.
- Boundary posts: readers render explicit "mais antiga"/"próxima chega antes do sol" placeholders instead of dead links (`src/pages/publicacoes/[slug].astro:76-96`).
- Client try/catch around storage and fetch (theme bootstrap, `Anos2000.astro` counter) — storage disabled/private mode must not break paint.

## Cross-Cutting Concerns

**Logging:** Build scripts log progress to stdout (`console.log`, counts); CI signals via `::warning::` annotations. No client logging.
**Validation:** Zod schema for ensaios frontmatter (`src/content.config.ts`); Pages CMS required/type fields (`.pages.yml`); defensive `Array.isArray` checks on every JSON store read; inbound Substack HTML sanitized with `sanitize-html` allowlist at ingestion (`scripts/substack.mjs:38-45`); image pipeline reports over-cap files (`scripts/optimize-images.mjs`).
**Authentication:** None for visitors — fully public site. Only the counter reset is gated, via `secrets.ABACUS_ADMIN_KEY` in `zerar-contador.yml`; keys never in the repo.
**Accessibility (structural):** WCAG 2.2.2 pause controls on every animation (marquee, rotator, ring, canvas), focus trap + `inert` backdrop in the nav panel, `aria-pressed`/`aria-expanded` on all toggles, `prefers-reduced-motion` disables filters/tilt/rotations — see `src/layouts/Gazeta.astro` and `src/styles/gazeta.css`.

---

*Architecture analysis: 2026-12-13*
