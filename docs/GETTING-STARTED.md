<!-- generated-by: gsd-doc-writer -->
# Getting Started

**Project:** Aurora · **Date:** 2026-12-13

The shortest path from an empty folder to a running Aurora site — and from a running site to a first content change. No credentials, no `.env`, no accounts are needed to clone, build, and serve the site locally.

## Prerequisites

- **Node.js `>= 22.23.4`** — declared in `package.json` → `engines` (`package.json:7`). CI builds with Node 22 (`.github/workflows/deploy.yml:26`), so 22.x LTS is the safe choice. There is no `.nvmrc` or `.node-version`; the `engines` field is the single source of truth.
- **npm** — the project ships `package-lock.json` (lockfileVersion 3). npm is the only package manager in use.
- **Git** — to clone the repository.

A fresh clone builds with zero configuration: the build reads **no** custom environment variables, and Substack, the R2 audio bucket, and the visitor counter are CI-time / browser-time concerns, not build-time requirements.

## Installation steps

1. Clone and enter the repo:

   ```bash
   git clone https://github.com/auroraart35-del/Aurora.git
   cd Aurora
   ```

2. Install dependencies from the lockfile:

   ```bash
   npm ci
   ```

   This is the same command CI runs. The dependency tree is tiny: `astro ^7.5.0`, `@astrojs/rss`, `fast-xml-parser`, `sanitize-html` (the last two are used only by `scripts/substack.mjs`). `npm install` works for day-to-day dev; `npm ci` is canonical for a clean, reproducible tree.

There is nothing to configure. `astro.config.mjs` is six lines — it only sets `site: 'https://www.ligaurora.com.br'`; `base` is Astro's default `/`.

## First run

Start the dev server:

```bash
npm run dev        # runs `astro dev`
```

Astro's default port `4321` is used (no port is pinned anywhere in the repo), and because `base` is `/`, the site lives at the root of the server: **`http://localhost:4321/`**. Use the URL printed in the terminal — if `4321` is busy, Astro binds the next free port automatically.

**Background mode (repo convention).** `AGENTS.md` at the repo root asks that the dev server be run in background mode, which Astro 7 supports natively:

```bash
npx astro dev --background   # start detached; prints the PID
npx astro dev status         # is it running? on which port?
npx astro dev logs           # read its log
npx astro dev stop           # shut it down
```

The plain `npm run dev` path above (foreground, Ctrl+C to stop) is fine for interactive work; background mode is what agents and multi-task workflows should use.

Verify a production-like build:

```bash
npm run build      # astro build → dist/
npm run preview    # astro preview → serves dist/ on http://localhost:4321/
```

`npm run build` emits **15 HTML documents plus `dist/rss.xml`**, plus hashed assets under `dist/_astro/` and a copy of everything in `public/` (favicon, `CNAME`, uploads, local audio). There is **no test framework** in this repository — the build succeeding *is* the automated correctness gate.

To refresh the real Substack feed locally (optional — `src/data/site.js` falls back to labeled `AMOSTRA` sample posts while `src/data/substack.json` is empty):

```bash
node scripts/substack.mjs
```

The script needs **no environment variables and no credentials**: it fetches the hardcoded feed URL (`https://orgaoaurora.substack.com/feed`, with a public CORS-proxy fallback) using native `fetch`, sanitizes the post HTML, and rewrites `src/data/substack.json`. CI runs the same command every six hours (`.github/workflows/deploy.yml` cron `17 */6 * * *`) and commits the result back to `main`.

## Content quickstart

**Edit a JSON store.** The structured content lives in `src/data/*.json` — 12 stores (`site.json`, `sobre.json`, `contato.json`, `indicacoes.json`, `indicacoes_acervo.json`, `muertos.json`, `datelines.json`, `faixa.json`, `radio.json`, `edicoes.json`, `edicoes_lista.json`, `substack.json`). Each is a plain JSON array/object read at build time by `src/data/site.js` (the declared "UM PONTO DE TROCA") and the pages. Hand-editing is safe: change the JSON, commit to `main`, and the deploy pipeline rebuilds. The expected shape of each store is documented field-by-field in `.pages.yml`.

**Add an ensaio.** Create `src/content/ensaios/<seu-slug>.md`. The filename *is* the entry id and the URL (`/ensaios/<seu-slug>/`). Frontmatter follows the Zod schema in `src/content.config.ts`:

