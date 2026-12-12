---
last_mapped_commit: e069483584f592342395b207bb30cb3047cc7864
last_mapped_at: 2026-12-12
---
# Testing Patterns

**Analysis Date:** 2026-12-12

## Test Framework

**Runner:**
- Not detected. No test runner is installed: `package.json` has a single dependency (`astro ^7.5.0`) and its scripts are only `dev`, `build`, `preview`, `astro`.
- No test configuration exists anywhere: no `vitest.config.*`, `jest.config.*`, `playwright.config.*`, or `cypress.config.*` (verified 2026-12-12).
- `@astrojs/check` is not installed (0 matches in `package-lock.json`), so the `astro check` command mentioned in `README.md` is not usable as-is; enabling it requires `npm i -D @astrojs/check typescript` first.

**Assertion Library:**
- Not applicable — no test code exists.

**Run Commands:**
```bash
npm run build              # the only automated gate: production build (same command CI runs)
npm run dev                # dev server (AGENTS.md prescribes: astro dev --background)
```
- CI (`.github/workflows/deploy.yml`) runs `npm ci` then `npm run build` with `ASTRO_BASE: /Aurora/` and deploys `dist/` to GitHub Pages. There is no test, lint, or type-check step in CI.
- Dev loop per `AGENTS.md`: `astro dev --background`, then `astro dev status` / `astro dev logs` / `astro dev stop`. A dev server is already running on :4324 — leave it alone.

## Test File Organization

**Location:**
- No test files or test directories exist in the repo: zero `*.test.*` / `*.spec.*` matches outside `node_modules/` (verified 2026-12-12).
- If tests are introduced, co-locate them with the module they test (`src/data/site.test.js` for `src/data/site.js`) or use a top-level `tests/` directory. Do not place tests under `src/pages/` — that tree is the routing surface.

**Naming:**
- No convention exists yet. When adding: `<module>.test.js` matching the source file name (`site.test.js`, `slug.test.js`).

**Structure:**
```
(not applicable — no test tree exists)
```

## Test Structure

**Suite Organization:**
```
(not applicable — no suites exist)
```

**Patterns:**
- The de facto verification pattern for this repo is the production gate defined in `.planning/REQUIREMENTS.md` (VERF-01), not code:
  1. Clean `npm run build` — zero errors.
  2. Internal-link crawl with zero 404s — every `${base}publicacoes/<id>/` route resolves under the `/Aurora/` base.
  3. Accessibility scan clean, or exceptions documented — the ARIA/reduced-motion conventions in `src/layouts/Gazeta.astro` and `src/styles/gazeta.css` are the baseline.
  4. Visual review of every route at 1440×900 and 390×844 — 680px is the single responsive breakpoint in `src/styles/gazeta.css`.
- Run this gate after any change touching pages, data, or styles. It is the repo's acceptance test today.

## Mocking

**Framework:** Not applicable.

**Patterns:**
```
(not applicable — no mocked code exists)
```

**What to Mock:**
- Not applicable. If unit tests are added for consumers of `src/data/site.js`, mock nothing: the module is pure data with no I/O, no network, no environment reads.

**What NOT to Mock:**
- The `site`/`posts` data contract itself. Pages read `src/data/site.js` directly; a test that mocks it would verify the mock, not the single-swap-point principle the module header documents.

## Fixtures and Factories

**Test Data:**
```
(not applicable — the only fixture-like data is src/data/site.js itself:
7 sample posts (all marked AMOSTRA) + the site channel config, newest first)
```

**Location:**
- Sample content lives in `src/data/site.js` (the `posts` array) and is labeled AMOSTRA both in code comments and in the rendered UI (`[amostra]` notices). It doubles as the content fixture for manual verification: the reader (`src/pages/publicacoes/[slug].astro`) and the index (`src/pages/publicacoes.astro`) render from it. Never create a second copy of post data for tests.

## Coverage

**Requirements:** None enforced. No coverage tooling, no thresholds, no CI coverage step.

**View Coverage:**
```bash
# not applicable — no coverage tooling installed
```

## Test Types

**Unit Tests:**
- Not used. The only pure-logic candidate is the next-edition countdown math (`nextEdition()`, `render()`) inside the inline script of `src/layouts/Gazeta.astro`; it is not extracted into a module, so extraction into `src/data/` or a util module is the prerequisite for unit-testing it.

**Integration Tests:**
- Not used. The build itself is the integration check: `getStaticPaths()` in `src/pages/publicacoes/[slug].astro` generates one static page per post, and `npm run build` fails if the data module, a route, or an asset import is malformed.

**E2E Tests:**
- Not used. Manual visual review at the two viewports above (VERF-01) stands in for E2E. The `shots/` directory (gitignored) holds design-review screenshots from earlier owner rounds.

## Common Patterns

**Async Testing:**
```
(not applicable — no async test code exists; the site is fully static at build time,
and the only client timers (marquee, rotator, countdown) live in src/layouts/Gazeta.astro)
```

**Error Testing:**
```
(not applicable — authored src/ contains no try/catch or throw; error states are
designed copy with recovery links, e.g. src/pages/404.astro)
```

**If a test framework is added (prescriptive):**
- Use Vitest (`npm i -D vitest`): it is the Astro-native runner, needs no transform configuration for this ESM codebase (`"type": "module"` in `package.json`), and matches the Node engine floor (`>=22.23.4` in `package.json`; CI uses Node 22).
- Add `"test": "vitest run"` to `package.json` scripts and a CI step before Build in `.github/workflows/deploy.yml`.
- First test targets, in order of value:
  1. `src/data/site.js` shape — every post has `id`, `numero`, `titulo`, `resumo`, non-empty `corpo` array, `tempo`; `id`s unique; `site.substack`/`site.email` present.
  2. `getStaticPaths()` in `src/pages/publicacoes/[slug].astro` — one route per post, `slug === post.id`.
  3. `nextEdition()` countdown math, once extracted from `src/layouts/Gazeta.astro`.
- Keep tests data-driven off `src/data/site.js` — it is the single source of truth; hardcoding post fields in tests recreates the drift the swap-point design exists to prevent.

---

*Testing analysis: 2026-12-12*
