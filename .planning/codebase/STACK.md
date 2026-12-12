---
last_mapped_commit: f0d2c5f27964a96f4cd3c0f6c5f42586c8190586
last_mapped_at: 2026-12-12
---
# Technology Stack

**Analysis Date:** 2026-12-12

## Languages

**Primary:**
- Astro templates (`.astro`) — all 5 routes + 1 layout: `src/pages/index.astro`, `src/pages/publicacoes.astro`, `src/pages/publicacoes/[slug].astro`, `src/pages/contato.astro`, `src/pages/404.astro`, `src/layouts/Gazeta.astro`. Frontmatter is JavaScript; markup is Astro syntax with inline `<script>` client code (`src/layouts/Gazeta.astro:100-242`).
- JavaScript (ESM) — data module `src/data/site.js` (single swap point for all content), CI script `scripts/substack.mjs`, inline client scripts in `src/layouts/Gazeta.astro`. `"type": "module"` in `package.json`.
- CSS — one hand-written stylesheet with design tokens as custom properties: `src/styles/gazeta.css` (489 lines, imported once by `src/layouts/Gazeta.astro:2`). No Tailwind, no preprocessor, no CSS framework.
- JSON — content data: `src/data/substack.json` (fetched posts), `src/data/indicacoes.json` (weekly picks).

**Secondary:**
- TypeScript (config only) — `tsconfig.json` extends `astro/tsconfigs/strict`; zero `.ts`/`.tsx` source files exist. Type-checking is effectively a no-op (`astro check` would pass trivially).
- SVG — icons, emblem, and print-texture filters authored inline in templates (`src/layouts/Gazeta.astro:36-61`, `src/pages/index.astro:41`).
- HTML — `public/favicon.ico`, `public/favicon.svg`.

## Runtime

**Environment:**
- Node.js `>=22.23.4` (`package.json` `engines`); local machine runs v25.3.0. CI uses Node 22 (`.github/workflows/deploy.yml`).
- npm 11.10.0

**Package Manager:**
- npm
- Lockfile: present (`package-lock.json`, lockfileVersion 3). No `.nvmrc`, no `.python-version`.

## Frameworks

**Core:**
- Astro `^7.5.0` (installed 7.5.0) — the entire application framework. Static site generation only (`output` defaults to `static`); file-based routing; `getStaticPaths()` drives the reader route (`src/pages/publicacoes/[slug].astro:4-6`). Zero client-side framework (no React/Vue/Svelte/Preact) — owner simplicity constraint. All interactivity is vanilla JS in inline `<script>` blocks.

**Testing:**
- None detected. No test runner, no test files (`*.test.*`/`*.spec.*` absent), no `astro check` or test step in CI.

**Build/Dev:**
- `astro build` → static output in `dist/` (gitignored; built by GitHub Actions, never committed)
- `astro dev` — dev server. Project convention (`AGENTS.md`): run in background mode (`astro dev --background`), managed via `astro dev stop` / `astro dev status` / `astro dev logs`. Dev port in practice: 4324 (Astro default is 4321; nothing in the repo pins it).
- `astro preview` — local preview of the built site
- npm scripts (`package.json`): `dev`, `build`, `preview`, `astro`

## Key Dependencies

**Critical:**
- `astro` `^7.5.0` — framework; the site is a pure static Astro build. Only framework dependency.

**Infrastructure (build-time only, CI-side):**
- `fast-xml-parser` `^4.5.7` — parses the Substack RSS XML in `scripts/substack.mjs` (`new XMLParser({ htmlEntities: true }).parse(xml)`). Not imported anywhere in `src/`.
- `sanitize-html` `^2.18.2` — sanitizes fetched Substack post HTML before it is stored in `src/data/substack.json` and later rendered via `set:html` (`src/pages/publicacoes/[slug].astro`). Not imported anywhere in `src/`.

No UI library, no CMS SDK, no database client, no HTTP client library (the fetch in `scripts/substack.mjs` uses native `fetch` with `AbortSignal.timeout(30000)`).

## Configuration

**Environment:**
- No `.env` files exist (`.gitignore` lists `.env` / `.env.production` patterns, but none are present). The build consumes exactly one environment variable:
  - `ASTRO_BASE` — base path for the GitHub Pages project site. `astro.config.mjs`:
    ```js
    export default defineConfig({
      base: process.env.ASTRO_BASE ?? '/Aurora/',
    });
    ```
    CI passes `ASTRO_BASE: /Aurora/` explicitly (`.github/workflows/deploy.yml`, Build step). Pages consume the base via `import.meta.env.BASE_URL` (e.g. `src/layouts/Gazeta.astro:16`, `src/pages/publicacoes/[slug].astro:9`).
- Content config lives in code, not env: `src/data/site.js` is the documented single swap point ("UM PONTO DE TROCA") — `site.substack`, `site.email`, and the `posts` feed (real Substack posts when `src/data/substack.json` is non-empty, otherwise labeled samples) all flow from this one module.

**Build:**
- `astro.config.mjs` — minimal: only `base`. No integrations, no sitemap, no PWA plugin, no trailingSlash config.
- `tsconfig.json` — strict Astro config, excludes `dist`.
- `.gitignore` — ignores `dist/`, `.astro/`, `node_modules/`, `.env*`, `shots/`, `.impeccable/hook.cache.json`.
- `.vscode/` — recommends `astro-build.astro-vscode`; `launch.json` runs `./node_modules/.bin/astro dev`.
- `.pages.yml` — git-based CMS config (Pages CMS format): media directory `public/uploads` → served at `/uploads`; one file collection `indicacoes` → `src/data/indicacoes.json`. No admin UI route exists in the site source (no `/admin` page in `src/pages/`).

## Platform Requirements

**Development:**
- Node >= 22.23.4 + npm; `npm ci` then `npm run dev` (background mode per `AGENTS.md`).
- Windows host; terminal is git-bash (POSIX syntax). Native tools need forward-slash paths (`C:/Users/Caua/Desktop/Hermes/Aurora`).

**Production:**
- GitHub Pages project site: `https://auroraart35-del.github.io/Aurora/` (remote `origin` = `https://github.com/auroraart35-del/Aurora.git`, branch `main`). Base path `/Aurora/` is mandatory — every internal link is built from `import.meta.env.BASE_URL`.
- Deployed exclusively by GitHub Actions (`.github/workflows/deploy.yml`); no manual deploys, no other host.

---

*Stack analysis: 2026-12-12*
