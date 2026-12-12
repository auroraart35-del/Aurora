---
last_mapped_commit: e069483584f592342395b207bb30cb3047cc7864
last_mapped_at: 2026-12-12
---
# Codebase Structure

**Analysis Date:** 2026-12-12
**Repository root:** `C:/Users/Caua/Desktop/Hermes/Aurora` (all paths below are relative to this root)

## Directory Layout

```
Aurora/
├── .github/
│   └── workflows/
│       └── deploy.yml        # CI: npm ci → astro build (ASTRO_BASE=/Aurora/) → GitHub Pages
├── .vscode/
│   ├── extensions.json       # recommends astro-build.astro-vscode
│   └── launch.json           # "Development server" launch → astro dev
├── assets/
│   └── fonts/                # ⚠ ORPHANED — 4 woff2 (arimo, bebas-neue), referenced by nothing;
│                             #   live fonts are in src/styles/fonts/. Delete candidate.
├── docs/
│   └── ensaio.md             # owner's group essay — the editorial-voice source text (real content)
├── public/
│   ├── favicon.ico           # verbatim-copied to dist root
│   └── favicon.svg           # linked from layout <head> via BASE_URL
├── src/
│   ├── assets/
│   │   └── img/              # 11 photos, ESM-imported by pages (pipeline-processed)
│   ├── data/
│   │   └── site.js           # THE content seam: `site` config + `posts` feed (7 sample posts)
│   ├── layouts/
│   │   └── Gazeta.astro      # the only layout: head/nav/footer/marquee/SVG filters/client JS
│   ├── pages/
│   │   ├── 404.astro         # not-found route
│   │   ├── contato.astro     # /contato/
│   │   ├── index.astro       # / (home)
│   │   ├── publicacoes.astro # /publicacoes/ (archive index)
│   │   └── publicacoes/
│   │       └── [slug].astro  # /publicacoes/<id>/ ×7 via getStaticPaths()
│   └── styles/
│       ├── fonts/            # 8 woff2 (arimo, archivo-black, bebas-neue) — @font-face targets
│       └── gazeta.css        # the only stylesheet: tokens, reset, all component classes
├── AGENTS.md                 # agent/dev instructions (astro dev --background workflow)
├── PRODUCT.md                # product brief: owner constraints, brand commitments, voice rules
├── README.md                 # stock Astro starter readme (not project-specific)
├── astro.config.mjs          # base: process.env.ASTRO_BASE ?? '/Aurora/' — nothing else
├── package.json              # single dep: astro ^7.5.0; engines node >=22.23.4
├── package-lock.json
└── tsconfig.json             # extends astro/tsconfigs/strict; excludes dist
```

Generated / ignored (not part of the source structure): `dist/` (build output), `.astro/` (generated types), `node_modules/`, `shots/` and `.impeccable/hook.cache.json` (design-review artifacts, gitignored), `.planning/` and `.hermes/` (agent workspace — committed but not site code).

## Directory Purposes

**`src/pages/`:**
- Purpose: file-based routing — every `.astro` file here is a route; subdirectories become URL segments
- Contains: 5 route files; `publicacoes/[slug].astro` is the only dynamic route (7 static pages generated from `posts` at build time)
- Key files: `index.astro` (home), `publicacoes.astro` (archive), `publicacoes/[slug].astro` (reader), `404.astro`, `contato.astro`

**`src/layouts/`:**
- Purpose: shared document chrome — exactly one layout for the whole site
- Contains: `Gazeta.astro` — `<head>`/meta, header + topnav + burger panel, SVG print-filter defs (`#print-fx`, `#stamp-fx`, `#dither-3`), footer, marquee ticker, and the single inline client `<script>`; pages compose via `<slot />`
- Key files: `Gazeta.astro`

**`src/data/`:**
- Purpose: the "backend" seam — all site content in one ESM module so index/archive/reader stay in sync and the future Substack swap is a one-file change
- Contains: `site.js` exporting `site` (nome, substack, substackReal, email, emailReal, protocolo) and `posts` (array, most-recent-first; fields: `id`, `numero`, `tag`, `data`, `meta`, `titulo`, `resumo`, `tempo`, `kws`, `lead?`, `dest?`, `corpo[]`)
- Key files: `site.js`

**`src/styles/`:**
- Purpose: the entire design system — single-ink print discipline (cream `#fff8f7` paper, purple `#200069` ink, amber `#ffb703` highlight)
- Contains: `gazeta.css` (tokens in `:root`, radical global reset, all component classes) + `fonts/` woff2 files referenced relatively (`url("./fonts/…")`)
- Key files: `gazeta.css`

