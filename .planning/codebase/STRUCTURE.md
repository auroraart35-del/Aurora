---
last_mapped_commit: 3af28a7349d33f2f08688bc94f7d07385615dabc
last_mapped_at: 2026-12-14
---
# Codebase Structure

**Analysis Date:** 2026-12-13

## Directory Layout

```
Aurora/                              # repo root (Astro 7, static output)
├── astro.config.mjs               # site URL only (https://www.ligaurora.com.br); no base override
├── package.json                   # deps + dev/build scripts; engines node >=22.23.4
├── package-lock.json              # lockfile, present
├── tsconfig.json                  # extends astro/tsconfigs/strict
├── .pages.yml                     # Pages CMS config: media, 1 action, 10 collections (262 lines)
├── AGENTS.md                      # dev-server conventions (astro dev --background)
├── README.md · PRODUCT.md · GEMINI.md
├── .gitignore                     # dist/, .astro/, node_modules/, shots/, .env*, .wrangler/
├── .github/workflows/             # 3 workflows, 131 lines: deploy.yml, arquivar-indicacoes.yml, zerar-contador.yml
├── docs/                          # 7 prose docs: GETTING-STARTED, DEVELOPMENT, ARCHITECTURE, CONFIGURATION, DEPLOYMENT, TESTING, ensaio
├── public/                        # 95MB static tree, copied verbatim to dist/
│   ├── audio/                     # 23 MP3s (radio channel tracks, 001.mp3–030.mp3)
│   ├── uploads/                   # CMS media (46 files, ~9.6MB) served at /uploads
│   ├── botao-aurora.svg · favicon.svg · favicon.ico · CNAME (www.ligaurora.com.br)
├── scripts/                       # 4 build-time Node .mjs scripts (262 lines)
│   ├── substack.mjs               # Substack RSS → src/data/substack.json (CI every 6h)
│   ├── arquivar-indicacoes.mjs    # weekly indicacoes → indicacoes_acervo.json
│   ├── optimize-images.mjs        # 400KB per-image cap (sharp)
│   └── md-img-lazy.mjs            # lazy + width/height image rewrites (sharp)
└── src/                           # 1.2MB, 15 .astro + 2 .js + 1 .ts + 1 .css + assets
    ├── content.config.ts          # Zod schema for the ensaios collection
    ├── assets/img/                # 3 hero jpgs imported by pages (press, metodo, rio-night)
    ├── components/                # 5 .astro components (see Key File Locations)
    ├── content/ensaios/           # 4 markdown ensaios (YAML frontmatter) — collection source
    ├── data/                      # 14 files: 12 JSON stores + site.js + ensaios.js (the data layer)
    ├── layouts/Gazeta.astro       # THE single shell (913 lines)
    ├── pages/                     # 9 .astro routes + rss.xml.js
    │   ├── index.astro · acervo.astro · contato.astro · publicacoes.astro · 404.astro · edicoes.astro
    │   ├── publicacoes/[slug].astro
    │   ├── edicoes/[slug].astro
    │   ├── ensaios/[...slug].astro
    │   └── rss.xml.js
    └── styles/
        ├── gazeta.css             # single global stylesheet (767 lines)
        └── fonts/                 # 4 woff2: arimo-400/700, archivo-black + -ext
```

Generated, never edited, all gitignored: `dist/` (12 HTML + `rss.xml` + `_astro/` 956K/11 files), `.astro/` (types), `node_modules/`, `shots/` (review screenshots), `.vercel/`, `.wrangler/`. `public/uploads/` and `public/audio/` are committed media — count them, never read them in bulk.

## Directory Purposes

**`src/pages/`:**
- Purpose: Every URL in the site; file-based routing, all static.
- Contains: `.astro` pages + one `.js` RSS endpoint; dynamic segments via `[slug]`/`[...slug]` + `getStaticPaths`.
- Key files: `src/pages/index.astro` (164), `src/pages/acervo.astro` (177), `src/pages/publicacoes/[slug].astro` (99), `src/pages/ensaios/[...slug].astro` (101), `src/pages/rss.xml.js` (26)

**`src/layouts/`:**
- Purpose: One shell for all pages — chrome, radio, theme bootstrap, all shared JS.
- Contains: exactly one file.
- Key file: `src/layouts/Gazeta.astro` (913 lines)

