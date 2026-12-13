<!-- generated-by: gsd-doc-writer -->

# Development

Guide for working on the **Aurora Coletivo** site day-to-day: local setup, commands, code style, and how changes reach production. For prerequisites and first-time setup, see [Getting Started](GETTING-STARTED.md).

## Local setup

1. Clone the repository and enter it:

   ```bash
   git clone https://github.com/auroraart35-del/Aurora.git
   cd Aurora
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

   `npm ci` also works (it installs the exact tree from `package-lock.json`, which is what CI runs), but for local development use `npm install` — it lets you add or change dependencies as needed. Node.js `>= 22.23.4` is required (`package.json` `engines`).

3. No further configuration is needed:

   - There are **no `.env` files** in the repo and no `.env.example`. The build reads exactly one environment variable, `ASTRO_BASE` (optional; defaults to `/Aurora/` — see [Configuration](CONFIGURATION.md)).
   - There is **no pre-dev-server build step** — `npm run dev` works on a fresh install.

### Dev server

```bash
npm run dev
```

Open the URL Astro prints. With the default port and the project's `/Aurora/` base path, that is `http://localhost:4321/Aurora/`. Nothing in the repo pins a port; if `4321` is busy, Astro picks the next free one.

> **Background-mode convention:** the repo's `AGENTS.md` asks that the dev server run in background mode — `astro dev --background` — and be managed with `astro dev stop`, `astro dev status`, and `astro dev logs`.

Editor support: `.vscode/extensions.json` recommends the `astro-build.astro-vscode` extension, and `.vscode/launch.json` has a "Development server" configuration that runs `./node_modules/.bin/astro dev`.

## Build commands

All commands come from `package.json` `scripts` (there are no lifecycle hooks to worry about):

| Command             | Description                                                                 |
| :------------------ | :-------------------------------------------------------------------------- |
| `npm run dev`       | Start the Astro dev server with hot reload                                  |
| `npm run build`     | Build the static site into `dist/` (the production artifact)                |
| `npm run preview`   | Serve the built `dist/` locally to sanity-check the production output       |
| `npm run astro …`   | Run any Astro CLI command directly (e.g. `npm run astro -- --help`)         |

There are no `lint`, `format`, or `test` scripts — the repo has no linter, formatter, or test suite (see Code style below).

### Content command (not an npm script)

```bash
node scripts/substack.mjs
```

Fetches the Substack RSS feed (`https://orgaoaurora.substack.com/feed`, with a proxy fallback), sanitizes the HTML, merges with existing entries, and rewrites `src/data/substack.json`. It fails soft by design: on network errors it prints a `::warning::` and exits `0`, keeping the previous feed so deploys never break. Run it manually when you want fresh posts locally; CI runs it on every deploy.

Weekly reading picks live in `src/data/indicacoes.json` and are edited either by hand or through the git-based CMS configured in `.pages.yml` (an `indicacoes` collection mapped to that file; uploads go to `public/uploads/`).

## Code style

**No linting or formatting tooling is configured** — the repo has no ESLint, Prettier, or Biome config, no `.editorconfig`, and no lint/format scripts. There is nothing to run; style is enforced by hand. The de facto conventions, which new code should follow:

- **Indentation:** 2 spaces everywhere.
- **Quotes:** single quotes in JavaScript; double quotes for HTML attributes and for string values inside CSS (`url("...")`).
- **Semicolons** on every JavaScript statement; **trailing commas** in multi-line object/array literals.
- **Line endings:** the repository stores LF. There is no `.gitattributes`, and working trees on Windows may check out CRLF (`core.autocrlf=true`) — do not commit whole-file CRLF rewrites; keep diffs to the lines you changed.
- **Imports:** relative paths only — no path aliases are configured. Order in frontmatter (most pages): stylesheet → layout/component → data module → JSON data → asset imports — `src/pages/publicacoes.astro` is the exception, importing its asset before the data module.
- **Types:** there are no `.ts` source files. `tsconfig.json` extends `astro/tsconfigs/strict` for editor IntelliSense only; `astro check` is **not** set up (`@astrojs/check` is not a dependency), so do not rely on automated type-checking.
- **Naming:** Portuguese route names for pages (`contato.astro`, `publicacoes.astro`), PascalCase for layouts (`Gazeta.astro`), kebab-case CSS classes, and design tokens as `--custom-property` values in `:root` in `src/styles/gazeta.css` — add new colors/spacing as tokens, never raw hex outside `:root`.
- **Comments:** record decisions and constraints, not mechanics; existing comments are mixed — Portuguese in `src/data/site.js`, `scripts/substack.mjs`, and some page frontmatter; predominantly English in `src/layouts/Gazeta.astro` and `src/styles/gazeta.css` (e.g. owner directives, accessibility intent). Data shapes are documented with block comments at the top of `src/data/site.js` rather than type definitions.
- **Client JS:** vanilla JavaScript in a single `<script>` block in `src/layouts/Gazeta.astro` — no client-side framework. Guard every DOM lookup, respect `prefers-reduced-motion`, and keep ARIA state in sync for interactive controls.

## Branch conventions

- **Default branch:** `main`. Deploys are triggered by pushes to `main`, on a schedule (cron `17 */6 * * *`, every 6 hours), and via `workflow_dispatch` (`.github/workflows/deploy.yml`).
- **No documented convention:** there is no `CONTRIBUTING.md` and no branch-naming policy in the repo. The only other branch in history is a one-off backup (`backup/pre-align-20261212`); day-to-day work happens with direct commits to `main`.
- **Commit messages** are mixed and unenforced: conventional-ish prefixes (`docs:`, `chore:`, `content:`), lowercase English imperative ("remove tag system site-wide"), and Portuguese sentences for content commits ("Atualiza imagens editoriais..."). Keep messages short, lowercase, and say what changed and why.

## PR process

There is **no formal PR process**: no `.github/PULL_REQUEST_TEMPLATE.md`, no `CONTRIBUTING.md`, and no CI checks other than the deploy workflow itself. In practice:

- Changes land as direct commits to `main`.
- A push to `main` immediately triggers the deploy pipeline: fetch the Substack feed → commit any new `src/data/substack.json` → `npm run build` with `ASTRO_BASE=/Aurora/` → deploy `dist/` to GitHub Pages.
- Because `main` is production, verify your change locally before pushing: `npm run build` (and `npm run preview` if you touched routing, links, or the base path).
- Never commit `dist/` or `.astro/` — both are gitignored build output.
- Keep internal links built from `import.meta.env.BASE_URL`; hardcoded root-relative paths break the `/Aurora/` base path in production and previews.

## Related docs

- [README](../README.md) — project overview and content model
- [Architecture](ARCHITECTURE.md) — component diagram and data flow
- [Configuration](CONFIGURATION.md) — `ASTRO_BASE` and config files
- [Getting Started](GETTING-STARTED.md) — prerequisites and first run