**`src/assets/img/`:**
- Purpose: images that go through Astro's asset pipeline (hashed URLs, optimized) — imported per page, never referenced by path string
- Contains: 11 jpg/webp photos; 8 are imported (6 figure portraits + press + rio-night), 3 are currently unused (`cruzesousa.jpg`, `dawn.jpg`, `hilda.jpg`)
- Key files: imported at `src/pages/index.astro:3-9`, `src/pages/contato.astro:3`, `src/pages/publicacoes.astro:3`

**`public/`:**
- Purpose: verbatim static files copied to the dist root with no processing — reserved for files that must keep exact URLs (favicons)
- Contains: `favicon.ico`, `favicon.svg`
- Key files: `favicon.svg` (linked from `Gazeta.astro` head)

**`assets/fonts/` (root):**
- Purpose: none — orphaned duplicate of font files; nothing imports or references it (the CSS resolves `./fonts/` against `src/styles/`)
- Contains: 4 woff2 (arimo-latin/-ext, bebas-neue-400-latin/-ext), tracked in git
- Key files: deletion candidate; do not add fonts here

**`docs/`:**
- Purpose: source/reference material, not site code
- Contains: `ensaio.md` — the owner's essay quoted (in full) as the manifesto in `src/pages/index.astro`; the editorial-voice baseline
- Key files: `ensaio.md`

**`.github/workflows/`:**
- Purpose: deployment automation
- Contains: `deploy.yml` — on push to `main`: checkout → setup-node 22 → `npm ci` → `npm run build` with `ASTRO_BASE: /Aurora/` → upload `dist/` → `actions/deploy-pages@v4`
- Key files: `deploy.yml`

## Key File Locations

**Entry Points:**
- `src/pages/index.astro`: home route (`/Aurora/`)
- `src/pages/publicacoes.astro`: archive route (`/Aurora/publicacoes/`)
- `src/pages/publicacoes/[slug].astro`: reader route generator — `getStaticPaths()` at line 5 maps `posts` → 7 pages
- `src/pages/contato.astro`: contact route (`/Aurora/contato/`)
- `src/pages/404.astro`: not-found fallback
- `.github/workflows/deploy.yml`: CI entry point (build + Pages deploy)

**Configuration:**
- `astro.config.mjs`: base path only — `process.env.ASTRO_BASE ?? '/Aurora/'` (line 6); no integrations, no Vite overrides
- `package.json`: scripts (`dev`, `build`, `preview`, `astro`), single dependency `astro ^7.5.0`, `engines.node >= 22.23.4`
- `tsconfig.json`: extends `astro/tsconfigs/strict`, excludes `dist` (no `.ts`/`.tsx` source files exist yet)
- `.gitignore`: ignores `dist/`, `.astro/`, `node_modules/`, `.env*`, `shots/`, `.impeccable/hook.cache.json`
- `.vscode/launch.json`: dev-server launch config (`./node_modules/.bin/astro dev`)

**Core Logic:**
- `src/data/site.js`: all content — `site` config (line 11) + `posts` feed (line 28). This is the file to edit to add/change publications or swap in the real Substack.
- `src/layouts/Gazeta.astro`: page shell + ALL client-side JS (nav focus trap, marquee pause, references rotator, countdown, sample-form states, reduced-motion handling) in one inline `<script>`
- `src/styles/gazeta.css`: every visual rule; design tokens at `:root` (lines 38-54)

**Content/Reference:**
- `PRODUCT.md`: binding owner constraints (exactly 3 pages, pt-BR only, anonymous digital-first, banned words, color/typography commitments) — read before writing copy or UI
- `docs/ensaio.md`: the real essay behind the manifesto and editorial voice
- `AGENTS.md`: dev-server workflow (`astro dev --background`, manage via `astro dev stop/status/logs`)

**Testing:**
- Not detected — no test framework, no test files, no test script in `package.json`. (Verification is manual: `npm run build` + visual check; a dev server runs on :4324.)

## Naming Conventions

**Files:**
- Pages/routes: lowercase Portuguese, no hyphens (`index.astro`, `publicacoes.astro`, `contato.astro`); dynamic segments in brackets (`[slug].astro`)
- Layouts/components: PascalCase (`Gazeta.astro`)
- Data modules: lowercase, domain-named (`site.js`)
- Stylesheets: lowercase, project-named (`gazeta.css`)
- Images: lowercase, descriptive (`rio-night.jpg`, `nietzsche.jpg` — hyphenated when multi-word)
- Fonts: `<family>-<weight>-<subset>.woff2` (`archivo-black-400-latin-ext.woff2`)

**Directories:**
- lowercase plural for collections (`pages`, `layouts`, `styles`, `assets`, `fonts`, `img`); singular for single-purpose (`data`, `public`, `docs`)