**`src/components/`:**
- Purpose: Zero-framework `.astro` partials embedded by the shell and pages.
- Contains: `Amanhecer.astro` (205, canvas dawn), `LeitorTools.astro` (317, reader citation/sidenote tools), `Cursor.astro` (58, ring cursor), `Anos2000.astro` (39, counter+theme footer), `AustroBoros.astro` (4, sun emblem).
- Key files: all five; components take no props except via slots (see `AustroBoros` usage in pages).

**`src/data/`:**
- Purpose: Build-time backend — the JSON stores Pages CMS/scripts write, and the two modules that normalize them.
- Contains: `site.js` (193), `ensaios.js` (130), `radio.json` (144 tracks: 23 local `/audio/*.mp3` + 121 R2 URLs), `indicacoes.json`, `indicacoes_acervo.json`, `substack.json`, `muertos.json`, `site.json`, `sobre.json`, `contato.json`, `datelines.json`, `faixa.json`, `edicoes.json`, `edicoes_lista.json`.
- Key files: `src/data/site.js` (swap point), `src/data/ensaios.js` (catalogue builder).

**`src/content/ensaios/`:**
- Purpose: Markdown source of the `ensaios` collection (Pages CMS edits in place).
- Contains: 4 `.md` files with YAML frontmatter (`titulo`, `autor`, `data`, `edicao`, `tag`, `resumo`, rich-text `body`).
- Key files: schema at `src/content.config.ts`; loader is `glob({ pattern: '**/*.md', base: './src/content/ensaios' })`.

**`src/styles/`:**
- Purpose: The entire visual system in one stylesheet + self-hosted fonts.
- Contains: `gazeta.css` (tokens, reset, print-fx rules, light/dark blocks), `fonts/` (4 woff2 referenced relatively).
- Key file: `src/styles/gazeta.css` — imported exactly once, in `src/layouts/Gazeta.astro:3`.

**`public/`:**
- Purpose: Static passthrough — copied verbatim into `dist/`.
- Contains: `audio/` (23 MP3), `uploads/` (46 CMS media files, served `/uploads`), 4 top-level files incl. `CNAME` (`www.ligaurora.com.br`).
- Key files: `public/CNAME`, `public/botao-aurora.svg`.

**`scripts/` + `.github/workflows/`:**
- Purpose: CI is the backend: import, archive, counter reset, build, deploy.
- Contains: 4 Node scripts + 3 workflows (Node 22).
- Key files: `scripts/substack.mjs`, `.github/workflows/deploy.yml` (GH Pages mirror + 6h Substack cron).

## Key File Locations

**Entry Points:**
- `src/pages/index.astro`: site root, assembles home from 7 data sources
- `src/pages/rss.xml.js`: RSS generation (`GET` → `dist/rss.xml`)
- `astro.config.mjs` + `package.json` scripts: build entry
- `.github/workflows/deploy.yml`: production pipeline entry (both hosts)

**Configuration:**
- `astro.config.mjs`: site URL (no base — hosting supplies it)
- `.pages.yml`: CMS collections, media folder, admin action
- `src/content.config.ts`: collection schema (Zod)
- `tsconfig.json`: `astro/tsconfigs/strict`
- No `.env*` files; no committed wrangler.toml/vercel.json — platform secrets live in host env vars only

**Core Logic:**
- `src/data/site.js`: feed swap point (`posts`, `site`)
- `src/data/ensaios.js`: `getCatalogoEnsaios()`, `getEdicoes()`, `slugifyEdicao()`
- `src/layouts/Gazeta.astro`: all shared chrome + radio + theme JS

**Testing:**
- None — no test framework, no test files. Verification = `npm run build` + manual browse (see `TESTING.md`).

## Naming Conventions

**Files:**
- Pages/components/layouts: `.astro`; components PascalCase (`LeitorTools.astro`), pages lowercase route names (`acervo.astro`, `edicoes.astro`).
- Dynamic routes in brackets: `[slug].astro` (one segment), `[...slug].astro` (rest segment).
- Data modules camelCase with dot-js (`site.js`, `ensaios.js`); stores snake_case `.json` in Portuguese (`edicoes_lista.json`, `indicacoes_acervo.json`).
- Build scripts: kebab-case Portuguese, `.mjs` (`arquivar-indicacoes.mjs`, `md-img-lazy.mjs`).
- Collection entries: slugified `.md` filenames without accents (`china-schmitt-punicao.md`); slugs produced by `slugifyEdicao()` (NFD accent-stripping, `a-z0-9-` only).

