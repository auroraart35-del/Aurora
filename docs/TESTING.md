<!-- generated-by: gsd-doc-writer -->

# Testing

How changes to the **Aurora Coletivo** site are verified. The honest summary up front: **this repository has no automated test suite** — no test runner, no test files, no test scripts, and no CI test step. Correctness is guarded by a build gate, a CI deploy workflow that fails on build errors, and manual visual review. This doc describes what actually exists and how to use it.

## Test framework + setup

**Not detected.** There is no test framework of any kind in this project:

- No test runner dependency — `package.json` lists only `astro`, `fast-xml-parser`, and `sanitize-html` as dependencies, and has no `devDependencies` at all.
- No test config files (`jest.config.*`, `vitest.config.*`, `playwright.config.*`, `.mocharc.*` — none exist).
- No test files: a search over the repo (excluding `node_modules/`, `dist/`, `.git/`) finds zero `*.test.*` or `*.spec.*` files and no `tests/` or `__tests__/` directory.
- No type-check step: `@astrojs/check` is not installed and no `check` script exists — do not rely on `npm run astro -- check`.

## Running tests

There is no `npm test` script and no watch/coverage mode. The commands below are the actual verification surface — `npm run build` is the primary (and only automated) correctness gate:

```bash
# Primary correctness gate — run after any change to src/, astro.config.mjs, or data files
npm run build          # astro build; fails on broken imports, invalid frontmatter, etc.

# Local server for manual/visual review (see AGENTS.md: use `astro dev --background`,
# then `astro dev status` / `astro dev logs` / `astro dev stop`)
npm run dev            # astro dev

# Serve the built dist/ locally to inspect production output
npm run preview        # astro preview
```

### What the build gate catches — and what it does not

`astro build` catches:

- Broken imports between modules
- Invalid frontmatter in `.astro` pages/layouts
- `getStaticPaths` errors in `src/pages/publicacoes/[slug].astro`
- Malformed JSON in `src/data/*.json`
- CSS that Vite rejects

It does **not** catch:

- Runtime JavaScript errors inside the client `<script>` block of `src/layouts/Gazeta.astro` (lines 100–238)
- Visual regressions
- Accessibility regressions

Those gaps are covered by the manual review workflow below.

## Writing new tests

No naming convention exists because no test files exist. If tests are ever added, the project's posture (zero runtime dependencies beyond the three listed, no paid infrastructure) argues for the lightest option: a single `node --test` file (e.g. under `scripts/` or a root `tests/` directory) rather than installing a test framework. There are no shared test helpers to follow today.

One caveat if you add data-driven checks: the sample posts in `src/data/site.js` (marked "AMOSTRA") are the site's demo content, **not** test fixtures — do not treat them as test data.

## Coverage requirements

No coverage threshold is configured, and no coverage tooling exists.

| Type | Threshold |
| ---- | --------- |
| All  | Not configured — no coverage tooling |

## CI integration

The only workflow is `.github/workflows/deploy.yml` (**Deploy to GitHub Pages**). It contains **no test step** — but a failed build blocks deployment, so CI acts as a hard gate on the same `astro build` used locally.

Triggers:

- Push to `main`
- Scheduled run every 6 hours (`cron: '17 */6 * * *'`)
- Manual dispatch (`workflow_dispatch`)

Pipeline in the `build` job (Ubuntu, Node 22):

1. `npm ci`
2. `node scripts/substack.mjs` — fetches the Substack RSS feed into `src/data/substack.json`; commits and pushes the file back if it changed
3. `npm run build` with `ASTRO_BASE=/Aurora/` (the GitHub Pages project-site base path)
4. Upload `dist/` and deploy to GitHub Pages

Note on the Substack step: it **fails soft** — on feed errors it prints a `::warning::` and exits 0, keeping the previous `src/data/substack.json`. A feed outage therefore does not break the build or the deploy; it just leaves the site on its last known content. <!-- VERIFY: the Substack feed URL (https://orgaoaurora.substack.com/feed) and its allorigins.win fallback are hardcoded in scripts/substack.mjs; feed availability is an external dependency not verifiable from the repo -->

## The real verification workflow

Since there is no test suite, every change is verified through these mechanisms. Treat them as the contract:

### 1. Build after every change

Run `npm run build` after any change to `src/`, `astro.config.mjs`, or the data files in `src/data/`. A green build is the minimum bar for a change to be considered working.

### 2. Manual + visual review

- Screenshot comparisons live in `shots/` (gitignored) — desktop and mobile captures per page.
- The `.impeccable/` directory holds design-review tooling output: review screenshots (`review/{home,cont,pub}/{desktop,mobile}.png`), written critiques (`critique/`), and annotation sessions (`live/`).
- Typical flow: start the dev server (`astro dev --background` per `AGENTS.md`), walk each page at desktop and mobile widths, and compare against the reference captures.

### 3. Data-swap invariants (manual but critical)

The content pipeline has two rendering modes driven by one flag, and changes must be checked against **all** consumers:

- `src/data/site.js` is the single swap point. Both the index (`src/pages/publicacoes.astro`) and the reader (`src/pages/publicacoes/[slug].astro`) read `posts` from it. Any change to the post shape must be checked against these consumers plus the output mapping in `scripts/substack.mjs`, which produces entries with `id`, `titulo`, `resumo`, `iso`, `tempo`, and `html`.
- The two modes: when `site.substackReal === false` (i.e. `src/data/substack.json` is an empty array), pages render the sample posts with an "amostra" disclaimer in the reader; with a real feed present, they render the real posts. **Verify both modes** by toggling `src/data/substack.json` locally (empty array = sample mode) before shipping data-layer changes.
- Defensive fallbacks worth exercising: `src/pages/index.astro` reads `indicacoes.itens ?? []` from `src/data/indicacoes.json`, and the reader falls back from `p.html` to `p.corpo` when rendering a post — an empty or malformed `indicacoes.json` should not crash the build or the homepage.

## Related docs

- [Development](DEVELOPMENT.md) — local setup, commands, and code style
- [Getting Started](GETTING-STARTED.md) — prerequisites and first run
- [Configuration](CONFIGURATION.md) — `ASTRO_BASE` and other settings