**Code identifiers (within frontmatter/script):**
- camelCase for variables and functions (`destaque`, `nextEdition`, `setPanel`); kebab-case for DOM ids and CSS classes (`subscribe-form`, `leitor-nav`, `social-cell`)
- Post object fields: short lowercase Portuguese (`numero`, `titulo`, `resumo`, `corpo`, `kws`)
- Content language: pt-BR everywhere (UI copy, post fields, comments in `site.js` are Portuguese with occasional English technical notes)

## Where to Add New Code

**New page/route:**
- Primary code: `src/pages/<nome>.astro` — wrap content in `<Gazeta title="…" desc="…">`; build every internal href with `const base = import.meta.env.BASE_URL` (pattern: `src/pages/contato.astro`)
- Caution: `PRODUCT.md` binds the site to "exactly 3 pages" (home, publicações, contato) — a 4th page needs owner sign-off

**New publication/post:**
- Append an object to `posts` in `src/data/site.js` (most-recent-first), with fields `id` (unique kebab slug — becomes the URL), `numero`, `tag`, `data`, `meta`, `titulo`, `resumo`, `tempo`, `kws`, `corpo` (array of paragraph strings). The index, archive, and reader pages pick it up automatically via `getStaticPaths()` (`src/pages/publicacoes/[slug].astro:5`) — no page edits needed.
- To mark the home-page destaque: set `lead: true` on exactly one post (consumed at `src/pages/index.astro:23`).

**New real-channel swap (Substack goes live):**
- Edit `src/data/site.js` only: set `substack` to the real URL, flip `substackReal: true`, replace `posts` with the real feed. Also fix the two hardcoded URLs flagged in ARCHITECTURE.md anti-patterns (`src/pages/contato.astro:18`, `src/pages/index.astro:51,54`) so they read from `site`.

**New component:**
- Implementation: create `src/components/` (does not exist yet — the site currently has zero components; repeated markup lives inline in pages or in `Gazeta.astro`). If you add one, PascalCase filename, import into the page's frontmatter, and keep it presentational — data stays in `src/data/site.js`.

**New image:**
- Optimized/pipeline image: `src/assets/img/<name>.<ext>` + ESM import in the page (`import img from '../assets/img/<name>.jpg'`, use `img.src`) — pattern at `src/pages/index.astro:3-9`
- Verbatim file with a fixed URL: `public/<name>` (only for things like favicons that must not be hashed)

**New style/rule:**
- `src/styles/gazeta.css` — the single stylesheet. Add tokens to `:root` (lines 38-54) and component classes near their section comments; never inline hex values when a token exists (ink `--ink`, paper `--paper`, highlight `--sol`/amber, accent `--coral`).
- New font: drop the woff2 into `src/styles/fonts/` and add an `@font-face` block at the top of `gazeta.css` following the existing relative-URL pattern (`url("./fonts/<file>.woff2")`).

**New client behavior:**
- `src/layouts/Gazeta.astro` inline `<script>` — guard with `if (document.getElementById('<id>'))`, respect the existing `reduce` (prefers-reduced-motion) flag, and add a visible pause/stop control if the behavior auto-runs (owner WCAG rule).

**Utilities:**
- Shared helpers: none exist yet. If genuinely shared across 2+ pages, create `src/lib/` or `src/utils/` (new directory — not yet established); single-page logic stays in that page's frontmatter.

## Special Directories

**`dist/`:**
- Purpose: Astro build output (static HTML/CSS/assets) — what CI uploads to GitHub Pages
- Generated: Yes (`npm run build`)
- Committed: No (gitignored)

**`.astro/`:**
- Purpose: generated TypeScript types (content/layout declarations)
- Generated: Yes (dev/build)
- Committed: No (gitignored)

**`node_modules/`:**
- Purpose: dependencies (astro only)
- Generated: Yes (`npm ci`)
- Committed: No (gitignored)

**`public/`:**
- Purpose: verbatim static files served at the site root
- Generated: No
- Committed: Yes

**`assets/` (repo root):**
- Purpose: none currently — orphaned font copies; superseded by `src/styles/fonts/`
- Generated: No
- Committed: Yes (deletion candidate — see ARCHITECTURE.md anti-patterns)

**`docs/`:**
- Purpose: owner-provided reference material (the essay), not site code; never bundled
- Generated: No
- Committed: Yes

**`shots/`, `.impeccable/`:**
- Purpose: design-review screenshots and impeccable-tool cache/config
- Generated: Partially (tool output; `.impeccable/` briefs and reference images are committed, `hook.cache.json` and `shots/` are gitignored)
- Committed: Partially

**`.planning/`, `.hermes/`:**
- Purpose: GSD planning documents and agent config (this codebase map lives in `.planning/codebase/`)
- Generated: By agent workflows
- Committed: Yes (tracked in git; not site code)

---

*Structure analysis: 2026-12-12*