**Directories:**
- Route folders = route name in Portuguese (`publicacoes/`, `edicoes/`, `ensaios/`).
- Singular collective names: `src/data/`, `src/pages/`, `src/components/`, `public/audio/`.
- UI/content language is pt-BR throughout (identifiers, copy, comments); code comments in Portuguese for domain logic, English for debugging notes.

**CSS/state identifiers:**
- CSS custom properties: `--ink`, `--canvas`, `--sol`, `--band`, `--ink-dim` in `src/styles/gazeta.css:39-52`.
- Storage keys prefixed `aurora_` (`aurora_tema`, `aurora_radio_canal`, `aurora_radio_q_<canal>`, `aurora_sessao_inicio`, `aurora_dev`).

## Where to Add New Code

**New page (static route):**
- Primary code: `src/pages/<nome>.astro` — import `Gazeta` from `src/layouts/Gazeta.astro`, wrap all markup in `<Gazeta title=… desc=…>`, build every link from `import.meta.env.BASE_URL`.
- Tests: none exist; run `npm run build` and check `dist/<nome>/index.html`.

**New dynamic article route:**
- Implementation: extend `src/pages/ensaios/[...slug].astro` + `getStaticPaths` via the catalogue (`src/data/ensaios.js`) — do not add a parallel path builder.

**New CMS-editable store:**
- Implementation: create `src/data/<nome>.json` + add a `type: file` (or `list: true`) collection in `.pages.yml` pointing at the exact path; pages read the JSON directly (like `src/pages/index.astro` reads `faixa.json`).
- New article body fields: `type: rich-text` — never `markdown` (type does not exist; breaks CMS validation).

**New collection of markdown documents:**
- Implementation: schema in `src/content.config.ts` + folder under `src/content/` + matching `.pages.yml` collection (`format: yaml-frontmatter`).

**New component:**
- Implementation: `src/components/<Nome>.astro` (PascalCase); shared chrome goes in `src/layouts/Gazeta.astro`, reader behavior goes in `src/components/LeitorTools.astro`.
- JS pattern: init function + `dataset.ready` guard + `astro:page-load` rebind; no new npm dependencies.

**New styles:**
- Primary: `src/styles/gazeta.css` (tokens in `:root`; dark overrides in BOTH dark blocks, kept in sync, `src/styles/gazeta.css:657-679`). Component-scoped `<style>` blocks are allowed (see `src/components/Amanhecer.astro`).

**New build script:**
- Implementation: `scripts/<nome>.mjs`, Node builtins first; wire CI steps in `.github/workflows/deploy.yml` (or a new workflow file) following the commit-bot pattern.

**Utilities:**
- Shared helpers live in `src/data/ensaios.js` (slug/date/catalogue helpers) — extend there before creating a new util module; there is no `src/utils/`.

## Special Directories

**`public/uploads/`:**
- Purpose: CMS media target (`.pages.yml` media input; served at `/uploads`, ~9.6MB, 46 files).
- Generated: Yes (by CMS uploads) · Committed: Yes — count, never bulk-read.

**`public/audio/`:**
- Purpose: Local radio tracks referenced by `src/data/radio.json`.
- Generated: No · Committed: Yes (23 MP3s).

**`dist/`:**
- Purpose: Build output (12 HTML + `rss.xml` + `_astro/` 956K).
- Generated: Yes · Committed: No (gitignored)

**`.astro/`:**
- Purpose: Astro types/integration cache.
- Generated: Yes · Committed: No

**`shots/` and `.impeccable/`:**
- Purpose: Design-review screenshots and review tool caches.
- Generated: Yes · Committed: No (gitignored)

**`.vercel/` / `.wrangler/`:**
- Purpose: Local host tool caches (Vercel CLI / Wrangler). R2 is used for radio audio; the bucket link is committed data (`src/data/radio.json`), the wrangler config is NOT committed.
- Generated: Yes · Committed: No

**`docs/`:**
- Purpose: Prose project documentation (getting started, deploy, dev) — kept in the repo, distinct from `.planning/`.
- Generated: No · Committed: Yes

---

*Structure analysis: 2026-12-13*
