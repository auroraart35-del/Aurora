---
last_mapped_commit: 2e6d3d61c60f3b3ab1d23809318a201facc99c78
last_mapped_at: 2026-12-12
---
# Codebase Structure

**Analysis Date:** 2026-12-12 (re-baseline stamp: code unchanged since f0d2c5f; only docs commits followed)

## Directory Layout

```
Aurora/
├── astro.config.mjs        # Astro config — base path from ASTRO_BASE env (default /Aurora/)
├── package.json            # "aurora" — astro, fast-xml-parser, sanitize-html; Node >=22.23.4
├── tsconfig.json           # extends astro/tsconfigs/strict, excludes dist
├── .pages.yml              # static-cms config (indicacoes collection + public/uploads media) — NO /admin route
├── AGENTS.md               # dev-server notes for AI agents (background astro dev)
├── PRODUCT.md              # product/vision notes
├── README.md               # Astro starter boilerplate readme
├── scripts/
│   └── substack.mjs        # CI ingestion: Substack RSS → src/data/substack.json
├── src/
│   ├── data/               # single data swap point
│   │   ├── site.js         # exports `site` + `posts` (real feed or amostras)
│   │   ├── substack.json   # generated feed cache (committed, CI-updated)
│   │   └── indicacoes.json # weekly picks, edited via .pages.yml CMS
│   ├── layouts/
│   │   └── Gazeta.astro    # the only layout: chrome, SVG filters, all client JS
│   ├── pages/
│   │   ├── index.astro     # home
│   │   ├── publicacoes.astro       # archive index
│   │   ├── publicacoes/[slug].astro # reader (getStaticPaths per post)
│   │   ├── contato.astro   # contact
│   │   └── 404.astro       # not-found
│   ├── styles/
│   │   ├── gazeta.css      # the only stylesheet (489 lines)
│   │   └── fonts/          # self-hosted woff2 (arimo, archivo-black, bebas-neue) — USED
│   └── assets/
│       └── img/            # imported images (jpg/webp) processed by Astro
├── public/
│   ├── favicon.ico / favicon.svg
│   └── uploads/            # CMS media output (served at /uploads) + .gitkeep
├── assets/
│   └── fonts/              # ORPHANED font copies — nothing references this directory
├── docs/
│   └── ensaio.md           # owner's essay — source of the site's editorial voice
├── .github/workflows/
│   └── deploy.yml          # CI: fetch feed → commit → build (ASTRO_BASE=/Aurora/) → Pages deploy
├── .planning/              # GSD planning data (not app code)
├── .impeccable/            # design-review tool data (not app code)
├── .hermes/                # agent config (HERMES.md)
├── .vscode/                # editor settings
└── shots/                  # design screenshots (gitignored)
```

## Directory Purposes

**`src/pages/`:**
- Purpose: File-based routes; each `.astro` file is one page.
- Contains: 5 pages. Dynamic route `publicacoes/[slug].astro` expands at build time from `posts`.
- Key files: `src/pages/index.astro`, `src/pages/publicacoes/[slug].astro`

**`src/layouts/`:**
- Purpose: Shared page shell. Single layout — every page wraps in `<Gazeta>`.
- Contains: `src/layouts/Gazeta.astro` (header/nav/footer/marquee, SVG print filters, the entire client-side script).
- Key files: `src/layouts/Gazeta.astro`

**`src/data/`:**
- Purpose: All content and site metadata. The "UM PONTO DE TROCA" — pages never read JSON feeds directly.
- Contains: `src/data/site.js` (logic + amostra content), `src/data/substack.json` (generated), `src/data/indicacoes.json` (CMS-edited).
- Key files: `src/data/site.js`

**`src/styles/`:**
- Purpose: Global styling. One stylesheet, imported once by the layout (`src/layouts/Gazeta.astro:2`).
- Contains: `src/styles/gazeta.css`, `src/styles/fonts/*.woff2` (referenced relatively from the CSS).
- Key files: `src/styles/gazeta.css`

**`src/assets/img/`:**
- Purpose: Images that pages `import` (Astro processes/optimizes them; `.src` used in markup).
- Contains: `camoes.jpg`, `pessoa.jpg`, `nietzsche.jpg`, `deleuze.webp`, `marinetti.jpg`, `junger.jpg`, `press.jpg`, `metodo.jpg`, `rio-night.jpg`, `hilda.jpg`, `cruzesousa.jpg`, `dawn.jpg`.
- Key files: imported in `src/pages/index.astro:5-11`, `src/pages/publicacoes.astro:3`, `src/pages/contato.astro:3`

**`public/`:**
- Purpose: Files copied verbatim to `dist/` root; referenced by absolute-from-base URL.
- Contains: `public/favicon.svg` (linked in layout), `public/uploads/` (CMS media target, `.pages.yml:1-3`).
- Key files: `public/favicon.svg`, `public/uploads/.gitkeep`

**`scripts/`:**
- Purpose: Build/CI-time Node scripts, never imported by site code.
- Contains: `scripts/substack.mjs` (RSS ingestion).
- Key files: `scripts/substack.mjs`

**`assets/` (repo root):**
- Purpose: Orphaned — `assets/fonts/` duplicates font files but no CSS/TSX references it; the live fonts are `src/styles/fonts/`. Do not add to it.

