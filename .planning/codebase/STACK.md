---
last_mapped_commit: 3af28a7349d33f2f08688bc94f7d07385615dabc
last_mapped_at: 2026-12-14
---
# Technology Stack

**Analysis Date:** 2026-12-13

## Languages

**Primary:**
- Astro templates (`.astro`, frontmatter = server-side JavaScript) — the entire UI: 10 route files in `src/pages/` (`index.astro` 164, `publicacoes.astro` 60, `publicacoes/[slug].astro` 99, `ensaios/[...slug].astro` 101, `edicoes.astro` 63, `edicoes/[slug].astro` 51, `acervo.astro` 177, `contato.astro` 36, `404.astro` 20, `rss.xml.js` 26), 1 layout `src/layouts/Gazeta.astro` (913 lines), 5 components in `src/components/` (`LeitorTools.astro` 317, `Amanhecer.astro` 205, `Cursor.astro` 58, `Anos2000.astro` 39, `AustroBoros.astro` 4). 15 `.astro` files tracked in total; client code lives in `<script>` / `<script is:inline>` blocks inside them.
- JavaScript (ESM; `"type": "module"` in `package.json:4`) — build-time data modules `src/data/site.js` (193 lines, the single content swap point) and `src/data/ensaios.js` (130 lines, catalogue builder over the content collection); the RSS endpoint `src/pages/rss.xml.js` (26 lines); 4 Node maintenance scripts in `scripts/` (262 lines combined: `arquivar-indicacoes.mjs` 111, `substack.mjs` 57, `md-img-lazy.mjs` 53, `optimize-images.mjs` 41).
- CSS — one hand-written stylesheet, `src/styles/gazeta.css` (767 lines), imported exactly once (`src/layouts/Gazeta.astro:2`). Design tokens are custom properties: light ground `--canvas: #fff8f7`, single ink `--ink: #200069`, amber `--sol: #ffb703` (`src/styles/gazeta.css:39-52`); dark theme ground `--canvas: #120033` / `--celula: #120033` (`src/styles/gazeta.css:659-677`). No Tailwind, no preprocessor, no CSS framework.
- Markdown — the `ensaios` collection: 4 `.md` files with YAML frontmatter in `src/content/ensaios/`.
- JSON — all structured content: 14 files in `src/data/` (`substack.json` 24 KB, `radio.json` 28 KB, `indicacoes.json`, `indicacoes_acervo.json`, `site.json`, `sobre.json`, `muertos.json`, `contato.json`, `datelines.json`, `faixa.json`, `edicoes.json`, `edicoes_lista.json`), read by the JS modules `src/data/site.js` and `src/data/ensaios.js`.

**Secondary:**
- TypeScript (config + content schema only) — `tsconfig.json` extends `astro/tsconfigs/strict`; exactly one `.ts` file exists: `src/content.config.ts` (19 lines, zod schema for `ensaios`: `titulo`, `resumo?`, `autor` default `'Aurora Coletivo'`, `data`, `edicao?`, `dossie?`, `tag?`, `destaque?`). Do not start app code in TypeScript: `astro check` is not wired into `package.json` scripts or CI.
- YAML — `.github/workflows/deploy.yml` (51 lines), `.github/workflows/zerar-contador.yml` (44), `.github/workflows/arquivar-indicacoes.yml` (36), `.pages.yml` (277).
- SVG — inline emblem and icons in templates (`src/components/AustroBoros.astro:2`, print-texture turbulence/dither filters in `src/layouts/Gazeta.astro`), plus `public/botao-aurora.svg`, `public/favicon.svg`.
- Self-hosted web fonts only — 4 `.woff2` in `src/styles/fonts/` (`archivo-black-400-latin.woff2`, `archivo-black-400-latin-ext.woff2`, `arimo-latin.woff2`, `arimo-700-latin.woff2`). No font CDN, no root-level `assets/fonts/`.

## Runtime

**Environment:**
- Node.js `>=22.23.4` (`package.json:6-8` `engines`); local dev host runs v25.3.0; CI pins Node 22 (`node-version: 22`, `.github/workflows/deploy.yml:26`).
- npm 11.10.0. ESM everywhere; no bundler config beyond Astro's built-in Vite defaults.

