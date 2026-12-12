<!-- generated-by: gsd-doc-writer -->
# Configuration

**Project:** Aurora Coletivo (repo codename `aurora-violeta`) · **Date:** 2026-12-12

Aurora Coletivo is a pure Astro static site with a deliberately tiny configuration surface: exactly **one environment variable** is read at build time, there are **no `.env` files** in the repository, and all content configuration lives in code (`src/data/site.js`). Deployment configuration is split between `astro.config.mjs` (base path) and the GitHub Actions workflow.

## Environment variables

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `ASTRO_BASE` | No (optional) | `/Aurora/` | Astro `base` path for the GitHub Pages project site. Read in `astro.config.mjs`; every internal link is built from `import.meta.env.BASE_URL`, which derives from it. |

Details:

- `ASTRO_BASE` is the **only** environment variable the build consumes. It is read once, in `astro.config.mjs`:

  ```js
  export default defineConfig({
    base: process.env.ASTRO_BASE ?? '/Aurora/',
  });
  ```

- CI sets it explicitly in the Build step of `.github/workflows/deploy.yml` (`ASTRO_BASE: /Aurora/`), matching the `/Aurora/` prefix GitHub uses for project Pages sites.
- **No `.env` files exist** in the repository. `.gitignore` reserves the patterns `.env` and `.env.production`, but neither file is present, and no startup path requires one.
- In CI only, the workflow grants an implicit `GITHUB_TOKEN` via `permissions: contents: write` (used by the bot to commit updated `src/data/substack.json`). It is provided by GitHub Actions, never set by you.

## Config files

Configuration lives in a small set of root-level files:

| File | Purpose |
| :--- | :--- |
| `astro.config.mjs` | Astro config — minimal: only the `base` key (driven by `ASTRO_BASE`). No integrations, no sitemap, no plugin config. |
| `package.json` | npm scripts (`dev`, `build`, `preview`, `astro`) and the runtime requirement `engines.node: ">=22.23.4"`. |
| `tsconfig.json` | Extends `astro/tsconfigs/strict`; excludes `dist`. There are no `.ts` source files, so type-checking is effectively a no-op. |
| `.pages.yml` | Pages CMS–format config: media directory `public/uploads` served at `/uploads`; one file collection `indicacoes` mapped to `src/data/indicacoes.json` (fields: `semana`, `data`, `itens[]` with `tipo`, `titulo`, `autor`, `link`, `capa`). No admin UI route exists in the site source. |
| `.gitignore` | Ignores `dist/`, `.astro/`, `node_modules/`, `.env*`, `shots/`, and tool caches. |

Content configuration is code, not environment:

- **`src/data/site.js`** is the single content/data swap point ("um ponto de troca"). It exports the `site` metadata (name, Substack URL, contact email, publication protocol) and the `posts` feed. Flags in this module control sample-vs-real behavior: `substackReal` is computed from whether `src/data/substack.json` is non-empty; `emailReal` is currently `false`.
- **`src/data/substack.json`** — fetched Substack posts, committed to git by CI.
- **`src/data/indicacoes.json`** — weekly picks, edited via the `.pages.yml` collection.

The Substack RSS URL (`https://orgaoaurora.substack.com/feed`) is hardcoded in `scripts/substack.mjs` (constant `FEED`), not configurable via env.

## Required vs optional

Nothing in this project fails at startup for lack of configuration:

- **`ASTRO_BASE` — optional.** It has a working default (`/Aurora/`) via `??` in `astro.config.mjs`, so both local dev and CI build without it. There is no validation code (`if (!process.env.X) throw` or schema checks) anywhere in the repo.
- **No other required settings exist.** No secrets, API keys, database URLs, or deployment credentials are read from the environment by the site or its scripts. The only CI credential (`GITHUB_TOKEN`) is injected implicitly by GitHub Actions from the workflow's `permissions` block.

## Defaults

| Setting | Default | Where set |
| :--- | :--- | :--- |
| Astro `base` path | `/Aurora/` | `astro.config.mjs` — `process.env.ASTRO_BASE ?? '/Aurora/'` |
| Post feed source | Sample posts (`amostras`) | `src/data/site.js` — `posts = temSubstack ? reais : amostras`; samples are shown while `src/data/substack.json` is empty |
| Substack-real flag | `false` while the feed JSON is empty | `src/data/site.js` — `substackReal: temSubstack` |
| Contact email marked as sample | `false` (sample) | `src/data/site.js` — `emailReal: false` |
| Node.js runtime | `>= 22.23.4` required | `package.json` → `engines` (a requirement, not a default; CI uses Node 22) |

## Per-environment overrides

- **No per-environment env files.** There are no `.env.development`, `.env.production`, or `.env.test` files, and no `NODE_ENV` conditionals in any repo code (`.astro`, `.js`, `.mjs`).
- **Local development** uses the defaults: `npm run dev` (Astro dev server; nothing in the repo pins a port) and `npm run build` both run with `base: '/Aurora/'` unless you export `ASTRO_BASE` yourself.
- **CI/production** overrides nothing implicitly — the only override is explicit: `.github/workflows/deploy.yml` passes `ASTRO_BASE: /Aurora/` in the Build step's `env:` block, and the `deploy` job targets the `github-pages` environment defined in that workflow.
- **Platform mechanism:** environment-specific values, if ever needed, would be set through GitHub Actions (`env:` blocks / repository variables), since the repo has no other deployment or secret-management config.
- The live site is served as a GitHub Pages project site from the `main` branch of `origin` (`https://github.com/auroraart35-del/Aurora.git`), at the `/Aurora/` base path. <!-- VERIFY: the deployed production URL (auroraart35-del.github.io/Aurora/) — inferable from the git remote and base path, but the live Pages deployment cannot be verified from the repo contents alone -->