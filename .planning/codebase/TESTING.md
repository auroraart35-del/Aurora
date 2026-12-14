---
last_mapped_commit: 3af28a7349d33f2f08688bc94f7d07385615dabc
last_mapped_at: 2026-12-14
---
<!-- refreshed: 2026-12-13 -->
---
last_mapped_commit: 3af28a7349d33f2f08688bc94f7d07385615dabc
last_mapped_at: 2026-12-13
---
# Testing Patterns

**Analysis Date:** 2026-12-13

**Honest summary: this repository has no automated test suite.** `package.json` has no test script, no test dependency (deps: `astro` 7.5.0, `@astrojs/rss`, `fast-xml-parser`, `sanitize-html`), zero `*.test.*`/`*.spec.*` files, no lint/format/type-check configs, no coverage tooling. The real verification net: (1) `npm run build` as the single automated gate, (2) content-schema + JSON-parse validation inside that build, (3) three GitHub Actions workflows in `.github/workflows/`, (4) live-site crawls, byte-level dist-vs-production comparisons, and screenshot/design-review rounds. Document what exists; do not invent a suite.

## Test Framework

**Runner:**
- Not detected. No `jest.config.*`, `vitest.config.*`, `playwright.config.*`, `@playwright/*`; no devDependencies at all in `package.json`.

**Assertion Library:**
- Not detected.

**Run Commands:**
```bash
npm run build      # astro build — the primary (and only automated) correctness gate
npm run dev        # astro dev — local server (port 4324; AGENTS.md: start with `astro dev --background`, manage via `astro dev status` / `logs` / `stop`)
npm run preview    # serve the built dist/ locally
node scripts/substack.mjs         # fetch Substack RSS -> src/data/substack.json (fail-soft)
node scripts/optimize-images.mjs  # sharp re-encode, 400KB/image cap report
node scripts/md-img-lazy.mjs      # add width/height/loading=lazy to markdown <img>
node scripts/arquivar-indicacoes.mjs  # archive last week's indicacoes -> indicacoes_acervo.json
```

There is no `npm test`, no watch mode, no coverage. `@astrojs/check` is not installed — do not claim a type-check script.

## Test File Organization

**Location:**
- Not detected — a scan excluding `node_modules/`, `dist/`, `.git/`, `shots/` returns zero test files.

**Naming / Structure:**
- Not applicable. If tests are ever added, the zero-dependency constraint (owner: free infra, simplicity) argues for a single `node --test` file under `scripts/` — not a framework install.

## Test Structure / Mocking / Coverage

All not applicable: no suites, no assertions, no mocking framework, no coverage requirement. `src/data/site.js` sample posts ("AMOSTRA") and `src/data/indicacoes.json` are live site content — demo data, not test fixtures.

## What Actually Verifies Changes

Every change is verified through these real mechanisms. They are the contract.

**1. Build gate (`npm run build`):**
- `astro build` compiles all 15 `.astro` files (via `@astrojs/compiler`), runs Vite, evaluates every frontmatter, executes `getStaticPaths` (`src/pages/publicacoes/[slug].astro`, `src/pages/edicoes/[slug].astro`, `src/pages/ensaios/[...slug].astro`) and the `GET` handler (`src/pages/rss.xml.js`), imports all `src/data/*.json`.
- Catches: broken imports, invalid frontmatter, `getStaticPaths` errors, malformed JSON, content-schema violations, CSS Vite rejects.
- Does NOT catch: client `<script>` runtime errors (the ~733-line script block in `src/layouts/Gazeta.astro`), visual regressions, accessibility regressions.
- Run it after any change to `src/`, `astro.config.mjs`, `tsconfig.json`, `.pages.yml`, `scripts/`, `public/`, `.github/workflows/` — the deploy workflow builds the same way.

**2. Content schema (closest thing to a unit test):**
- `src/content.config.ts` — `defineCollection` + `glob('./src/content/ensaios/*.md')` with schema: `titulo` required, `resumo` optional, `autor` default `'Aurora Coletivo'`, `data` date-coerced, `edicao`/`dossie`/`tag`/`destaque` optional. A non-conforming ensaio frontmatter (e.g. `china-schmitt-punicao.md`) fails the build.
- `getCatalogoEnsaios()` (`src/data/ensaios.js:36`) merges the content collection with `posts` from `src/data/site.js`, sorts by date desc, renumbers — the catalog, RSS, and reader all derive from it, so data-shape drift surfaces at build time.

**3. CMS config validation (hard gate):**
- `.pages.yml` registers 10 Pages CMS collections (`indicacoes`, `site`, `sobre`, `mortos`, `contato`, `datelines`, `edicoes`, `faixa`, `ensaios`, `edicoes_lista`) + media. The config must parse in the CMS or the admin breaks entirely — Pages CMS has no `markdown` field type, and using one broke the whole config (fixed in `e7b2ce0`; ensaio `body` is `type: rich-text`, `.pages.yml:119`). New CMS fields must use types Pages CMS actually supports.

