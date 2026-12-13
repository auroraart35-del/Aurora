<!-- generated-by: gsd-doc-writer -->
# Architecture

**Project:** Aurora Coletivo · **Date:** 2026-12-12

## System overview

Aurora Coletivo is a purely static Astro site (SSG, no server runtime, no framework components) for a Portuguese (BR) editorial collective. Its inputs are three data sources — a Substack RSS feed ingested by a CI script, a CMS-edited JSON file of weekly picks, and inline sample content — and its output is a set of static HTML/CSS pages published to GitHub Pages under the base path `/Aurora/`. The architectural style is "single swap point": every page reads its content through one data module (`src/data/site.js`), which decides at build time whether to serve the real Substack feed or the sample posts, so switching backends changes zero page code. All interactivity is a single inline vanilla-JS block inside the one shared layout, with per-feature existence guards.

## Component diagram

```mermaid
graph TD
    RSS[Substack RSS feed] --> ING[scripts/substack.mjs<br/>CI ingestion]
    ING --> FEED[src/data/substack.json<br/>feed cache]
    CMS[.pages.yml CMS config] --> IND[src/data/indicacoes.json<br/>weekly picks]
    FEED --> DATA[src/data/site.js<br/>single swap point]
    IND --> HOME[src/pages/index.astro<br/>reads picks directly]
    DATA --> PAGES[src/pages/*.astro<br/>index · publicacoes · [slug] · contato · 404]
    PAGES --> LAYOUT[src/layouts/Gazeta.astro<br/>chrome + all client JS]
    LAYOUT --> CSS[src/styles/gazeta.css<br/>single stylesheet]
    PAGES --> CI[.github/workflows/deploy.yml<br/>build + GitHub Pages]
```

## Data flow

### Build-time request path

1. GitHub Actions (`.github/workflows/deploy.yml`) triggers on push to `main`, manual dispatch, or a cron every 6 hours (`17 */6 * * *`), then runs `node scripts/substack.mjs`.
2. `scripts/substack.mjs` fetches the Substack RSS (`https://orgaoaurora.substack.com/feed`, falling back to an allorigins proxy on failure), parses it with `fast-xml-parser`, sanitizes the HTML with `sanitize-html`, and merges new items into `src/data/substack.json`. If the feed changes, CI commits and pushes it.
3. `src/data/site.js` imports `substack.json` and computes `temSubstack = substack.length > 0`. It exports `site` (metadata + reality flags) and `posts` — either the mapped real posts (`reais`) or the inline `amostras` sample array.
4. Astro's file-based router builds the pages: `src/pages/index.astro` and `src/pages/publicacoes.astro` render `posts` directly; `src/pages/publicacoes/[slug].astro` expands `getStaticPaths()` into one page per post `id`.
5. `npm run build` runs with `ASTRO_BASE=/Aurora/`, and `astro.config.mjs` sets `base` from that env var (default `/Aurora/`). Astro emits static output into `dist/`, which `actions/deploy-pages@v4` publishes to GitHub Pages.

### Reader rendering

The reader page receives its post via `Astro.props` from `getStaticPaths()`. Real posts render `p.html` (sanitized Substack content); sample posts render `p.corpo` (an array of paragraphs). Prev/next navigation derives from array position — `posts` is newest-first, so `posts[i + 1]` is older and `posts[i - 1]` is newer. A sample banner shows when `site.substackReal` is `false`.

### CMS content flow (config-only today)

`.pages.yml` configures a static CMS with an `indicacoes` collection writing `src/data/indicacoes.json` and media uploads to `public/uploads/` (served at `/uploads`). There is **no `/admin` route** in `src/pages/` — the config exists, the admin UI does not yet. The home page reads `indicacoes.itens` directly, so any CMS-committed change is picked up by the next scheduled build.

## Key abstractions

