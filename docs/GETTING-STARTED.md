<!-- generated-by: gsd-doc-writer -->

# Getting Started

This guide walks a new contributor through setting up the **Aurora Coletivo** site locally: prerequisites, installation, first run, and common setup issues.

## Prerequisites

- **Node.js `>= 22.23.4`** — declared in `package.json` → `engines`. CI builds with Node 22 (`.github/workflows/deploy.yml`), so Node 22.x or newer is the safe choice.
- **npm** — the project ships a `package-lock.json` (lockfileVersion 3); npm is the only package manager in use.
- **Git** — to clone the repository.

There is no `.nvmrc` or `.node-version` file; the `engines` field in `package.json` is the single source of truth for the Node requirement.

## Installation steps

1. Clone the repository:

   ```bash
   git clone https://github.com/auroraart35-del/Aurora.git
   cd Aurora
   ```

2. Install dependencies from the lockfile:

   ```bash
   npm ci
   ```

   `npm ci` is the project's canonical install command (the same one CI runs). It installs the exact dependency tree from `package-lock.json`: Astro `^7.5.0`, plus `fast-xml-parser` and `sanitize-html` (used only by the CI content script).

No further configuration is required. There are no `.env` files in the repo, and `astro.config.mjs` needs nothing to run locally — it only reads the optional `ASTRO_BASE` environment variable (see [Configuration](CONFIGURATION.md)).

## First run

Start the development server:

```bash
npm run dev
```

This runs `astro dev`. Open the URL Astro prints in the terminal. Astro's default port is `4321`, and because the site is configured with a base path of `/Aurora/`, the dev server serves the site at `http://localhost:4321/Aurora/`. Nothing in the repo pins a port — if `4321` is busy, Astro picks the next free one automatically.

> **Dev-server convention:** this project's `AGENTS.md` (repo root) asks that the dev server be run in background mode — `astro dev --background` — and managed with `astro dev stop`, `astro dev status`, and `astro dev logs`.

To verify a production-like build:

```bash
npm run build     # static output in dist/
npm run preview   # serve the built site locally
```

There is no test suite in this repository — `npm run build` is the primary automated correctness gate (see [Testing](TESTING.md)).

To refresh the real Substack feed (optional; the site falls back to labeled sample posts when the feed data is empty):

```bash
node scripts/substack.mjs
```

<!-- VERIFY: live production site https://auroraart35-del.github.io/Aurora/ — inferred from the git remote origin, not verifiable from repo contents alone -->

## Common setup issues

- **Node version too old.** Installing or running on a Node below `22.23.4` can fail or produce warnings, since `package.json` declares `"node": ">=22.23.4"` in `engines`. Upgrade Node (22.x or newer) and re-run `npm ci`.
- **Port conflict on `4321`.** The repo does not pin a dev-server port. If another process holds `4321`, Astro will bind a different port automatically — use the URL printed in the terminal rather than assuming `4321`.
- **Broken links or 404s when previewing built output.** The site is built for the GitHub Pages project path `/Aurora/` (`astro.config.mjs` defaults `base` to that value, and CI passes `ASTRO_BASE=/Aurora/`). Internal links must be built from `import.meta.env.BASE_URL`; hardcoding root-relative paths like `/publicacoes` will break both the production site and any preview served under a different base.
- **Unintended CRLF changes in commits.** The repository stores LF line endings, but a working tree with `core.autocrlf=true` checks files out as CRLF. There is no `.gitattributes` — avoid committing whole-file CRLF rewrites; keep diffs to the lines you actually changed.
- **Substack feed script "fails" but the build keeps going.** `scripts/substack.mjs` fails soft by design: on network errors it emits a `::warning::` annotation and exits `0`, preserving the previous `src/data/substack.json`. A warning there is not a setup problem — the site continues to work with existing or sample data.

## Next steps

- [README](../README.md) — project overview, content model, and command reference.
- [Development](DEVELOPMENT.md) — day-to-day workflow: local setup, build commands, code style.
- [Testing](TESTING.md) — how changes are verified (build gate, CI, manual review).
- [Architecture](ARCHITECTURE.md) — system overview, component diagram, and data flow.
- [Configuration](CONFIGURATION.md) — the `ASTRO_BASE` variable, config files, and defaults.
