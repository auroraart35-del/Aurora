---
gsd_state_version: "1.0"
current_phase: 03
current_phase_name: 3 Production gate & re-map
status: phase 4 dropped; planning re-baselined against a439090
stopped_at: "2026-12-13: Quick task 261213-8je complete + toggle follow-up — dark mode noturno via prefers-color-scheme (ground #120033, ink #edebe7) + footer manual toggle (auto/claro/escuro); light provably invariant; LIVE on GH Pages + Vercel. Next: Phase 3 gate + re-map. Build green (6 pages)."
last_updated: "2026-12-13T06:36:25.000Z"
last_activity: 2026-12-13
last_activity_desc: "Completed quick task 261213-8je + toggle follow-up: dark mode noturno (prefers-color-scheme, #120033/#edebe7) + footer manual toggle (auto/claro/escuro, localStorage aurora_tema, data-theme forces over OS, head bootstrap no-flash); light verified invariant; pushed origin/main; live GH Pages + Vercel; deploy green."
state_head: 45b11355a49253fd9fcfecf51484e48311b87ca9
progress:
  total_phases: 3
  completed_phases: 1
  total_plans: 0
  completed_plans: 0
  percent: 33
---

# Project State

## Project Reference

See: .planning/PROJECT.md (re-baselined 2026-12-13)

**Core value:** A publication-as-institution façade populated with real Substack content and a real
contact channel, without changing its design, layout, or reading experience.
**Current focus:** Phase 3 production gate + re-map (the codebase map predates the radio/Anos2000/
cursor/autores wave). Phase 1 residuals are small hygiene. Phase 4 (editorial CMS) is dropped.

## Current Position

Phase: 03 (Production gate & re-map) — NEXT
Status: Phase 2 done by owner; Phase 1 re-scoped open; Phase 4 dropped
Last activity: 2026-12-13 - Completed quick task 261213-8je + toggle follow-up: dark mode
noturno via prefers-color-scheme (ground #120033, ink #edebe7) + footer manual toggle
(auto/claro/escuro, persists, no-flash); light provably invariant; pushed origin/main;
LIVE on GH Pages + Vercel; deploy green.
Next action: run the Phase 3 gate + re-map (`/gsd-plan-phase 3`): re-map `.planning/codebase/`
against the shipped tree, then build/crawl/a11y/visual/deploy verification.

Progress: [███░░░░░░░] 33% (Phase 2 done; Phases 1, 3 open)

## Performance Metrics

**Velocity:**
- This run: planning surgery only (no src changes); build verified green at a439090.

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1. Hygiene residuals (re-scoped) | 0 | TBD | - |
| 2. Real channels & content | — | done by owner | - |
| 3. Production gate & re-map | 0 | TBD | - |

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions. Recent decisions affecting current work:

- **Phase 4 dropped (owner, 2026-12-13):** the Sveltia-era editorial-CMS phase is nuked — directory
  deleted, references removed. Sveltia/Keystatic/Decap out of scope.
- **Full editing capacity via Pages CMS (owner, 2026-12-13, quick task 261213-60f):** owner
  superseded "weekly picks only" — site config, sobre+manifesto, muertos refs, autores and contato
  copy are now CMS-editable through five new type:file collections; articles deliberately stay
  Substack-written + CI RSS-pulled (substack.json NOT CMS-managed); radio.json editing deferred
  pending a form-UX decision.
- **Owner's newer src versions win (alignment PR #2, 2026-12-13):** local Phase 1 hygiene edits to
  site.js/Gazeta.astro/index/contato/publicacoes.astro were superseded, not re-applied; Phase 1 is
  re-scoped to the residuals that remain (dead config, hardcoded URLs, email wiring).
- **Out-of-GSD feature wave is reality:** radio, Anos2000 footer, cursor ring and autores band
  shipped without planning records; the roadmap documents them and the re-map must catch up.
- The design surface is owner-driven; GSD work is data/wiring/verification, never new visual
  direction.
- **Dark mode = OS-driven default + footer toggle (owner, 2026-12-13, quick task 261213-8je +
  follow-up):** nocturnal inversion via prefers-color-scheme (ground #120033, ink #edebe7);
  violet fills + amber stay as "screens" (they back the screen-blend dithered media and must
  stay dark); light mode provably invariant. Nav stays owner-pinned (no theme button in the
  nav); the manual control lives in the Anos2000 footer band — three-state "modo:
  auto/claro/escuro" cycle, persists in localStorage (`aurora_tema`), `data-theme` forces the
  theme over the OS, head bootstrap = no flash. Shipped live (GH Pages + Vercel). Dark favicon
  variants still deferred (see Deferred Items).

### Pending Todos

- Phase 3: re-map `.planning/codebase/` (missing radio/Anos2000/cursor/autores) + production gate.
- Phase 1 residuals: post-field hygiene only (tag/kws/dest on the amostras fallback) — dead config,
  hardcoded Substack URLs and contato email wiring were absorbed by quick task 261213-60f.
- Radio tracks (src/data/radio.json, 99 entries) not yet CMS-editable — follow-up quick task needs
  an owner decision on form UX (single-file list vs folder collection) + the R2 upload workflow.
- Known concerns (CONCERNS.md): HTML entity leaks in feed `resumo`; positional numbering shifts on
  each new publication; Anos2000 counter depends on a third-party endpoint
  (abacus.jasoncameron.dev) and a custom-domain hostname.

### Blockers/Concerns

- Phase 4 dropped — do not resurrect an editorial-CMS phase without an explicit owner request.
- No automated test suite; build + impeccable gates + manual visual review are the verification net.
- `.planning/codebase/` docs are stale vs the shipped tree (pre-radio); VERF-02 reopened.

### Quick Tasks Completed

| # | Description | Date | Commit | Directory |
|---|-------------|------|--------|-----------|
| 261213-60f | Full CMS editing capacity: site config, sobre+manifesto, muertos, autores, contato editable via Pages CMS; articles stay Substack+CI | 2026-12-13 | ead1413 | [261213-60f-the-pages-cms-doesnt-have-all-we-need-i-](./quick/261213-60f-the-pages-cms-doesnt-have-all-we-need-i-/) |
| 261213-8je | Dark mode noturno via prefers-color-scheme (#120033/#edebe7, light invariante) + toggle manual no rodapé (auto/claro/escuro, localStorage, no-flash); violet fills + amber preservados como telas; varredura --on-sol; brasão em tokens; LIVE GH Pages + Vercel | 2026-12-13 | 45b1135 | [261213-8je-make-a-dark-mode-for-the-website-use-imp](./quick/261213-8je-make-a-dark-mode-for-the-website-use-imp/) |

## Deferred Items

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| CMS | Editorial CMS (Sveltia / Pages extension) | Sveltia phase dropped 2026-12-13; Pages CMS extended to full site editing same day (quick 261213-60f); radio.json editing deferred | 2026-12-13 | — |
| Editions | magazine editions section content | Coming-soon state | 2026-12-12 | v2 |
| Subscribe | real form/embed backend | Substack link is the real channel now | 2026-12-12 | v2 |
| Theme | dark favicon/botao-aurora variants (night tab bar) | manual toggle SHIPPED (quick 261213-8je follow-up, commit 45b1135, live); favicon variants remain — external SVGs, need `<link media>` | 2026-12-13 | — |

## Session Continuity

Last session: 2026-12-13T03:20:00Z
Stopped at: Phase 4 nuked + planning re-baselined against a439090; next is the Phase 3 gate + re-map.
Resume file: .planning/ROADMAP.md
