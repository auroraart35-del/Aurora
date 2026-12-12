---
last_mapped_commit: 8b16181af8bbdb0c26cb530b9fa44f9b98efbb59
last_mapped_at: 2026-12-12
---
# Testing Patterns

**Analysis Date:** 2026-12-12

## Test Framework

**Runner:**
- Not detected. No test runner in `package.json` dependencies or scripts (only `astro dev|build|preview|astro`).

**Assertion Library:**
- Not detected

**Run Commands:**
```bash
# No test commands exist. The de facto verification gates are:
npm run build                # static build must succeed (11 pages, ~650ms)
npx astro check              # available via astro CLI, NOT wired into scripts/CI
```

## Test File Organization

**Location:**
- No test files exist anywhere in the repo.

**Naming:**
- Not applicable

**Structure:**
```
(no test directories)
```

## Test Structure

**Suite Organization:**
```
(none — no suites)
```

**Patterns:**
- Not applicable

## Mocking

**Framework:** not applicable

**Patterns:**
```
(none)
```

**What to Mock:**
- Not applicable

**What NOT to Mock:**
- Not applicable

## Fixtures and Factories

**Test Data:**
- The content module doubles as the de facto fixture source: `src/data/site.js` (`site` + 7 sample `posts`) — all pages render from it.

**Location:**
- `src/data/site.js`

## Coverage

**Requirements:** None enforced

**View Coverage:**
```bash
# not applicable
```

## Test Types

**Unit Tests:**
- None

**Integration Tests:**
- None

**E2E Tests:**
- Not a framework — but there IS a de facto manual/visual verification workflow worth preserving:
  1. `npm run build` as the hard gate (must exit 0)
  2. `impeccable detect` (accessibility/contrast scan — returns `[]` when clean) and first-viewport action gate, run after UI changes (see git history + `shots/`)
  3. Visual review screenshots captured to `shots/` (gitignored) at desktop 1440×900 and mobile 390×844
  4. Post-deploy live verification against `https://retolc.github.io/aurora-violeta` (curl grep of built HTML, in-app browser comments round-trips)

## Common Patterns

**Async Testing:**
- Not applicable (no runtime tests)

**Error Testing:**
- Not applicable; error paths are static-by-construction (404 page, placeholder endpoints) and verified by hand

---

*Testing analysis: 2026-12-12*
