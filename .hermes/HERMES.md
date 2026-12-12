<!-- GSD:project-start source:PROJECT.md -->

## Project

**Aurora Coletivo — aurora-violeta**

The institutional site of Aurora Coletivo — an anonymous, digital-first experimentalist, arqueo-futurist art collective (no physical identity, no "sede"). Exactly three pages: home (manifesto/identity surface), publicações (in-site reading of the group's writing, Substack as subscription channel), contato (email only). Readers are Brazilian art/literature people arriving from links; success = a visitor understands the collective's temperament in under a minute and leaves knowing where to subscribe.

**Core Value:** A publication-as-institution façade that can be populated with real Substack content and a real contact channel **without changing its design, layout, or reading experience** — print discipline (one ink on cream paper), cold/technical/cryptic voice, zero marketing.

### Constraints

- **Tech stack**: Astro 7 static output only, zero client framework — owner simplicity constraint + GitHub Pages hosting
- **Platform**: GitHub Pages project site, base path `/aurora-violeta/` hardcoded in `astro.config.mjs`; owner mentioned GitHub + Vercel as the CMS-era infra (2026-12-12) — current deploy stays Pages
- **Brand**: owner round 2026-12-11 is binding (see Context); design system is locked — work is data/wiring/verification, never new visual direction
- **Language**: pt-BR only
- **Content**: no real Substack/email/editions exist yet — all such content ships as labeled sample until the owner provides real values
- **Budget**: free infrastructure only (no paid hosting, no DB)

<!-- GSD:project-end -->

<!-- GSD:stack-start source:codebase/STACK.md -->

## Technology Stack

## Languages

- HTML (Astro templates) `.astro` — all 5 pages + 1 layout (`src/pages/*.astro`, `src/layouts/Gazeta.astro`)
- JavaScript (ESM) — site content/config data (`src/data/site.js`), inline client scripts (`src/layouts/Gazeta.astro:100-242`)
- CSS — single hand-written stylesheet with design tokens (`src/styles/gazeta.css`, 495 lines)
- TypeScript (config only) — `tsconfig.json` extends `astro/tsconfigs/strict`; no `.ts` source files exist. `astro check` would pass trivially.
- SVG — inline icons/emblem/filters authored directly in templates (`src/layouts/Gazeta.astro:36-61`, `src/pages/index.astro:41`)

## Runtime

- Node.js `>=22.23.4` required (`package.json` engines); local machine runs v25.3.0
- npm 11.10.0
- Lockfile: present (`package-lock.json`)

## Frameworks

- Astro `^7.5.0` — the ONLY dependency. Static site generation, file-based routing, `getStaticPaths` for the reader route.
- None detected. No test runner, no test files, no `astro check` in CI.
- `astro build` → static output in `dist/` (committed to git? No — `dist/` is gitignored, built by GitHub Actions)
- `astro dev` — dev server; project convention (AGENTS.md) is `astro dev --background`, port 4324 in practice (owner pane)

## Key Dependencies

- `astro` ^7.5.0 — entire framework; site is a pure static Astro build with zero runtime client framework
- None. No CMS, no database, no API client, no UI library.

## Configuration

- No `.env` files (gitignored patterns exist but none present). No environment variables consumed by the build.
- Base path hardcoded: `astro.config.mjs` sets `base: '/aurora-violeta/'` (GitHub Pages project site). Pages consume it via `import.meta.env.BASE_URL`.
- `astro.config.mjs` — minimal: only `base`.
- `tsconfig.json` — strict Astro config, excludes `dist`.
- `.gitignore` — ignores `dist/`, `.astro/`, `node_modules/`, `.env*`, `shots/`, `.impeccable/hook.cache.json`.

## Platform Requirements

- Node >= 22.23.4, npm; `npm install` then `npm run dev` (convention: background mode per `AGENTS.md`)
- GitHub Pages static hosting at `retolc.github.io/aurora-violeta` (base `/aurora-violeta/`)
- Deploy via `.github/workflows/deploy.yml` (GitHub Actions → Pages, built on push to main)

<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->

## Conventions

## Naming Patterns

- Route files: lowercase Portuguese, kebab where multi-word — `publicacoes.astro`, `contato.astro`; dynamic segments in brackets — `[slug].astro`
- Data/style modules: single lowercase purpose name — `site.js`, `gazeta.css`
- Images: subject kebab lowercase — `camoes.jpg`, `rio-night.jpg`, `glauco.webp`
- Client script: small named arrow functions assigned to const — `setPanel`, `show`, `tick`, `render`, `nextEdition`, `pad` (`src/layouts/Gazeta.astro:108,175,183,224,231-232`)
- Page frontmatter: top-level `const`, no functions beyond `getStaticPaths` (`src/pages/publicacoes/[slug].astro:5`)
- Portuguese editorial domain terms: `destaque`, `mortos`, `feed`, `picks`, `publicacoes`, `anterior`/`proxima` (`src/pages/index.astro:14,24-26`, `src/pages/publicacoes/[slug].astro:12-13`)
- CSS custom properties: `--canvas`, `--canvas-deep`, `--ink`, `--hot`, `--sol`, `--coral`, `--green` family (`src/styles/gazeta.css:38+`)
- No type annotations anywhere (plain `.js` data, `.astro` templates); TS strict config exists but has no source to check

## Code Style

- No formatter configured (no prettier in deps, no `.prettierrc`). De facto style: 2-space indent, single quotes in JS, template literals for URLs built from `base`
- No linter configured. `astro check` is available but not run in CI or scripts.

## Import Organization

- None — all relative paths (`../`, `../../` from `[slug].astro`)

## Error Handling

- Static-render guarantees: no try/catch anywhere; degradation is by design — endpoint prev/next placeholders (`src/pages/publicacoes/[slug].astro:60-76`), 404 page (`src/pages/404.astro`)
- Client guards before touching DOM: `if (sun)`, `if (form)`, `if (cd)`, `?.` optional chaining (`src/layouts/Gazeta.astro:143,159,201,210`)
- Sample states are announced honestly, never faked (`src/layouts/Gazeta.astro:212-218`)

## Logging

- Not applicable — static site with no runtime service

## Comments

- File-header block comments explaining the owner world model and design discipline (`src/styles/gazeta.css:1-6`, `src/data/site.js:1-9`)
- Inline comments cite the owner directive or accessibility rule they implement ("owner directive: keep it simple", "WCAG 2.2.2", "F2/F4/F5" review-round refs) (`src/layouts/Gazeta.astro:103,128,163,165,199,208`)
- Sample data always carries `// AMOSTRA — trocar pelo ...` swap instructions (`src/data/site.js:13,16,22-27`)
- Not used. The `site.js` header comment plays that role for the content module.

## Function Design

## Module Design

## Content Voice (binding, from PRODUCT.md)

- Portuguese (BR) only; cold/digital/technical/cryptic register; never corporate or poetic-marketing
- Banned words: "prancha", "gazeta" (as framing), "cavaleiros do sol"
- Single ink on cream paper; amber only for highlights; times always carry BRT
- Every sample value labeled `[amostra]` and swapped via `src/data/site.js`

<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->

## Architecture

## System Overview

```text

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

- No server, no runtime framework — all interactivity is one inline vanilla-JS block in the layout (`src/layouts/Gazeta.astro:100-242`)
- `src/data/site.js` is the declared "UM PONTO DE TROCA" (single swap point): every sample/fictional value lives there, flagged `AMOSTRA`, with `substackReal`/`emailReal` booleans that pages read to render honest sample notices
- Design system is print discipline: one ink (`#200069`) on cream paper (`#fff8f7`), amber (`#ffb703`) highlights only, SVG turbulence/dither filters for print texture (owner world model, `PRODUCT.md`)
- Portuguese (BR) only, no i18n machinery

## Layers

- Purpose: hold all editorial content + site config as importable ESM
- Location: `src/data/site.js`
- Contains: `site` object (nome, substack, email, protocolo + real flags), `posts` array (id, numero, tag, data, meta, titulo, resumo, tempo, kws, lead?, dest?, corpo[])
- Depends on: nothing
- Used by: all pages + layout
- Purpose: routes + shared chrome
- Location: `src/pages/`, `src/layouts/Gazeta.astro`
- Contains: Astro templates with frontmatter logic (feed filtering, getStaticPaths, prev/next)
- Depends on: content layer, stylesheet, image assets
- Used by: Astro router at build time
- Purpose: nav panel focus trap, marquee/rotator pause, sun spin, manifesto hash deep-link, client dateline, sample form, countdown to next Friday 08:00 UTC
- Location: `src/layouts/Gazeta.astro:100-242` (single `<script>`)
- Depends on: DOM ids only (`#burger`, `#marquee`, `#sun`, `#manifesto`, `#rot`, `#hoje`, `#subscribe-form`, `#cd`)
- Used by: browser at runtime; respects `prefers-reduced-motion`

## Data Flow

### Primary Request Path (build)

### Reader navigation

- None at runtime. The rotator keeps `idx`/`pinned` in closure (`Gazeta.astro:169`); countdown re-derives from `Date.now()` each tick (`Gazeta.astro:224-239`)

## Key Abstractions

- Purpose: every sample value in one module; flipping `substackReal`/`emailReal` switches pages from sample notices to real-channel framing
- Examples: `src/data/site.js:11-20` (site), `:28-140` (posts)
- Pattern: named ESM exports consumed by frontmatter
- Purpose: single-ink print texture (turbulence + displacement + 3-level dither)
- Examples: `src/layouts/Gazeta.astro:36-57` (`#print-fx`, `#stamp-fx`, `#dither-3`)
- Pattern: hidden inline SVG `<defs>`, referenced via `filter:url(#print-fx)`

## Entry Points

- Location: `package.json` scripts → `astro build`
- Triggers: `npm run build`, or push to `main` (`.github/workflows/deploy.yml`)
- Responsibilities: emit static `dist/`
- Location: `npm run dev` (convention: `astro dev --background`, `AGENTS.md`)
- Responsibilities: local server with base `/aurora-violeta/`

## Architectural Constraints

- **Threading:** N/A (build-time only; client JS is single-threaded DOM work)
- **Global state:** none shared; all client state is per-widget closure in `src/layouts/Gazeta.astro:100-242`
- **Circular imports:** none — dependency graph is pages → layout/data/styles (one direction)
- **Static-only:** any future dynamic feature (CMS, search, forms backend) breaks the no-backend constraint in `PRODUCT.md` and needs an explicit owner decision

## Anti-Patterns

### Hardcoded issue numbers alongside data-driven feed

### Page-local content vs the swap point

### Duplicate channel value

## Error Handling

- `404.astro` — in-voice "sem registro" page with recovery links (`src/pages/404.astro`)
- Sample form never fakes success: submit announces "formulário é de amostra" (`src/layouts/Gazeta.astro:212-215`), invalid email gets its own notice (`:216-218`)
- Missing prev/next renders textual placeholders instead of broken links (`src/pages/publicacoes/[slug].astro:60-76`)

## Cross-Cutting Concerns

<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->

## Project Skills

No project skills found. Add skills to any of: `.hermes/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->

## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-fast` for a trivial task inline, with no subagents and no PLAN.md
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->

## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
