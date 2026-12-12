---
last_mapped_commit: e069483584f592342395b207bb30cb3047cc7864
last_mapped_at: 2026-12-12
---
<!-- refreshed: 2026-12-12 -->
# Architecture

**Analysis Date:** 2026-12-12
**Repository root:** `C:/Users/Caua/Desktop/Hermes/Aurora` (all paths below are relative to this root)

## System Overview

```text
┌─────────────────────────────────────────────────────────────┐
│              GitHub Pages — static hosting                   │
│        auroraart35-del.github.io/Aurora/  (base /Aurora/)   │
└──────────────────────────▲──────────────────────────────────┘
                           │ dist/ artifact (upload-pages-artifact)
┌──────────────────────────┴──────────────────────────────────┐
│              Astro 7 SSG build  (`npm run build`)            │
│   pages ──wrap──> layouts/Gazeta.astro ──import──> data/     │
│   `src/pages/`        `src/layouts/`         `src/data/`    │
└──────────────────────────▲──────────────────────────────────┘
                           │ ASTRO_BASE=/Aurora/ (.github/workflows/deploy.yml)
┌──────────────────────────┴──────────────────────────────────┐
│                     Source layer (repo)                      │
│  `src/pages/`  `src/layouts/`  `src/data/site.js`           │
│  `src/styles/gazeta.css`  `src/assets/img/`  `public/`      │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼ (runtime, browser only)
┌─────────────────────────────────────────────────────────────┐
│  Progressive-enhancement vanilla JS (inline <script> in     │
│  `src/layouts/Gazeta.astro`) — nav panel, marquee, rotator, │
│  countdown, sample form. No framework, no hydration.        │
└─────────────────────────────────────────────────────────────┘
```

There is no server. The "backend" is a build-time data module (`src/data/site.js`) that stands in for the future Substack feed; the site ships as fully pre-rendered HTML.

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Site config + content feed | `site` object (nome, substack, email, protocolo, `substackReal`/`emailReal` flags) and `posts` array (7 sample posts) — the declared single swap point ("UM PONTO DE TROCA") | `src/data/site.js` |
| Page shell | `<head>`, header/topnav, burger nav panel, footer, marquee ticker, SVG print filters (`#print-fx`, `#stamp-fx`, `#dither-3`), and ALL client-side JS via `<slot />` composition | `src/layouts/Gazeta.astro` |
| Home page | manifesto (`<details>`), lead post destaque, "nossos mortos" references rotator, synthetic picks, subscribe CTA | `src/pages/index.astro` |
| Archive index | full post ledger, sample subscribe form, next-edition countdown, method plate | `src/pages/publicacoes.astro` |
| Reader (per-post) | `getStaticPaths()` generates one page per post id; body prose, prev/next neighbor nav, `[amostra]` notice | `src/pages/publicacoes/[slug].astro` |
| Contact | email-only channel page (single `mailto:` link) + night-sea plate | `src/pages/contato.astro` |
| 404 fallback | branded "sem registro" page for unknown routes | `src/pages/404.astro` |
| Global stylesheet | design tokens (`:root` custom properties), radical reset, all component classes, `@font-face` for woff2 fonts | `src/styles/gazeta.css` |
| Processed images | 11 photos imported via ESM (Astro hashes/optimizes them); referenced as `img.src` | `src/assets/img/` |
| Verbatim static files | favicons only — copied to dist root untouched | `public/favicon.ico`, `public/favicon.svg` |
| Base-path config | `base: process.env.ASTRO_BASE ?? '/Aurora/'` | `astro.config.mjs` |
| CI deploy | push-to-main build + GitHub Pages deploy | `.github/workflows/deploy.yml` |

## Pattern Overview

**Overall:** Static Site Generation (SSG) with a single-layout slot composition and a single data module as the content seam.

