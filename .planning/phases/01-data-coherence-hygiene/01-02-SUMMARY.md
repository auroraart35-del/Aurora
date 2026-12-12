---
phase: 01-data-coherence-hygiene
plan: 02
subsystem: cleanup
tags: [astro, dead-code, build, visual-gate]

requires:
  - phase: 01-data-coherence-hygiene
    plan: 01
    provides: content consolidated into src/data/site.js
provides:
  - dead code/assets/fonts removed
  - X stamp removed; the single Substack stamp reads as intentional (full-width)
  - package name aurora-violeta; README describes the project
  - build green + visual gate passed at 1440x900 and 390x844
affects: [03-production-gate-remap]

tech-stack:
  added: []
  patterns: ["zero-visual-change hygiene verified by build + screenshot gate"]

key-files:
  created: []
  modified: [src/pages/index.astro, src/pages/publicacoes.astro, src/pages/404.astro, src/styles/gazeta.css, package.json, README.md]

key-decisions:
  - "X stamp removed (owner-pre-approved, HYG-05); the single remaining Substack cell spans the full stamp-row so it reads intentional, not orphaned"
  - "package.json name set to aurora-violeta per HYG-06 (project codename), not the retargeted repo slug"

requirements-completed: [HYG-04, HYG-05, HYG-06, UI-01]

coverage:
  - id: D1
    description: "Dead code/assets/fonts removed; npm run build stays green"
    requirement: HYG-04
    verification:
      - kind: other
        ref: "removed .rise class (4 pages), 3 unused images (cruzesousa/dawn/hilda), 4 undeclared fonts, orphaned root assets/, stray src/assets/img/node_modules cache; npm run build -> 11 pages green"
        status: pass
    human_judgment: false
  - id: D2
    description: "X stamp removed; its label and href no longer disagree"
    requirement: HYG-05
    verification:
      - kind: other
        ref: "grep 'Aurora no X' src/pages/index.astro -> 0; social row is now a single full-width Substack stamp"
        status: pass
    human_judgment: false
  - id: D3
    description: "package.json name is aurora-violeta; README describes the project"
    requirement: HYG-06
    verification:
      - kind: other
        ref: "package.json name = aurora-violeta; README rewritten (Astro starter boilerplate gone)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Visual review at 1440x900 and 390x844 shows zero design regression"
    requirement: UI-01
    verification:
      - kind: automated_ui
        ref: "screenshots aurora_top2.png (desktop) + aurora_mobile.png; single-ink design intact, dateline nº 007, no overflow/broken images"
        status: pass
    human_judgment: true
    rationale: "Visual design regression is ultimately a human judgment; screenshots captured for owner sign-off"

duration: ~40min
completed: 2026-12-12
status: complete
---

# Phase 1 (plan 02): Cleanup pass + build/visual gate

**Dead code/assets/fonts removed, the lying X stamp deleted (a single full-width Substack stamp remains), package renamed `aurora-violeta`, README rewritten — build green and the visual gate passed with zero design regression.**

## Accomplishments
- Removed the dead `.rise` class (4 pages), 3 unused images (cruzesousa/dawn/hilda), 4 undeclared font files, the orphaned root `assets/` tree, and a stray `src/assets/img/node_modules/` cache.
- Removed the X stamp (dead link mislabeled "Aurora no X" that pointed at the Substack URL); the single remaining Substack cell now spans the full stamp-row so it reads intentional rather than orphaned.
- `package.json` name → `aurora-violeta` (HYG-06 project codename); README rewritten to describe the project (no Astro starter boilerplate).
- `npm run build` green (11 pages); visual gate passed at desktop (1440×900) and mobile (390×844).

## Files Created/Modified
- `src/pages/index.astro`, `src/pages/publicacoes.astro`, `src/pages/404.astro` — removed dead `.rise` class
- `src/styles/gazeta.css` — `.stamp-row.social` single full-width column after X removal
- `package.json` — name `aurora-violeta`
- `README.md` — rewritten (project description, swap-point, commands, structure)
- deleted: 3 unused images, 4 undeclared fonts, root `assets/` tree

## Decisions Made
- X stamp removed rather than fixed — the owner has no X channel and the stamp linked to the same Substack URL.
- Social row set to a single full-width column so the lone stamp doesn't look orphaned (the only visual delta, and it completes the approved removal).

## Deviations from Plan
None - plan executed as written.

## Next Phase Readiness
- Phase 3 (production gate) can run the full crawl/a11y/visual gate; note its deploy criterion still references the stale `retolc.github.io/aurora-violeta` target and needs reconciling with the current `auroraart35-del/Aurora` (base `/Aurora/`) deploy.

---
*Phase: 01-data-coherence-hygiene · Completed: 2026-12-12*