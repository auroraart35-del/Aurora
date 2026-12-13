<!-- generated-by: gsd-doc-writer -->

# Aurora Coletivo

Institutional static site for **Aurora Coletivo** — an anonymous, digital-first, arqueo-futurist art collective. Built as a pure [Astro](https://astro.build) static site (site copy in Portuguese BR, zero client-side frameworks) and deployed to GitHub Pages.

## Requirements

- Node.js `>= 22.23.4` (declared in `package.json` → `engines`)
- npm (lockfile: `package-lock.json`)

## Installation

```bash
npm ci
```

## Quick start

1. Install dependencies: `npm ci`
2. Start the dev server: `npm run dev`
3. Open the URL Astro prints (Astro default: `http://localhost:4321`; this project is commonly run on port `4324`) <!-- VERIFY: port 4324 is not pinned anywhere in the repo — no port config in astro.config.mjs or scripts -->
4. Build the production site: `npm run build` → static output in `dist/`

> Agent/dev convention (see `AGENTS.md`): run the dev server in background mode with `astro dev --background`, and manage it with `astro dev stop` / `astro dev status` / `astro dev logs`.

## Commands

| Command           | Action                                              |
| :---------------- | :-------------------------------------------------- |
| `npm run dev`     | Start the local dev server                          |
| `npm run build`   | Build the static site to `./dist/`                  |
| `npm run preview` | Preview the production build locally                |
| `npm run astro …` | Run Astro CLI commands (e.g. `astro check`)         |

## Content model (usage)

All site content flows through **one module** — `src/data/site.js` ("um ponto de troca"):

- `site` — site metadata: name, Substack URL, contact email, publication protocol.
- `posts` — the feed consumed by the archive (`src/pages/publicacoes.astro`) and the reader (`src/pages/publicacoes/[slug].astro`). When `src/data/substack.json` is non-empty it contains the real Substack posts; otherwise it falls back to clearly-labeled sample posts (`AMOSTRA`) defined in the same file.

Refresh the real feed from Substack:

```bash
node scripts/substack.mjs
```

This fetches `https://orgaoaurora.substack.com/feed` (with a proxy fallback source), sanitizes the HTML with `sanitize-html`, merges with existing entries, and writes `src/data/substack.json`. On success it logs per-source results and a final post count; on failure it emits a `::warning::` and exits `0`, keeping the previous feed so deploys never break.

Weekly reading picks live in `src/data/indicacoes.json` (the `.pages.yml` git-based CMS maps an `indicacoes` collection to this file; media uploads go to `public/uploads/`).

To add a new page, create `src/pages/<nome>.astro` and wrap the content in the shared layout, e.g. the minimal example in `src/pages/contato.astro`:

```astro
---
import Gazeta from '../layouts/Gazeta.astro';
---
<Gazeta title="Nome da página" desc="Descrição curta.">
  <!-- page content -->
</Gazeta>
```

Build internal links from `import.meta.env.BASE_URL` (bound as `const base = ...` in each page's frontmatter) — the site is served under the `/Aurora/` base path.

## Project structure

```text
.
├── astro.config.mjs        # base path from ASTRO_BASE env (default /Aurora/)
├── scripts/
│   └── substack.mjs        # CI content ingestion: Substack RSS → src/data/substack.json
├── src/
│   ├── data/               # site.js (single data swap point), substack.json, indicacoes.json
│   ├── layouts/
│   │   └── Gazeta.astro    # the only layout: chrome, SVG filters, all client JS
│   ├── pages/              # index, publicacoes, publicacoes/[slug], contato, 404
│   ├── styles/
│   │   └── gazeta.css      # the only stylesheet (+ self-hosted fonts in fonts/)
│   └── assets/img/         # images imported and optimized by Astro
├── public/                 # verbatim static assets (favicon, uploads/)
├── docs/                   # generated project docs + owner's essay (ensaio.md)
└── .github/workflows/
    └── deploy.yml          # CI: fetch feed → commit → build → GitHub Pages deploy
```

## Deployment

Deployed exclusively via GitHub Actions (`.github/workflows/deploy.yml`), targeting GitHub Pages:

1. Triggered on push to `main`, manual `workflow_dispatch`, and a cron every 6 hours.
2. Runs `node scripts/substack.mjs` and commits any new `src/data/substack.json`.
3. Builds with `ASTRO_BASE=/Aurora/` (`npm run build`).
4. Deploys `dist/` with `actions/deploy-pages`.

The base path `/Aurora/` is mandatory for the GitHub Pages project site; every internal link is built from `import.meta.env.BASE_URL`. <!-- VERIFY: live site URL https://auroraart35-del.github.io/Aurora/ (inferred from git remote origin; not verifiable from repo contents) -->

## License

Private project — no license file is present.