**`docs/`:**
- Purpose: Editorial reference material.
- Contains: `docs/ensaio.md` (owner's essay; the manifesto on the home page derives from it).

**`.github/workflows/`:**
- Purpose: CI/CD.
- Contains: `.github/workflows/deploy.yml` — runs `scripts/substack.mjs`, commits new `src/data/substack.json`, builds with `ASTRO_BASE=/Aurora/`, deploys to GitHub Pages. Cron every 6 hours.

## Key File Locations

**Entry Points:**
- `src/pages/index.astro`: Home route (`/Aurora/`)
- `src/pages/publicacoes/[slug].astro`: `getStaticPaths()` — the only dynamic-route generator
- `scripts/substack.mjs`: CI content-ingestion entry point
- `.github/workflows/deploy.yml`: pipeline entry point

**Configuration:**
- `astro.config.mjs`: base path (`process.env.ASTRO_BASE ?? '/Aurora/'`)
- `package.json`: deps + scripts (`dev`, `build`, `preview`, `astro`); engines Node >=22.23.4
- `tsconfig.json`: `astro/tsconfigs/strict`
- `.pages.yml`: static-cms collections/media config (config only — no admin UI route exists)

**Core Logic:**
- `src/data/site.js`: feed selection (`temSubstack`), amostra content, date formatting (`fmt`), `posts` export
- `src/layouts/Gazeta.astro`: nav/marquee/rotator/countdown client behavior (lines 100-237)
- `scripts/substack.mjs`: fetch, sanitize (`sanitize-html`), merge, write feed

**Testing:**
- Not detected — no test framework, no test files, no `test` script in `package.json`.

## Naming Conventions

**Files:**
- Pages: lowercase, Portuguese, matching the public URL (`publicacoes.astro`, `contato.astro`); dynamic segments in brackets (`[slug].astro`).
- Data: lowercase `.js`/`.json` (`site.js`, `substack.json`, `indicacoes.json`).
- Styles: single descriptive name (`gazeta.css`).
- Scripts: `.mjs` extension for Node ESM (`scripts/substack.mjs`).

**Directories:**
- Astro-conventional: `src/pages`, `src/layouts`, `src/data`, `src/styles`, `src/assets`, `public`, `scripts`.
- No `src/components/` exists; if one is added, use kebab/lowercase `.astro` filenames.

**Code (observed, follow it):**
- Use Portuguese domain terms in identifiers and copy (`posts`, `amostras`, `destaque`, `feed`, `capa()` helper).
- Post objects use short lowercase keys: `id`, `numero`, `data`, `meta`, `titulo`, `resumo`, `tempo`, `kws`, `lead`, `dest`, `corpo` / `html`.
- CSS classes: lowercase kebab-case (`leitor-nav`, `picks-grid`, `stamp-row`).
- Element IDs: lowercase (`#burger`, `#marquee`, `#cd`, `#hoje`).
- Comments are Portuguese; sample/placeholder data is marked `AMOSTRA`.

## Where to Add New Code

**New page/route:**
- Primary code: `src/pages/<nome>.astro`, wrapping content in `<Gazeta title=... desc=...>` (see `src/pages/contato.astro` as the minimal example)
- Internal links: build from `import.meta.env.BASE_URL` (pattern in `src/layouts/Gazeta.astro:17-22`)

**New post/content:**
- Real content: comes from Substack via `scripts/substack.mjs` → `src/data/substack.json` — do not hand-edit the JSON.
- Sample content: add an object to the `amostras` array in `src/data/site.js:32` (fields: `id`, `numero`, `tag` [unused legacy], `data`, `meta`, `titulo`, `resumo`, `tempo`, `kws`, `lead`, `dest`, `corpo`).
- Weekly picks: edit `src/data/indicacoes.json` (or via the `.pages.yml` CMS once an admin route exists).

**New component:**
- Implementation: there is no components layer; extend `src/layouts/Gazeta.astro` for shared chrome, or inline markup in the page. If a reusable fragment is truly needed, create `src/components/` (new directory) with a lowercase `.astro` file.

**New shared behavior/JS:**
- Add an existence-guarded block to the inline script in `src/layouts/Gazeta.astro` (pattern: `const el = document.getElementById('x'); if (el) { ... }`, e.g. the countdown at lines 218-236). Respect `prefers-reduced-motion` via the `reduce` flag (line 101).

**New image:**
- Page-imported/optimized images: `src/assets/img/` + `import` in the page frontmatter (use `.src`, as `src/pages/index.astro:5-11`).
- CMS-uploaded or verbatim-served files: `public/` (uploads go to `public/uploads/`, served at `/uploads` per `.pages.yml`).

**New style:**
- Append to `src/styles/gazeta.css` (single stylesheet, imported only by `src/layouts/Gazeta.astro:2`). Fonts go in `src/styles/fonts/` with a relative `@font-face` (pattern at `src/styles/gazeta.css:8-34`).

**New CI/build script:**
- `scripts/*.mjs`; wire into `.github/workflows/deploy.yml` before the Build step.

## Special Directories

**`dist/`:**
- Purpose: Astro build output (deployed to GitHub Pages)
- Generated: Yes
- Committed: No (gitignored)

**`.astro/`:**
- Purpose: Astro-generated types/cache
- Generated: Yes
- Committed: No (gitignored)

**`node_modules/`:**
- Purpose: Dependencies
- Generated: Yes (`npm ci`)
- Committed: No (gitignored)

**`public/uploads/`:**
- Purpose: CMS media output directory (`.pages.yml` maps input `public/uploads` → output `/uploads`)
- Generated: Content yes (CMS/editor uploads), directory committed via `.gitkeep`
- Committed: Yes

**`shots/`:**
- Purpose: Design-review screenshots
- Generated: Yes (tooling)
- Committed: No (gitignored)

**`.planning/`, `.impeccable/`, `.hermes/`:**
- Purpose: GSD planning data, design-review tool data, agent config — not application code
- Generated: Mixed
- Committed: Per their own gitignore rules; exclude from app-code exploration

---

*Structure analysis: 2026-12-12*