**Key Characteristics:**
- **Static only.** No SSR, no API routes, no middleware, no server runtime. Astro 7 pre-renders every route at build time (`astro.config.mjs` has no `output` override → default `static`).
- **File-based routing.** Routes come 1:1 from `src/pages/`: `index.astro` → `/`, `publicacoes.astro` → `/publicacoes/`, `publicacoes/[slug].astro` → `/publicacoes/<id>/` (7 pages generated from `posts`), `contato.astro` → `/contato/`, `404.astro` → not-found.
- **One layout, one slot.** Every page wraps its content in `<Gazeta title="..." desc="...">` (`src/layouts/Gazeta.astro`); the layout owns the entire HTML document chrome. There is no `src/components/` directory — shared markup lives only in the layout, page-specific markup is inline.
- **Single data seam.** All site content and channel config live in `src/data/site.js`. The index, the archive, and every reader page import from this same module; swapping in the real Substack feed is a one-file change (per the module's own docstring).
- **Progressive enhancement.** The layout's inline `<script>` adds interactivity (nav panel with focus trap, marquee pause, references rotator, countdown, sample-form states) to static HTML using vanilla DOM APIs only. Every feature is guarded by an element-id check, so a page missing an element simply skips it.
- **Base-path discipline.** Every internal href is built from `import.meta.env.BASE_URL` (e.g. `` `${base}publicacoes/${p.id}/` ``), because the site is served from a GitHub Pages project subpath `/Aurora/`.

## Layers

**Data layer:**
- Purpose: hold all content (site config + post feed) so pages never hardcode copy or channel URLs
- Location: `src/data/site.js`
- Contains: `export const site` (line 11) and `export const posts` (line 28); post shape: `id`, `numero`, `tag`, `data`, `meta`, `titulo`, `resumo`, `tempo`, `kws`, optional `lead`/`dest` flags, `corpo` (array of paragraphs)
- Depends on: nothing (plain ESM module)
- Used by: `src/pages/index.astro`, `src/pages/publicacoes.astro`, `src/pages/publicacoes/[slug].astro`, `src/layouts/Gazeta.astro` (imports `site` for the subscribe link)

**Presentation layer:**
- Purpose: render routes and the shared page shell
- Location: `src/pages/` (routes), `src/layouts/Gazeta.astro` (shell)
- Contains: `.astro` files with frontmatter (imports + computed values) and template markup; the layout also embeds the SVG filter defs and the single client script
- Depends on: data layer, style layer, image assets
- Used by: the Astro build (route scanning)

**Style layer:**
- Purpose: enforce the "single-ink print" design system (cream paper `#fff8f7`, deep-purple ink `#200069`, amber `#ffb703` highlight)
- Location: `src/styles/gazeta.css` (486 lines, imported once at `src/layouts/Gazeta.astro:2`), fonts in `src/styles/fonts/`
- Contains: `:root` design tokens (`--ink`, `--paper`, `--ink-dim`, `--hot`, `--sol`, `--band`, `--coral`, …), global reset, component classes (`.pill`, `.cell`, `.band`, `.ledger`, `.leitor`, `.marquee`, …), `@font-face` rules pointing at `./fonts/*.woff2`
- Depends on: font files only
- Used by: the layout (global import); no scoped or module styles anywhere

**Asset layer:**
- Purpose: images and favicons
- Location: `src/assets/img/` (ESM-imported, pipeline-processed), `public/` (verbatim copy)
- Contains: 11 photos (jpg/webp) of the six referenced figures + press/rio-night imagery; `public/favicon.ico`, `public/favicon.svg`
- Depends on: nothing
- Used by: pages import images directly (e.g. `src/pages/index.astro:3-9`)

**Build/config layer:**
- Purpose: define base path, toolchain, and CI
- Location: `astro.config.mjs`, `package.json`, `tsconfig.json`, `.github/workflows/deploy.yml`
- Contains: `base` from `ASTRO_BASE` env (`astro.config.mjs:6`); single dependency `astro ^7.5.0`; `engines.node >= 22.23.4`; strict TS config extended from `astro/tsconfigs/strict` (no `.ts` source files exist yet)
- Depends on: nothing
- Used by: `npm run dev` / `npm run build` locally; GitHub Actions in CI

**Deploy layer:**
- Purpose: publish `dist/` to GitHub Pages
- Location: `.github/workflows/deploy.yml`
- Contains: build job (checkout → setup-node 22 → `npm ci` → `npm run build` with `ASTRO_BASE: /Aurora/` → upload-pages-artifact) and deploy job (`actions/deploy-pages@v4`)
- Depends on: build layer output
- Used by: pushes to `main` and `workflow_dispatch`

## Data Flow

### Primary Request Path (build-time — there is no server request path)

1. `npm run build` (or CI) loads `astro.config.mjs`; `base` resolves to `ASTRO_BASE` or `/Aurora/` (`astro.config.mjs:6`).
2. Astro scans `src/pages/`; for `src/pages/publicacoes/[slug].astro`, `getStaticPaths()` (line 5) maps every entry of `posts` from `src/data/site.js` to `{ params: { slug: p.id }, props: { p } }`, generating 7 reader pages.
3. Each page's frontmatter imports `posts`/`site` and the `Gazeta` layout, computes display values (e.g. `destaque = feed.find(f => f.lead)` at `src/pages/index.astro:23`; neighbor posts `anterior`/`proxima` at `src/pages/publicacoes/[slug].astro:12-13`), and renders HTML through the layout's `<slot />`.
4. Astro emits trailing-slash HTML + bundled CSS + hashed image assets into `dist/`; CI uploads `dist/` and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

### Secondary Flow (runtime client enhancement)

1. Browser loads a pre-rendered page; the inline `<script>` at the end of `src/layouts/Gazeta.astro` executes.
2. The script checks `matchMedia('(prefers-reduced-motion: reduce)')` once and stores `reduce`; auto-motion (rotator interval, sun auto-spin, seconds tick) is disabled or slowed when true.
3. Each feature binds only if its element exists (`document.getElementById('burger')`, `#marquee`, `#rot`, `#cd`, `#subscribe-form`, `#hoje`, `#sun`, `#manifesto`) — pages lacking an element skip that block silently.
4. State is ephemeral and DOM-local: nav-panel open flag + focus trap, rotator `idx`/`pinned`, countdown `setInterval`, marquee `.paused` class. Nothing persists across navigations (full page loads).

**State Management:**
- No runtime state store. All content state is a build-time constant module (`src/data/site.js`). UI state lives in closures inside the layout script and resets on every navigation. The sample subscribe form deliberately keeps no submitted data — it announces an `[amostra]` state via `role="status"` (`src/pages/publicacoes.astro`).

## Key Abstractions

**`site` config object:**
- Purpose: the single place channel facts live (Substack URL, contact email, protocol line) plus honesty flags — `substackReal: false` / `emailReal: false` make pages render `[amostra]` warnings
- Examples: `src/data/site.js:11`; consumed by `src/layouts/Gazeta.astro` (assine link), `src/pages/publicacoes/[slug].astro:60-64` (amostra notice)
- Pattern: plain exported object with boolean "is this real yet?" flags instead of environment branching

**`posts` feed array:**
- Purpose: the stand-in backend — index, archive, and reader all read this same array; ordering is "most recent first" (documented in the module header)
- Examples: `src/data/site.js:28`; consumed at `src/pages/index.astro:22`, `src/pages/publicacoes.astro:6`, `src/pages/publicacoes/[slug].astro:3`
- Pattern: ESM module export; neighbor navigation derived by array index (`posts[i + 1]` = older, `posts[i - 1]` = newer, `src/pages/publicacoes/[slug].astro:12-13`)

**`Gazeta` layout:**
- Purpose: the whole document chrome — head/meta, header + nav + burger panel, SVG filter defs, footer, marquee, client script — exposed to pages purely through `<slot />`
- Examples: `src/layouts/Gazeta.astro`; every page imports it (`src/pages/index.astro:2`, `src/pages/publicacoes.astro:2`, `src/pages/publicacoes/[slug].astro:2`, `src/pages/contato.astro` (implicit via wrapper), `src/pages/404.astro:2`)
- Pattern: Astro layout component with typed-ish props `{ title, desc }` destructured in frontmatter

**`BASE_URL` link prefix:**
- Purpose: makes every internal link correct under the `/Aurora/` project subpath and under local dev
- Examples: `const base = import.meta.env.BASE_URL` in all five route files + layout; used as `` `${base}publicacoes/` ``
- Pattern: frontmatter constant + template-literal hrefs; never a hardcoded `/publicacoes/`

**CSS custom-property design tokens:**
- Purpose: single-ink print discipline — one palette, declared once, referenced everywhere
- Examples: `:root` block in `src/styles/gazeta.css:38-54` (`--ink: #200069`, `--paper: #fff8f7`, `--hot`, `--sol`, `--band`, `--coral`)
- Pattern: tokens in `:root`; components consume via `var(--…)`, never raw hex (except the inline SVG brand mark, which hardcodes `#200069`/`#ffb703`/`#fff8f7`)

## Entry Points

**Home route:**
- Location: `src/pages/index.astro`
- Triggers: build → `/Aurora/`
- Responsibilities: identity surface — manifesto, lead-post destaque, references rotator (data serialized into `#rot` via `data-items={JSON.stringify(mortos)}`), synthetic picks, subscribe CTA

**Archive route:**
- Location: `src/pages/publicacoes.astro`
- Triggers: build → `/Aurora/publicacoes/`
- Responsibilities: full post ledger linking to each reader page; sample subscribe form; countdown (`#cd`)

**Reader routes (generated):**
- Location: `src/pages/publicacoes/[slug].astro`
- Triggers: `getStaticPaths()` → 7 pages `/Aurora/publicacoes/<post-id>/`
- Responsibilities: render one post's `corpo` paragraphs, prev/next navigation with edge placeholders, `[amostra]` notice when `!site.substackReal`

**Contact route:**
- Location: `src/pages/contato.astro`
- Triggers: build → `/Aurora/contato/`
- Responsibilities: single email channel + `[amostra]` label on the provisional address

**404 route:**
- Location: `src/pages/404.astro`
- Triggers: GitHub Pages serves it for unknown paths under `/Aurora/`
- Responsibilities: branded not-found with links back to home and archive

**CI deploy:**
- Location: `.github/workflows/deploy.yml`
- Triggers: push to `main`, `workflow_dispatch`
- Responsibilities: `npm ci` → `npm run build` (with `ASTRO_BASE: /Aurora/`) → upload `dist/` → deploy to Pages

**Build config:**
- Location: `astro.config.mjs`
- Triggers: every `astro dev` / `astro build` invocation
- Responsibilities: set `base` from env; nothing else (no integrations, no Vite config)

## Architectural Constraints

- **Threading:** N/A — no server. Client JS runs on the browser main thread; the only timers are the rotator (`setInterval` 3s) and countdown (1s, or 60s under reduced motion) in `src/layouts/Gazeta.astro`.
- **Global state:** no module-level mutable state. `src/data/site.js` exports are effectively read-only constants; the layout script keeps state in closures. The brand SVG is duplicated verbatim between `src/layouts/Gazeta.astro` (header) and `src/pages/index.astro` (`#sun` button) — a copy-paste invariant to preserve when editing either.
- **Circular imports:** none. Dependency graph is a DAG: pages → layout → data/styles; data imports nothing.
- **Base path:** the site MUST be built with `base=/Aurora/` for production (CI sets `ASTRO_BASE`); local dev uses the same default, so dev URLs are already `localhost:4324/Aurora/`. Any new internal link that bypasses `import.meta.env.BASE_URL` will 404 in production.
- **Single dependency:** `astro ^7.5.0` is the only package (`package.json`); no framework components, no CSS framework, no test tooling. Node `>= 22.23.4` is enforced via `engines`.
- **Language:** pt-BR only by design (`PRODUCT.md`); no i18n routing, `lang="pt-BR"` is fixed in the layout.
- **No secrets, no env files:** the repo contains no `.env` or credential files; the only env var in play is `ASTRO_BASE` (a public path prefix, set in CI).

## Anti-Patterns

### Hardcoded channel URLs that bypass the data seam

**What happens:** `src/pages/contato.astro:18` hardcodes `mailto:contato@auroracoletivo.com.br` (twice — href and link text), and `src/pages/index.astro:51,54` hardcode `https://orgaoaurora.substack.com/?utm_campaign=profile_chips` — even though `src/data/site.js` already exports `site.email` and `site.substack` as the declared single swap point.
**Why it's wrong:** the module docstring promises "when the Substack exists, swap `substack` … the pages don't change." These hardcoded strings will silently survive the swap, publishing dead/sample links.
**Do this instead:** import `site` from `src/data/site.js` and render `` `mailto:${site.email}` `` / `site.substack`, following the pattern already used in `src/layouts/Gazeta.astro` (assine link) and `src/pages/publicacoes/[slug].astro:63`.

### Orphaned duplicate font directory at repo root

**What happens:** `assets/fonts/` (4 woff2 files: arimo, bebas-neue — tracked in git) is referenced by nothing. The live fonts are `src/styles/fonts/` (8 woff2), referenced relatively from `src/styles/gazeta.css:13-34` (`url("./fonts/…")`).
**Why it's wrong:** two font directories invite editing the wrong copy; the root one is dead weight that still ships in every clone.
**Do this instead:** delete root `assets/fonts/` (or consolidate everything into `src/styles/fonts/`, which is where `gazeta.css` resolves `./fonts/`). Note `src/styles/fonts/` also carries unused bebas-neue files — same consolidation opportunity.

### Unused images in the asset pipeline

**What happens:** `src/assets/img/cruzesousa.jpg`, `src/assets/img/dawn.jpg`, and `src/assets/img/hilda.jpg` are never imported by any page or component (the other 8 are all used).
**Why it's wrong:** unreferenced files in `src/assets/` are never bundled (no cost in dist) but they accumulate as ambiguous "maybe used later" clutter with no owner.
**Do this instead:** keep images only when a page imports them (`import img from '../assets/img/x.jpg'` → `img.src`), as in `src/pages/index.astro:3-9`; delete or move unused ones to a clearly-labeled staging folder outside `src/`.

### Dead fields in the post schema

**What happens:** every post in `src/data/site.js` carries `tag`, `kws`, and (on some posts) `dest`, but no page renders any of them — verified by grep across `src/pages/` and `src/layouts/`; only `numero`, `titulo`, `resumo`, `meta`, `data`, `tempo`, `corpo`, `id`, and `lead` are consumed.
**Why it's wrong:** schema fields that nothing reads mislead future editors into thinking they affect rendering (e.g. tagging a post and seeing no change).
**Do this instead:** either render the fields (a tag chip in the ledger rows fits the existing `.ledger .row` pattern in `src/styles/gazeta.css`) or remove them from the `posts` entries and document the live schema in the `src/data/site.js` header comment.

## Error Handling

**Strategy:** graceful degradation — the site is static, so "errors" reduce to missing routes and missing DOM elements; both are handled by design rather than by try/catch.

**Patterns:**
- Branded 404: `src/pages/404.astro` renders an in-voice "sem registro" page (GitHub Pages picks it up automatically for unknown paths under `/Aurora/`).
- Element guards: every client feature in `src/layouts/Gazeta.astro` is wrapped in `if (el)` / optional chaining (`document.getElementById('ler-manifesto')?.addEventListener(...)`, `panel.querySelector('a')?.focus()`), so a page without that element skips the feature instead of throwing.
- Edge placeholders: the reader's neighbor nav renders `.vazio` spans ("esta é a mais antiga no arquivo") instead of dead links at the first/last post (`src/pages/publicacoes/[slug].astro:54-77`).
- Honest failure states: the sample subscribe form never pretends to succeed — `preventDefault()` + a `role="status"` announcement that the form is `[amostra]` (`src/layouts/Gazeta.astro` form block, `src/pages/publicacoes.astro` `#form-note`).
- Reduced-motion fallbacks: `prefers-reduced-motion` disables filters (`.layer-wrap { filter: none; }` in `src/styles/gazeta.css:86`), stops auto-spin/rotator, and slows the countdown — motion is an enhancement, never a requirement.

## Cross-Cutting Concerns

**Logging:** none — no runtime backend, no analytics scripts. The only "logs" are GitHub Actions build logs (`.github/workflows/deploy.yml`).

**Validation:** client-side only and minimal — native `required` + `type="email"` on the sample input (`src/pages/publicacoes.astro`) plus an `invalid` listener that swaps in an honest `[amostra]` message (`src/layouts/Gazeta.astro`). There is no server to validate against, by design.

**Authentication:** none — fully public static site. Anonymity is a product property (the collective is deliberately anonymous, per `PRODUCT.md`), not a security control. No cookies, no sessions, no login surfaces.

**Accessibility (cross-cutting by owner directive):** focus trap + focus return on the nav panel, `aria-expanded`/`aria-current`/`aria-pressed` state sync, visible pause controls for both auto-motion elements (marquee, rotator), `sr-only` text alternative for the ticker, AA contrast via the token palette (`src/styles/gazeta.css` + layout script).

---

*Architecture analysis: 2026-12-12*
