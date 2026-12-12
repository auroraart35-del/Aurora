---
last_mapped_commit: 8b16181af8bbdb0c26cb530b9fa44f9b98efbb59
last_mapped_at: 2026-12-12
---
# Technology Stack

**Analysis Date:** 2026-12-12

## Languages

**Primary:**
- HTML (Astro templates) `.astro` — all 5 pages + 1 layout (`src/pages/*.astro`, `src/layouts/Gazeta.astro`)
- JavaScript (ESM) — site content/config data (`src/data/site.js`), inline client scripts (`src/layouts/Gazeta.astro:100-242`)
- CSS — single hand-written stylesheet with design tokens (`src/styles/gazeta.css`, 495 lines)

**Secondary:**
- TypeScript (config only) — `tsconfig.json` extends `astro/tsconfigs/strict`; no `.ts` source files exist. `astro check` would pass trivially.
- SVG — inline icons/emblem/filters authored directly in templates (`src/layouts/Gazeta.astro:36-61`, `src/pages/index.astro:41`)

## Runtime

**Environment:**
- Node.js `>=22.23.4` required (`package.json` engines); local machine runs v25.3.0

**Package Manager:**
- npm 11.10.0
- Lockfile: present (`package-lock.json`)

## Frameworks

**Core:**
- Astro `^7.5.0` — the ONLY dependency. Static site generation, file-based routing, `getStaticPaths` for the reader route.

**Testing:**
- None detected. No test runner, no test files, no `astro check` in CI.

**Build/Dev:**
- `astro build` → static output in `dist/` (committed to git? No — `dist/` is gitignored, built by GitHub Actions)
- `astro dev` — dev server; project convention (AGENTS.md) is `astro dev --background`, port 4324 in practice (owner pane)

## Key Dependencies

**Critical:**
- `astro` ^7.5.0 — entire framework; site is a pure static Astro build with zero runtime client framework

**Infrastructure:**
- None. No CMS, no database, no API client, no UI library.

## Configuration

**Environment:**
- No `.env` files (gitignored patterns exist but none present). No environment variables consumed by the build.
- Base path hardcoded: `astro.config.mjs` sets `base: '/aurora-violeta/'` (GitHub Pages project site). Pages consume it via `import.meta.env.BASE_URL`.

**Build:**
- `astro.config.mjs` — minimal: only `base`.
- `tsconfig.json` — strict Astro config, excludes `dist`.
- `.gitignore` — ignores `dist/`, `.astro/`, `node_modules/`, `.env*`, `shots/`, `.impeccable/hook.cache.json`.

## Platform Requirements

**Development:**
- Node >= 22.23.4, npm; `npm install` then `npm run dev` (convention: background mode per `AGENTS.md`)

**Production:**
- GitHub Pages static hosting at `retolc.github.io/aurora-violeta` (base `/aurora-violeta/`)
- Deploy via `.github/workflows/deploy.yml` (GitHub Actions → Pages, built on push to main)

---

*Stack analysis: 2026-12-12*
