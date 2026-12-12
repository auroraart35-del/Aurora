---
last_mapped_commit: 8b16181af8bbdb0c26cb530b9fa44f9b98efbb59
last_mapped_at: 2026-12-12
---
<!-- refreshed: 2026-12-12 -->
# Architecture

**Analysis Date:** 2026-12-12

## System Overview

```text
┌─────────────────────────────────────────────────────────────┐
│                        Pages (routes)                        │
│  `src/pages/index.astro` · `publicacoes.astro`              │
│  `publicacoes/[slug].astro` · `contato.astro` · `404.astro` │
├──────────────────────────┬──────────────────────────────────┤
│   Layout (chrome)        │   Content data (swap point)      │
│  `src/layouts/           │  `src/data/site.js`              │
│   Gazeta.astro`          │  (site config + posts[])         │
├──────────────────────────┴──────────────────────────────────┤
│              Single stylesheet + design tokens               │
│                  `src/styles/gazeta.css`                     │
├─────────────────────────────────────────────────────────────┤
│        Client script (vanilla JS, progressive               │
│        enhancement only) `src/layouts/Gazeta.astro:100-242` │
└──────────────────────────┬──────────────────────────────────┘
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Static HTML output → GitHub Pages                          │
│  `dist/` (gitignored, built by .github/workflows/deploy.yml)│
└─────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Layout | HTML shell, header/nav/marquee/footer, SVG print filters, ALL client interactivity | `src/layouts/Gazeta.astro` |
| Home | Manifesto, destaque feed, references rotator, picks, subscribe CTA | `src/pages/index.astro` |
| Archive index | Ledger of all posts, sample subscribe form, countdown mount | `src/pages/publicacoes.astro` |
| Reader | One post page per `posts[].id` via `getStaticPaths`, prev/next nav | `src/pages/publicacoes/[slug].astro` |
| Contact | Email-only channel, turno plate | `src/pages/contato.astro` |
| 404 | "sem registro" page with recovery links | `src/pages/404.astro` |
| Content module | Single swap point: site config + posts array (sample content) | `src/data/site.js` |
| Styles | Design tokens, print-fx aesthetic, all component classes | `src/styles/gazeta.css` |

## Pattern Overview

**Overall:** Static site generation, content-as-module, progressive enhancement

**Key Characteristics:**
- No server, no runtime framework — all interactivity is one inline vanilla-JS block in the layout (`src/layouts/Gazeta.astro:100-242`)
- `src/data/site.js` is the declared "UM PONTO DE TROCA" (single swap point): every sample/fictional value lives there, flagged `AMOSTRA`, with `substackReal`/`emailReal` booleans that pages read to render honest sample notices
- Design system is print discipline: one ink (`#200069`) on cream paper (`#fff8f7`), amber (`#ffb703`) highlights only, SVG turbulence/dither filters for print texture (owner world model, `PRODUCT.md`)
- Portuguese (BR) only, no i18n machinery

## Layers

**Content layer:**
- Purpose: hold all editorial content + site config as importable ESM
- Location: `src/data/site.js`
- Contains: `site` object (nome, substack, email, protocolo + real flags), `posts` array (id, numero, tag, data, meta, titulo, resumo, tempo, kws, lead?, dest?, corpo[])
- Depends on: nothing
- Used by: all pages + layout

**Presentation layer:**
- Purpose: routes + shared chrome
- Location: `src/pages/`, `src/layouts/Gazeta.astro`
- Contains: Astro templates with frontmatter logic (feed filtering, getStaticPaths, prev/next)
- Depends on: content layer, stylesheet, image assets
- Used by: Astro router at build time

**Behavior layer:**
- Purpose: nav panel focus trap, marquee/rotator pause, sun spin, manifesto hash deep-link, client dateline, sample form, countdown to next Friday 08:00 UTC
- Location: `src/layouts/Gazeta.astro:100-242` (single `<script>`)
- Depends on: DOM ids only (`#burger`, `#marquee`, `#sun`, `#manifesto`, `#rot`, `#hoje`, `#subscribe-form`, `#cd`)
- Used by: browser at runtime; respects `prefers-reduced-motion`

## Data Flow

### Primary Request Path (build)

1. `astro build` walks `src/pages/` (`astro.config.mjs` base `/aurora-violeta/`)
2. Each page imports `posts`/`site` from `src/data/site.js`; `[slug].astro` generates one HTML file per post via `getStaticPaths` (`src/pages/publicacoes/[slug].astro:5-7`)
3. `index.astro` splits the feed: `destaque = posts.find(f => f.lead)` for the hero card, remainder in the second ledger (`src/pages/index.astro:25,108`)
4. Output: static HTML/CSS/JS in `dist/`, uploaded to GitHub Pages by `deploy.yml`

