---
last_mapped_commit: e069483584f592342395b207bb30cb3047cc7864
last_mapped_at: 2026-12-12
---
# Technology Stack

**Analysis Date:** 2026-12-12

## Languages

**Primary:**
- Astro templates (`.astro`) — all routes and the layout (`src/pages/index.astro`, `src/pages/publicacoes.astro`, `src/pages/publicacoes/[slug].astro`, `src/pages/contato.astro`, `src/pages/404.astro`, `src/layouts/Gazeta.astro`)
- JavaScript (ESM, `"type": "module"`) — site content/data (`src/data/site.js`), build config (`astro.config.mjs`), all client-side behavior (inline vanilla `<script>` in `src/layouts/Gazeta.astro`)

**Secondary:**
- CSS (hand-written, no framework) — single stylesheet `src/styles/gazeta.css` (486 lines)
- TypeScript — configuration only: `tsconfig.json` extends `astro/tsconfigs/strict`; no `.ts` source files exist

## Runtime

**Environment:**
- Node.js `>=22.23.4` (enforced via `engines` in `package.json`); CI pins Node 22 (`actions/setup-node@v4` in `.github/workflows/deploy.yml`)

**Package Manager:**
- npm (observed 11.10.0 locally)
- Lockfile: present — `package-lock.json` (lockfileVersion 3, 265 resolved packages)

## Frameworks

**Core:**
- Astro `7.5.0` (`"astro": "^7.5.0"` in `package.json`) — static site generation; zero UI-framework integrations (no React/Vue/Svelte/Preact installed or imported)

**Testing:**
- Not detected — no test runner, no test config, no test files

**Build/Dev:**
- Astro CLI scripts in `package.json`: `dev` (`astro dev`), `build` (`astro build`), `preview` (`astro preview`), `astro`
- Vite is bundled inside Astro; no separate bundler config — `astro.config.mjs` only sets `base`
- Type checking: `astro check` available via tsconfig strict setup; no ESLint/Prettier config detected

## Key Dependencies

**Critical:**
- `astro` `7.5.0` — the only declared dependency; the entire site is built on it (routing via `src/pages/`, `getStaticPaths()` in `src/pages/publicacoes/[slug].astro`, asset imports from `src/assets/img/`)

**Infrastructure:**
- None — no database client, no HTTP client, no analytics SDK, no CMS. Content is a plain data module (`src/data/site.js` exporting `site` and `posts`).

## Configuration

**Environment:**
- One environment variable: `ASTRO_BASE` (site base path), read in `astro.config.mjs` as `process.env.ASTRO_BASE ?? '/Aurora/'`; CI sets `ASTRO_BASE: /Aurora/` explicitly in `.github/workflows/deploy.yml`
- No `.env` files exist in the repo (`.env` and `.env.production` are gitignored via `.gitignore`)
- Content/site configuration lives in code: `src/data/site.js` exports `site` (name, Substack URL, contact email, protocol) and `posts` (sample articles). Use the boolean-flag pattern it establishes (`substackReal`, `emailReal`) to gate "sample" labels when swapping in real endpoints

**Build:**
- `astro.config.mjs` — only sets `base` (env-driven, defaults to `/Aurora/`)
- `tsconfig.json` — extends `astro/tsconfigs/strict`, excludes `dist`
- Fonts are self-hosted woff2 under `src/styles/fonts/` (Arimo, Archivo Black), declared via `@font-face` in `src/styles/gazeta.css`; duplicate copies sit in root `assets/fonts/`
- Images: import from `src/assets/img/` inside pages (Astro asset pipeline, e.g. `src/pages/index.astro`); unprocessed static files live in `public/` (`public/favicon.ico`, `public/favicon.svg`)

## Platform Requirements

**Development:**
- Node `>=22.23.4`; run `npm ci` then `npm run dev` (Astro default port 4321; current session serves on :4324)
- VS Code: recommended extension `astro-build.astro-vscode` (`.vscode/extensions.json`); `.vscode/launch.json` launches `astro dev` via node-terminal
- No database, no backend services, no env setup required to run locally

**Production:**
- GitHub Pages static hosting at `auroraart35-del.github.io/Aurora/` (base path `/Aurora/`), deployed from `main` via GitHub Actions (`.github/workflows/deploy.yml`)

---

*Stack analysis: 2026-12-12*