**Package Manager:**
- npm (single package, `private: true`, `version: 0.0.1`, no workspaces).
- Lockfile: present (`package-lock.json`, lockfileVersion 3, 148 KB). No `.nvmrc`, no `.npmrc`.

## Frameworks

**Core:**
- Astro `^7.5.0` (installed 7.5.0) — the whole application. Pure static output (Astro's default `output: 'static'`), file-based routing, `getStaticPaths()` drives `src/pages/publicacoes/[slug].astro`, `src/pages/ensaios/[...slug].astro:6-17`, `src/pages/edicoes/[slug].astro`. Client-side routing via `<ClientRouter fallback="swap" />` from `astro:transitions` (`src/layouts/Gazeta.astro:65`), guarded by an inline script that disables `document.startViewTransition` on Apple WebKit (`src/layouts/Gazeta.astro:53-63`). Zero client-side framework (no React/Vue/Svelte/Preact) — every interaction is vanilla JS (`src/components/LeitorTools.astro`, `src/components/Anos2000.astro`, inline scripts in `src/layouts/Gazeta.astro`).
- `@astrojs/rss` `^4.0.20` — the only framework-adjacent package; a helper used inside the `GET` export of `src/pages/rss.xml.js`.

**Testing:**
- None. No vitest/jest/playwright in `package.json`, no `*.test.*` / `*.spec.*` files, no test, lint or type step in any workflow. Verification is the build itself (`npm run build` → 12 HTML documents + `rss.xml` in `dist/`) plus manual browser checks. Do not claim test infra exists and do not add a runner as a side effect of a feature task.

**Build/Dev:**
- npm scripts (`package.json:9-14`): `dev` (`astro dev`), `build` (`astro build`), `preview` (`astro preview`), `astro` (CLI passthrough).
- Dev-server convention (`AGENTS.md`): background mode — `astro dev --background`, managed with `astro dev stop` / `astro dev status` / `astro dev logs`. No port is pinned anywhere (Astro default 4321).
- Markdown processing: Astro 7's default processor `@astrojs/markdown-satteri` (transitive) passes raw HTML through unchanged — the behaviour `scripts/md-img-lazy.mjs:44` relies on when it rewrites `![alt](/uploads/…)` shorthand into explicit `<img>` tags.
- Image tooling: `sharp` behind `scripts/optimize-images.mjs` (400 KB per-image cap, JPEG quality 84 default — `scripts/optimize-images.mjs:8,18`) and `scripts/md-img-lazy.mjs` (intrinsic `width`/`height` + `loading="lazy"` + `decoding="async"`).

## Key Dependencies

**Critical — the only 4 declared dependencies (`package.json:15-20`):**
- `astro` `^7.5.0` — the framework; the site is a pure static Astro build.
- `@astrojs/rss` `^4.0.20` — generates `dist/rss.xml` from the ensaios catalogue (`src/pages/rss.xml.js`).
- `fast-xml-parser` `^4.5.7` — parses the Substack RSS in `scripts/substack.mjs:33` (`new XMLParser({ htmlEntities: true })`). Not imported anywhere in `src/`.
- `sanitize-html` `^2.18.2` — sanitizes fetched post HTML before it is committed to `src/data/substack.json` (`scripts/substack.mjs:39`, tag/attribute allow-list + `exclusiveFilter`), then rendered through `set:html` in `src/pages/publicacoes/[slug].astro`. Not imported anywhere in `src/`.

**Infrastructure:**
- `sharp` `0.35.6` — used by `scripts/md-img-lazy.mjs:9` and `scripts/optimize-images.mjs:5`. It is **not declared** in `package.json`: it resolves from `node_modules` only because Astro 7 depends on `sharp ^0.35.4` (`package-lock.json:1768`). Treat it as transitive — declare it explicitly before adding new image pipeline code, and expect both scripts to break if Astro stops shipping sharp.
- No UI library, no CMS SDK, no database client, no HTTP client library. `scripts/substack.mjs:16` uses native `fetch` with `AbortSignal.timeout(30000)`; CI shell steps use `curl` + `jq` (`.github/workflows/zerar-contador.yml:27,40`).
- `@astrojs/telemetry` ships with Astro (transitive); opt out with `npx astro telemetry disable`.

## Configuration

**Environment:**
- No `.env*` files exist (patterns `.env` / `.env.production` are reserved in `.gitignore:22-23`). The build reads **zero** custom environment variables: `astro.config.mjs` (7 lines) sets only `site: 'https://www.ligaurora.com.br'`, and `base` is Astro's default `/`. The former `ASTRO_BASE` / `ASTRO_SITE` env wiring is gone (removed in commit `2ff2087`).
- All internal links derive from `import.meta.env.BASE_URL` — 15 call sites (`src/layouts/Gazeta.astro:9`, every file in `src/pages/`, `src/components/Anos2000.astro:2`, `src/data/ensaios.js:36,94`). Keep using it; never hardcode `/`.
- Content configuration is repo files, not environment: `src/data/site.js` (the documented "UM PONTO DE TROCA") merges `src/data/site.json` + `src/data/substack.json` + `src/data/edicoes_lista.json` and exports `site` + `posts` (real Substack posts when `src/data/substack.json` is non-empty, otherwise the labelled `AMOSTRA` samples defined in the same file). `src/content.config.ts` registers the `ensaios` collection with a `glob` loader over `./src/content/ensaios`.
- Editor-facing CMS config: `.pages.yml` — media `public/uploads` → `/uploads` (lines 1-3), one CI action button wired to `zerar-contador.yml` (lines 4-11), 10 collections (lines 12-277): 9 file collections mapped to `src/data/*.json` (`indicacoes`, `site`, `sobre`, `mortos`, `contato`, `datelines`, `edicoes`, `faixa`, `edicoes_lista`) plus the markdown collection `ensaios` → `src/content/ensaios` (line 215).

**Build:**
- `astro.config.mjs` — minimal by design: `site` only. No integrations, no sitemap, no PWA, no `vite:` overrides, no `trailingSlash`.
- `tsconfig.json` — `astro/tsconfigs/strict`, includes `.astro/types.d.ts`, excludes `dist`.
- `.gitignore` — ignores `dist/`, `.astro/`, `node_modules/`, `.env*`, `shots/`, `.impeccable/hook.cache.json`, `.wrangler/`, `audios_temp/`, `scripts/*.ps1`, `scripts/*.cjs`.
- `.vscode/extensions.json` recommends `astro-build.astro-vscode`; `.vscode/launch.json` runs `./node_modules/.bin/astro dev`.
- No lint/format configuration exists (no ESLint, Prettier, Biome, EditorConfig). Match the hand-written style of `src/` (2-space indent, single quotes, semicolons); introducing a formatter is its own task, never a side effect.

## Platform Requirements

**Development:**
- Node `>=22.23.4` + npm → `npm ci` → `npm run dev`. A clone builds with no network access and no credentials: Substack, R2 and the counter are CI/browser-time concerns, not build-time requirements.
- Windows dev host; shells are git-bash (POSIX syntax), native tools need forward-slash paths (`C:/Users/Caua/Desktop/Hermes/Aurora`).
- Repo weight: `src/` is 1.2 MB; `public/` is 95 MB (`public/audio/` 85 MB / 23 mp3, `public/uploads/` 9.6 MB / 46 files) — treat `public/` as read-only bulk, never enumerate it file-by-file.

**Production:**
- Vercel serves the primary site at `https://www.ligaurora.com.br` from this repo at base `/` (no `vercel.json` — Astro preset defaults; the canonical URL is declared in `astro.config.mjs:5` and consumed by `src/pages/rss.xml.js:9`).
- GitHub Pages is the second host of the same build: `.github/workflows/deploy.yml` publishes `dist/` through `actions/deploy-pages@v4`, and `public/CNAME` (`www.ligaurora.com.br`, copied to `dist/CNAME`) carries the custom domain there. Both hosts serve base `/`.
- 100% static: 12 HTML documents, `rss.xml`, hashed `/_astro/*` assets, and everything under `public/`. No server runtime, no edge functions, no SSR.
- Audio payload rule: the radio serves 144 tracks — 121 from Cloudflare R2 URLs in `src/data/radio.json`, 23 legacy files from `public/audio/`. Put new audio in R2, not in `public/`.

---

*Stack analysis: 2026-12-13*
