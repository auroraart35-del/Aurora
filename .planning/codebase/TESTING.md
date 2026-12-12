---
last_mapped_commit: f0d2c5f27964a96f4cd3c0f6c5f42586c8190586
last_mapped_at: 2026-12-12
---
# Testing Patterns

**Analysis Date:** 2026-12-12

**Honest summary: this repository has no automated test suite.** No test runner, no test files, no lint config, and no type-check step exist. The verification net is: (1) `npm run build` succeeding, (2) the GitHub Actions deploy workflow, (3) manual/visual review via screenshots. Everything below documents what actually exists and what to use — not an aspirational suite.

## Test Framework

**Runner:**
- Not detected. No `jest.config.*`, `vitest.config.*`, `playwright.config.*`, or any test dependency in `package.json` (dependencies are only `astro`, `fast-xml-parser`, `sanitize-html`)

**Assertion Library:**
- Not detected

**Run Commands:**
```bash
npm run build      # astro build — the primary (and only automated) correctness gate
npm run dev        # astro dev — local server (port 4324 by project convention; AGENTS.md: use `astro dev --background`)
npm run preview    # serve the built dist/ locally
npm run astro -- check   # NOT set up: @astrojs/check is not installed and no check script exists — do not rely on it
```

There is no `npm test` script and no watch/coverage mode.

## Test File Organization

**Location:**
- Not detected. `find` over the repo (excluding `node_modules/`, `dist/`, `.git/`) returns zero `*.test.*` or `*.spec.*` files

**Naming:**
- Not applicable

**Structure:**
- Not applicable. If tests are ever added, the zero-dependency constraint (owner: free infra, simplicity) argues for a single `node --test` file under `scripts/` or a root `tests/` dir rather than a framework install

## Test Structure

**Suite Organization:**
```
Not applicable — no test suites exist.
```

**Patterns:**
- Not applicable

## Mocking

**Framework:** Not detected

**Patterns:**
- Not applicable

**What to Mock:**
- Not applicable

**What NOT to Mock:**
- Not applicable

## Fixtures and Factories

**Test Data:**
- Not applicable. Note: `src/data/site.js` contains sample ("AMOSTRA") post objects that function as the site's demo content, not as test fixtures — do not treat them as test data

**Location:**
- Not applicable

## Coverage

**Requirements:** None enforced — no coverage tooling exists

**View Coverage:**
```bash
# Not applicable — no coverage tooling
```

## What Actually Verifies Changes

Since there is no test suite, every change is verified through these real mechanisms. Use them; they are the contract.

**1. Build gate (`npm run build`):**
- `astro build` is the only automated check. It catches: broken imports, invalid frontmatter, `getStaticPaths` errors in `src/pages/publicacoes/[slug].astro`, malformed JSON in `src/data/*.json`, and CSS that Vite rejects
- It does NOT catch: runtime JS errors in the client `<script>` block (`src/layouts/Gazeta.astro:100-237`), visual regressions, or accessibility regressions
- Run it after any change to `src/`, `astro.config.mjs`, or data files

**2. CI workflow (`.github/workflows/deploy.yml`):**
- On push to `main`, every 6 hours (cron), or manual dispatch: `npm ci` → `node scripts/substack.mjs` (fetch Substack RSS into `src/data/substack.json`, commits and pushes if changed) → `npm run build` with `ASTRO_BASE=/Aurora/` → upload `dist/` → deploy to GitHub Pages
- A failed build blocks deployment, so CI is a hard gate — but it runs the same `astro build`, nothing more
- The Substack step fails soft: on feed errors it prints `::warning::` and exits 0, keeping the previous `src/data/substack.json` (`scripts/substack.mjs:28-31`)

**3. Manual + visual review:**
- Screenshot comparisons live in `shots/` (gitignored) — e.g. `shots/review-home-1440.png`, `shots/review-fold-390.png` — desktop (1440) and mobile (390) captures per page
- The `.impeccable/` directory holds design-review tooling output: `.impeccable/review/{home,cont,pub}/{desktop,mobile}.png`, `.impeccable/critique/` markdown critiques, `.impeccable/live/` annotation sessions, `.impeccable/config.json` detector ignores
- Dev-server flow per `AGENTS.md`: `astro dev --background`, then `astro dev status` / `astro dev logs` / `astro dev stop`

**4. Data-swap invariants (manual but critical):**
- `src/data/site.js` is the single swap point: index (`src/pages/publicacoes.astro`) and reader (`src/pages/publicacoes/[slug].astro`) both read `posts` from it. Any change to post shape must be checked against all three consumers plus `scripts/substack.mjs`'s output mapping (`site.js:148-156`: `id`, `titulo`, `resumo`, `iso`, `tempo`, `html`)
- The `[amostra]` disclaimer path (`site.substackReal === false`, `src/pages/publicacoes/[slug].astro:79-84`) and the real-feed path are two rendering modes — verify both by toggling `src/data/substack.json` locally (empty array = sample mode)

## Test Types

**Unit Tests:**
- Not used

**Integration Tests:**
- Not used. The closest thing: `scripts/substack.mjs` is exercised for real in CI against the live Substack feed (with an allorigins.win fallback source, `scripts/substack.mjs:9`)

**E2E Tests:**
- Not used. Visual QA is manual screenshot review (`shots/`, `.impeccable/review/`)

## Common Patterns

**Async Testing:**
- Not applicable. The only async code is `scripts/substack.mjs` (top-level await, `AbortSignal.timeout(30000)` per fetch) — verified by running it in CI, not by tests

**Error Testing:**
- Not applicable. Error handling is defensive-by-construction: nullish coalescing and fallbacks in frontmatter (`src/data/indicacoes.json` accessed via `indicacoes.itens ?? []`, `src/pages/index.astro:25`; `p.html ? ... : p.corpo.map(...)` in `src/pages/publicacoes/[slug].astro:39`) and fail-soft exit in `scripts/substack.mjs`

---

*Testing analysis: 2026-12-12*