### Reader navigation

1. Ledger row links to `publicacoes/<id>/` (`src/pages/publicacoes.astro:62`)
2. Reader computes `anterior = posts[i+1]` / `proxima = posts[i-1]` for prev/next (`src/pages/publicacoes/[slug].astro:11-13`)
3. Endpoints render "mais antiga"/"próxima chega" placeholders (`[slug].astro:60-76`)

**State Management:**
- None at runtime. The rotator keeps `idx`/`pinned` in closure (`Gazeta.astro:169`); countdown re-derives from `Date.now()` each tick (`Gazeta.astro:224-239`)

## Key Abstractions

**The swap point (`site.js`):**
- Purpose: every sample value in one module; flipping `substackReal`/`emailReal` switches pages from sample notices to real-channel framing
- Examples: `src/data/site.js:11-20` (site), `:28-140` (posts)
- Pattern: named ESM exports consumed by frontmatter

**Print-fx filters:**
- Purpose: single-ink print texture (turbulence + displacement + 3-level dither)
- Examples: `src/layouts/Gazeta.astro:36-57` (`#print-fx`, `#stamp-fx`, `#dither-3`)
- Pattern: hidden inline SVG `<defs>`, referenced via `filter:url(#print-fx)`

## Entry Points

**Build entry:**
- Location: `package.json` scripts → `astro build`
- Triggers: `npm run build`, or push to `main` (`.github/workflows/deploy.yml`)
- Responsibilities: emit static `dist/`

**Dev entry:**
- Location: `npm run dev` (convention: `astro dev --background`, `AGENTS.md`)
- Responsibilities: local server with base `/aurora-violeta/`

## Architectural Constraints

- **Threading:** N/A (build-time only; client JS is single-threaded DOM work)
- **Global state:** none shared; all client state is per-widget closure in `src/layouts/Gazeta.astro:100-242`
- **Circular imports:** none — dependency graph is pages → layout/data/styles (one direction)
- **Static-only:** any future dynamic feature (CMS, search, forms backend) breaks the no-backend constraint in `PRODUCT.md` and needs an explicit owner decision

## Anti-Patterns

### Hardcoded issue numbers alongside data-driven feed

**What happens:** "nº 007" appears literally in `src/pages/index.astro:35`, `src/pages/index.astro:123`, and `src/layouts/Gazeta.astro:203` (client dateline rewrite), while the hero card is data-driven via `posts.find(f => f.lead)`.
**Why it's wrong:** when the lead post changes, three literals silently disagree with the feed.
**Do this instead:** derive from the data: `posts.find(f => f.lead).numero` (pattern already at `src/pages/index.astro:25`).

### Page-local content vs the swap point

**What happens:** `mortos` (references) and `picks` (indicações) arrays are hardcoded in `src/pages/index.astro:14-31`; the manifesto text is inline paragraphs in `src/pages/index.astro:76-80` duplicating `docs/ensaio.md`.
**Why it's wrong:** violates the module's own "UM PONTO DE TROCA" principle (`src/data/site.js:1-9`); editing content requires touching page templates.
**Do this instead:** move editorial arrays into `src/data/site.js` exports when content goes real.

### Duplicate channel value

**What happens:** `src/pages/contato.astro:18` hardcodes `contato@auroracoletivo.com.br` instead of using `site.email` (`src/data/site.js:17`).
**Why it's wrong:** the email swap point is bypassed; flipping `emailReal` won't update the page.
**Do this instead:** render `{site.email}` from the module.

## Error Handling

**Strategy:** honest degradation, no crashes possible (static)

**Patterns:**
- `404.astro` — in-voice "sem registro" page with recovery links (`src/pages/404.astro`)
- Sample form never fakes success: submit announces "formulário é de amostra" (`src/layouts/Gazeta.astro:212-215`), invalid email gets its own notice (`:216-218`)
- Missing prev/next renders textual placeholders instead of broken links (`src/pages/publicacoes/[slug].astro:60-76`)

## Cross-Cutting Concerns

**Logging:** none (static site)
**Validation:** browser-native only — `input[type=email] required` + `invalid` event listener (`src/pages/publicacoes.astro:52`, `src/layouts/Gazeta.astro:216`)
**Authentication:** none

---

*Architecture analysis: 2026-12-12*