**4. CI workflows (3, all in `.github/workflows/`):**
- `deploy.yml` — triggers: push to `main`, `workflow_dispatch`, `schedule: cron '17 */6 * * *'`. Steps: checkout → Node 22 → `npm ci` → `node scripts/substack.mjs` (commits `substack: textos novos` and pushes if changed) → `npm run build` → upload `dist/` → `actions/deploy-pages`. A failed build blocks deployment: CI is a hard gate running the same `astro build`, nothing more. The Substack fetch fails soft: source list direct + allorigins.win relay, then `::warning::` + `process.exit(0)` keeps the previous `src/data/substack.json` (`scripts/substack.mjs:28-31`).
- `arquivar-indicacoes.yml` — `cron '0 8 * * 1'` (Mondays), push touching `src/data/indicacoes.json`, dispatch: runs `scripts/arquivar-indicacoes.mjs`, commits `acervo: arquiva semana anterior das indicações` to `src/data/indicacoes_acervo.json` (`parseJsonSafe()` keeps it exit-0 on bad data, `:18`).
- `zerar-contador.yml` — `workflow_dispatch` only: builds + `actions/configure-pages`, curls the site root, resets the Abacus visitor counter via `secrets.ABACUS_ADMIN_KEY`, then verifies the counter reads 0 — the one scripted post-deploy check in the repo, failing with `::error::` and exit 1 if not (`:31-34`).
- Secrets/credentials (Abacus key; Cloudflare/R2 tokens) exist only as GitHub Actions secrets / env vars — nothing secret is tracked in the repo.

**5. Manual + visual review (the QA culture):**
- Screenshot rounds in gitignored `shots/` — desktop 1440 / mobile 390 per page (`astro dev --background` per `AGENTS.md`).
- `.impeccable/` holds design-review artifacts: `surfaces/index.md`, `brief-home.md`, `critique/`, `mocks/`, `questions/`, `reference/`, `config.json`.
- Owner feedback arrives as DOM comments / HTML mocks and is closed in named rounds (`fix(leitor): fechar F1, F3, F5, F6 ...`).
- Live-site verification after deploys: crawls of https://www.ligaurora.com.br and byte-level dist-vs-production comparisons; mobile-specific checks (iOS WebKit blank-render was verified live, withastro/astro#15727/#16058 — see the guard block in `src/layouts/Gazeta.astro:52-65`).

**6. Data-swap invariants (manual, critical):**
- `src/data/site.js` is the single swap point: index, reader, catalog, and RSS all read `posts` from it. Any post-shape change must be checked against `src/pages/index.astro`, `src/pages/publicacoes/[slug].astro`, `src/data/ensaios.js`, `src/pages/rss.xml.js`, and the output mapping in `scripts/substack.mjs:39-48` (`id`, `titulo`, `resumo`, `iso`, `tempo`, `html`).
- Two rendering modes: sample (amostra) vs real — verify both by toggling `src/data/substack.json` locally (empty = amostra) and the `substackReal` flag (`src/data/site.js:19`); the amostra disclaimer renders at `src/pages/publicacoes/[slug].astro:94-99`.

## Test Types

**Unit Tests:** Not used.
**Integration Tests:** Not used. Closest: `scripts/substack.mjs` runs for real in CI against the live feed (top-level await, `AbortSignal.timeout` per fetch); `scripts/arquivar-indicacoes.mjs` runs for real weekly.
**E2E Tests:** Not used. Visual QA = screenshot review; production checks = live crawls + the `zerar-contador` verify step.

## Common Patterns

**Error-handling validation:** defensive by construction, not tested — `indicacoes.itens ?? []` (`src/pages/index.astro:20`), `{p.html ? <Fragment set:html={p.html} /> : p.corpo.map(...)}` (`src/pages/publicacoes/[slug].astro:52`), fail-soft `process.exit(0)` in `scripts/substack.mjs`.

**Performance checks:** `scripts/optimize-images.mjs` prints per-file size vs the 400KB cap (the mobile-first budget); `scripts/md-img-lazy.mjs` guarantees width/height + lazy attrs on markdown images. Run both after adding imagery; the cap report is the check.

## The Gap (plainly)

No tests exist for the ~733 lines of client JS in `src/layouts/Gazeta.astro` and the 5 components (radio queue, theme, session timer, cursor, reader tools). A build success says nothing about their runtime behavior — client regressions have historically been caught by live mobile/debug sessions (e.g. the mobile-safari-blank-render guard). If a gate is ever needed for this surface, the cheapest fit with project constraints is one `node --test` file exercising pure helpers (`slugifyEdicao`, `parseDataPt`, `getCatalogoEnsaios` ordering) in `scripts/` — no framework, no browser.

---

*Testing analysis: 2026-12-13*