| Abstraction | Location | Purpose |
|---|---|---|
| `posts` | `src/data/site.js:159` | The single content abstraction: archive, reader, and home all read from it; the backend swap (Substack vs. samples) is invisible to pages. |
| `site` | `src/data/site.js:15-24` | Site-wide strings (`nome`, `substack`, `email`, `protocolo`) plus `substackReal`/`emailReal` flags that drive sample-data notices. `substackReal` is derived from feed presence; `emailReal` is manual. Only `site.substack` and `site.substackReal` are consumed by templates today. |
| `temSubstack` | `src/data/site.js:13` | Build-time selector: `substack.length > 0` chooses real posts over the `amostras` array. |
| `base` (`BASE_URL`) | every page's frontmatter, e.g. `src/layouts/Gazeta.astro:17` | All internal links and asset URLs are built from `import.meta.env.BASE_URL`; root-absolute paths break the `/Aurora/` deploy. |
| `capa()` | `src/pages/index.astro:26` | Prefixes `BASE_URL` to CMS-uploaded local image paths; passes through absolute `http(s)` URLs. |
| `getStaticPaths()` | `src/pages/publicacoes/[slug].astro:5-7` | The only dynamic-route generator: one static page per post `id`. |
| Gazeta layout | `src/layouts/Gazeta.astro` | The sole page shell (header/nav/footer/marquee, SVG print filters) and the host of all client-side behavior — one inline `<script>` (lines 100-238) with null-guarded, progressive-enhancement features. |
| `fmt()` | `src/data/site.js:146` | Date formatting for real posts (`pt-BR`, `America/Sao_Paulo` timezone). |

## Directory structure rationale

```text
Aurora/
├── astro.config.mjs          # Astro config — base path from ASTRO_BASE env (default /Aurora/)
├── package.json              # "aurora" — astro, fast-xml-parser, sanitize-html; Node >=22.23.4
├── tsconfig.json             # extends astro/tsconfigs/strict, excludes dist
├── .pages.yml                # static-cms config (indicacoes + uploads) — config only, no admin route
├── scripts/
│   └── substack.mjs          # CI-only ingestion: Substack RSS → src/data/substack.json
├── src/
│   ├── data/                 # single data swap point — pages never read JSON feeds directly
│   │   ├── site.js           # exports `site` + `posts` (real feed or amostras)
│   │   ├── substack.json     # generated feed cache (committed, CI-updated)
│   │   └── indicacoes.json   # weekly picks (CMS target)
│   ├── layouts/
│   │   └── Gazeta.astro      # the only layout: chrome, SVG filters, all client JS
│   ├── pages/                # file-based routes: index, publicacoes, publicacoes/[slug], contato, 404
│   ├── styles/
│   │   ├── gazeta.css        # the only stylesheet (489 lines), imported once by the layout
│   │   └── fonts/            # self-hosted woff2 (arimo, archivo-black, bebas-neue)
│   └── assets/
│       └── img/              # import-processed images (jpg/webp), used via `.src`
├── public/
│   ├── favicon.ico / favicon.svg
│   └── uploads/              # CMS media output (served at /uploads)
├── assets/
│   └── fonts/                # ORPHANED — nothing references it; live fonts are src/styles/fonts/
├── docs/                     # editorial reference material (ensaio.md — source of the site's voice)
├── .github/workflows/
│   └── deploy.yml            # CI: fetch feed → commit → build (ASTRO_BASE=/Aurora/) → Pages deploy
└── dist/                     # build output (gitignored, deployed to GitHub Pages)
```

### Architectural constraints

- **Static only:** no Node server, no API routes, no SSR. Any "backend" behavior is a build-time or CI-time process.
- **Base-path discipline:** the site only works under `/Aurora/` with trailing slashes. Never hardcode root-absolute paths — always build from `import.meta.env.BASE_URL`.
- **No components layer:** there is no `src/components/` and no framework islands; shared chrome lives in `src/layouts/Gazeta.astro`.
- **Single swap point:** content and metadata go in `src/data/site.js` (or its JSON sources), never inline in page templates — that's what keeps pages working when the real feed goes live.
- **Dependency graph is acyclic:** `pages → layout → data → JSON`. The ingestion script and workflow are used by CI only and never imported by site code.
- **Node `>=22.23.4`** (`package.json` engines); CI uses Node 22.

<!-- VERIFY: deployed site URL https://auroraart35-del.github.io/Aurora/ (stated in astro.config.mjs comment; not verifiable from repo contents alone) -->
<!-- VERIFY: the Substack publication at https://orgaoaurora.substack.com is live and actively publishing -->