```yaml
---
titulo: "Título do ensaio"   # required
resumo: "Frase de resumo"     # optional
autor: "Assinatura"           # optional — defaults to "Aurora Coletivo"
data: 2026-12-13              # required, ISO date (z.coerce.date)
edicao: "Edição temática"     # optional — groups the essay under /edicoes
dossie: "..."                 # optional — legacy alias of edicao
tag: ensaio                   # optional
destaque: true                # optional boolean
---
```

The body is markdown rendered by Astro's processor; raw HTML passes through. Images: upload through the Pages CMS (media lands in `public/uploads/`, served at `/uploads`) and reference them in the body as `![alt](/uploads/arquivo.jpg)`. There is **no cover-image field** in the ensaios schema — a cover is simply the image placed in the body. Run `node scripts/md-img-lazy.mjs` afterwards: it rewrites markdown image shorthand into explicit `<img>` tags with intrinsic `width`/`height`, `loading="lazy"`, `decoding="async"`.

**Pages CMS editor.** Content people edit in the browser through Pages CMS — an externally hosted, git-based editor (GitHub OAuth, every save becomes a commit on `main` that triggers the rebuild). The repo ships only its configuration, `.pages.yml`: media target `public/uploads` → `/uploads`, one action button (Zerar contador), and 10 collections — 9 file collections writing `src/data/*.json` plus the `ensaios` markdown collection. The editor is **not** part of the site: there is no `/admin` or `/cms` route in the built output. <!-- VERIFY: the Pages CMS hosted editor is configured to point at auroraart35-del/Aurora and reads .pages.yml -->

Field-type gotcha: Pages CMS has **no `markdown` field type** — the ensaios body uses `type: rich-text` (`.pages.yml:249`). Declaring a `markdown` field invalidates the entire config and takes every collection down.

**Audio.** The radio serves 144 tracks: 121 as public Cloudflare R2 URLs in `src/data/radio.json`, 23 legacy MP3s in `public/audio/`. New audio goes to the R2 bucket (upload credentials live only in the operator's environment, never in the repo) — do not add MP3s to `public/`, which already carries 85 MB in git.

## Common setup issues

- **Node too old.** `npm ci` warns or fails on Node below `22.23.4` (`engines`). Install Node 22.x+ and re-run.
- **Port `4321` taken.** Nothing pins the port; Astro binds the next free one and prints the URL. For `preview`, stop the dev server first so the two servers don't compete for `4321`.
- **No `/Aurora/` prefix.** The site is built at base `/` on every host — dev, preview, Vercel (`https://www.ligaurora.com.br`, primary) and the GitHub Pages mirror. Older notes about a `/Aurora/` base path and an `ASTRO_BASE` env var are obsolete; that wiring was removed. All internal links derive from `import.meta.env.BASE_URL` — never hardcode root-relative paths, and build links the same way in new pages.
- **`substack.mjs` "fails" but the build keeps going.** By design: on network errors it prints a `::warning::` annotation and exits `0`, keeping the previous `src/data/substack.json`. A warning there is not a setup problem.
- **Image scripts break with "Cannot find module 'sharp'".** `scripts/optimize-images.mjs` (400 KB per-image cap, JPEG quality 84) and `scripts/md-img-lazy.mjs` import `sharp`, which is **not declared** in `package.json` — it resolves transitively from Astro's own dependency. Reinstalling Astro (`npm ci`) restores it; declaring `sharp` explicitly is a separate task.
- **Whole-file CRLF diffs on Windows.** The repo stores LF and has no `.gitattributes`; with `core.autocrlf=true` your working tree checks out CRLF. Stage only the lines you really changed and avoid whole-file line-ending rewrites.
- **Nothing deploys from your machine.** Pushes to `main` (and the 6-hourly cron) run `.github/workflows/deploy.yml`; the GitHub Pages deploy step needs the repo's Pages feature enabled, and the counter-reset workflow needs the `ABACUS_ADMIN_KEY` repository secret — both are repo-admin concerns, not contributor setup. <!-- VERIFY: Vercel builds this repo (Astro preset, no vercel.json) as the primary host of https://www.ligaurora.com.br -->

## Next steps

- [README](../README.md) — project overview, content model, command reference.
- [Development](DEVELOPMENT.md) — day-to-day workflow and build commands.
- [Testing](TESTING.md) — how changes are verified (the build gate).
- [Architecture](ARCHITECTURE.md) — components, data flow, the three content sources.
- [Configuration](CONFIGURATION.md) — config surface, env vars and secrets by name.
- [Deployment](DEPLOYMENT.md) — both hosts and the CI pipeline.

*Atualizado em 2026-12-13 (HEAD `37ffb1b`).*
