# Onboarding Summary

## Project State
- PROJECT.md: present
- REQUIREMENTS.md: present
- ROADMAP.md: present
- STATE.md: present

## Codebase Context
- Brownfield repo: yes
- Map readiness: complete
- Codebase map: .planning/codebase/ (complete codebase map — STACK, INTEGRATIONS, ARCHITECTURE, STRUCTURE, CONVENTIONS, TESTING, CONCERNS; committed `7ead31f`, drift-stamped at HEAD)
- Fast map available: yes (full map supersedes it)

## Docs Context
- Existing ADR/PRD/SPEC/RFC candidates: 0 (projection's pattern match found none)
- Manual doc reads performed anyway (zero candidate count ≠ no documentation context):
  - `PRODUCT.md` — impeccable product schema; binding owner brand/world model (2026-12-11 round): anonymous digital-first collective, single-ink design, banned words, BRT protocol
  - `AGENTS.md` — dev-server convention (`astro dev --background`) + Astro doc links
  - `docs/ensaio.md` — the owner's group essay; the editorial voice source text (mirrored in the home manifesto)
  - `README.md` — untouched Astro starter boilerplate (flagged in CONCERNS.md, fix tracked as HYG-06)
- All of the above fed PROJECT.md (What This Is / Constraints / Key Decisions) and the requirements.

## Content Data Spot-Check
- `src/data/site.js` reviewed 2026-12-12: numbering contiguous (007→001), no future dates, sample flags consistent, no null-field defects. One orphaned field (`dest`) recorded in `.planning/codebase/CONCERNS.md`.

## Recommended Next Step
- Immediate build step: `/gsd-discuss-phase 1` (Phase 1 — Data & coherence hygiene), or `/gsd-plan-phase 1` to plan directly
- Overview and phase management: `/gsd-manager`

---
*Onboarded: 2026-12-12 — map → project init → summary. Route: map-codebase → new-project (research skipped: brownfield with owner-bound PRODUCT.md + codebase map; see config `workflow.research: false`).*