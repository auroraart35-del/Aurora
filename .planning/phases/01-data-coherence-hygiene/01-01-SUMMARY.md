---
phase: 01-data-coherence-hygiene
plan: 01
subsystem: data
tags: [astro, data-model, refactor]

requires:
  - phase: onboarding
    provides: codebase map (CONCERNS.md) cataloguing the drift with file:line
provides:
  - issue numbers derived from the lead post in every template + the client script
  - contato.astro renders site.email (module edit updates the page)
  - mortos / picks / manifesto consolidated into src/data/site.js
affects: [02-real-channels-content, 04-editorial-cms-sveltia]

tech-stack:
  added: []
  patterns: ["single swap-point: all editorial content derives from src/data/site.js"]

key-files:
  created: []
  modified: [src/data/site.js, src/pages/index.astro, src/pages/contato.astro, src/layouts/Gazeta.astro]

key-decisions:
  - "picks-header date derived in DD.MM. (trailing-dot) format to match the meta-field convention and keep the rendered string byte-identical (zero visual change)"
  - "client dateline reads the issue number from a data-numero attribute instead of a literal"

requirements-completed: [HYG-01, HYG-02, HYG-03]

coverage:
  - id: D1
    description: "No literal issue number remains; dateline, picks header, and client dateline derive from posts.find(f=>f.lead).numero"
    requirement: HYG-01
    verification:
      - kind: other
        ref: "grep -rn 'nº 007' src/pages/index.astro src/layouts/Gazeta.astro -> 0 matches; built HTML renders data-numero='007' + derived dateline 'aurora · nº 007 · ...'"
        status: pass
    human_judgment: false
  - id: D2
    description: "contato.astro renders site.email; editing the module updates the page"
    requirement: HYG-02
    verification:
      - kind: other
        ref: "grep contato@auroracoletivo src/pages/contato.astro -> 0; site.email referenced; [amostra] notice gated on !site.emailReal"
        status: pass
    human_judgment: false
  - id: D3
    description: "mortos, picks, and manifesto read from src/data/site.js, not page frontmatter"
    requirement: HYG-03
    verification:
      - kind: other
        ref: "index.astro imports {mortos,picks,manifesto} from site.js; frontmatter arrays removed; rotator data-items + 5 manifesto paragraphs render from data in dist/index.html"
        status: pass
    human_judgment: false

duration: ~35min
completed: 2026-12-12
status: complete
---

# Phase 1 (plan 01): Derive issue numbers + consolidate editorial content

**Issue numbers, the contact email, and the mortos/picks/manifesto content now all derive from `src/data/site.js` — the single swap point — with zero literal issue number left in templates or the client script.**

## Accomplishments
- Dateline, picks header, and the client-side dateline overwrite all derive the issue number from `posts.find(f => f.lead).numero` (the client script reads a `data-numero` attribute); zero literal `nº 007` remains in `index.astro` or `Gazeta.astro`.
- `contato.astro` renders `site.email` and gates its `[amostra]` notice on `!site.emailReal`.
- `mortos` (six owner references + portrait imports), `picks`, and the five-paragraph `manifesto` moved from `index.astro` frontmatter into `src/data/site.js`; the page imports them and the dead `lead-fig` branch was removed.

## Files Created/Modified
- `src/data/site.js` — added `mortos`, `picks`, `manifesto` exports + six portrait image imports
- `src/pages/index.astro` — derive issue number/date; import consolidated arrays; removed dead lead-fig branch + X stamp
- `src/pages/contato.astro` — render `site.email`
- `src/layouts/Gazeta.astro` — client dateline reads `data-numero`

## Decisions Made
- Picks-header date derived in `DD.MM.` (trailing dot) to match the `meta`-field convention ("turno 03:00 · 04.12.") and keep the rendered string byte-identical — zero visual change.

## Deviations from Plan
None - plan executed as written.

## Next Phase Readiness
- Phase 2 (real channels) can flip `substackReal`/`emailReal` and swap content in `site.js` without touching pages.

---
*Phase: 01-data-coherence-hygiene · Completed: 2026-12-12*