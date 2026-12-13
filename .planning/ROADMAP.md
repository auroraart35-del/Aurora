# Roadmap: Aurora

## Overview

**Post-merge re-baseline (2026-12-12).** The owner shipped substantial real work outside GSD after the
merge, and the live site (`auroraart35-del.github.io/Aurora`) already serves it: a real Substack feed
(CI-ingested), a real contact email, a live Pages CMS for weekly picks, site-wide tag removal, and
reader-page cleanup. The previous roadmap described the pre-merge world ("everything is sample, CMS
undecided") and is superseded. This roadmap reflects the actual tree (verified against HEAD `2e6d3d6`)
and the owner's decision to **repurpose the CMS phase for the already-live Pages CMS** rather than
build Sveltia from scratch. The design system stays locked throughout — all remaining work is data,
wiring, verification, or a CMS-surface extension.

## Reality check (what is already shipped)

- **Real Substack feed:** `src/data/substack.json` (CI-ingested by `scripts/substack.mjs` every 6h)
  rendered through the `posts` swap point (`src/data/site.js:159`). `substackReal` is now derived true,
  so the archive and reader pages show real posts, not the `amostras`.
- **Real contact email:** `orgaoaurora@gmail.com` on `/contato` (owner commit `a3844d3`) — but hardcoded,
  see Phase 1.
- **Pages CMS live:** `.pages.yml` manages `src/data/indicacoes.json` (weekly picks) + `public/uploads`
  media; the owner edits via the hosted admin (commits "via Pages CMS"). No `/admin` route needed.
- **Owner cleanups:** tag system removed site-wide (`59aa633`), reader welcome/stamp-row removed and
  marquee fixed (`f0d2c5f`), official X link added (`6bf3356`).
- **Locked design system** untouched across all of the above.

## Phases

- [x] **Phase 1: Hygiene residuals (current tree)** — finish the consistency pass the merged tree still
      needs: derive issue numbers, wire the contact email through `site.email`, retire the false
      `[amostra]` disclaimers now that content is real, route hardcoded Substack URLs through
      `site.substack`, drop dead data fields (`tag`/`kws`/`dest`, `emailReal`, `protocolo`), and remove
      orphaned assets. Zero visual change.
- [x] **Phase 2: Real channels & content** — **DONE by owner out-of-GSD** (real Substack + real email are
      live). Retained as a record; the residual honesty/cleanup work is folded into Phase 1. No separate
      execution needed.
- [ ] **Phase 3: Production gate & re-map** — the re-map half is satisfied by this re-baseline; what
      remains is the gate: build / internal-link crawl / a11y / visual review (1440×900 + 390×844) on
      every route, and live-deploy verification.
- [ ] **Phase 4: Editorial CMS via Pages CMS** *(repurposed from the Sveltia phase)* — extend the
      already-live Pages CMS beyond weekly picks to the full editorial surface, reusing the existing
      Phase 4 planning (content model, publish flow, editor access, draft/empty-state discipline)
      adapted from Sveltia to Pages CMS. **Owner go-ahead required** — this is a feature build that
      changes the data model.

## Phase Details

### Phase 1: Hygiene residuals (current tree)
**Goal**: The merged tree tells one true story — issue numbers derive from the feed, the contact email
renders from the swap point, no sample disclaimers remain now that content is real, no URLs/emails are
hardcoded around `site.js`, and dead fields/assets are gone — with zero visual change.
**Depends on**: Nothing.
**Requirements**: HYG-01, HYG-02, HYG-03, HYG-04, CHAN-01, CHAN-02, UI-01.
**Success Criteria** (what must be TRUE):
  1. No literal issue number remains; the dateline derives from the lead post (`posts.find(f => f.lead).numero`).
  2. `src/pages/contato.astro` renders `site.email`; `site.email` holds the real address (`orgaoaurora@gmail.com`); the dead `emailReal` flag is gone.
  3. The `[amostra]` footer note and the sample-form notice no longer claim the content is sample (content is real); reader-page amostra block stays gated off.
  4. Hardcoded Substack URLs in `index.astro`/`publicacoes.astro`/`[slug].astro` read `site.substack`; dead `tag`/`kws`/`dest`/`protocolo` fields removed.
  5. Orphaned images (`cruzesousa`, `dawn`, `hilda`), orphaned root `assets/fonts/`, and unreferenced `src/styles/fonts/` files removed; `npm run build` stays green; visual review shows zero design regression.
**Plans**: TBD (re-plan against the current tree; ~1–2 plans).

Plans:
- [ ] TBD (run /gsd-plan-phase against the re-baselined tree)

### Phase 2: Real channels & content — DONE (by owner, out-of-GSD)
**Goal**: The site carries the real Substack channel and real published writing.
**Status**: Achieved by the owner's commits (`dfe387a` substack texts, `1549684` Substack wiring,
`a3844d3` real email). The live site confirms it. Residual honesty/cleanup folded into Phase 1.
**Requirements**: CHAN-01, CHAN-02, CONT-01 — satisfied in substance; Phase 1 closes the wiring gaps.

### Phase 3: Production gate & re-map
**Goal**: The live site passes a full verification gate; `.planning/codebase/` reflects the shipped tree.
**Depends on**: Phase 1.
**Requirements**: VERF-01, VERF-02.
**Success Criteria** (what must be TRUE):
  1. Clean build; internal-link crawl returns zero 404s; accessibility scan clean or exceptions documented.
  2. Every route vision-reviewed at 1440×900 and 390×844; remaining issues fixed or explicitly accepted.
  3. Deploy verified live at `auroraart35-del.github.io/Aurora`.
  4. Codebase map re-run and committed; drift stamp on the current HEAD. *(Re-map done by the 2026-12-12 re-baseline.)*
**Plans**: TBD (~1 plan for the gate).

Plans:
- [ ] 03-01: Production gate — build, crawl, a11y, visual review, live-deploy verification.

### Phase 4: Editorial CMS via Pages CMS *(repurposed)*
**Goal**: Extend the live Pages CMS (`.pages.yml`) beyond weekly picks to the full editorial surface,
reusing the Sveltia phase's planning — content model, publish flow, editor access, draft/empty-state
discipline — adapted to Pages CMS. No DB, no new backend; git stays the source of truth; design locked.
**Depends on**: Phase 1 (hygiene first), and an explicit owner go-ahead (feature build, data-model change).
**Requirements**: CMS-01 (promoted from v2); UI-01.
**Repurposing note**: The engine changes (Pages CMS instead of Sveltia + OAuth Worker), but the reusable
planning is: the editorial content model, the publish-to-`main` flow, the destaque/lead discipline, the
draft-vs-published handling, and the empty-state register. See
`phases/04-4-editorial-cms-sveltia/04-CONTEXT.md` (repurposed) for the carried-over decisions.
**Plans**: TBD (re-plan against Pages CMS once the owner confirms scope).

Plans:
- [ ] TBD (run /gsd-plan-phase 4 after owner confirms Pages CMS scope)

## Progress

**Execution Order:** 1 → 3 → (4 optional, owner-gated). Phase 2 is done.

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Hygiene residuals | — | Done (executed in re-baseline) | 2026-12-12 |
| 2. Real channels & content | — | Done by owner (out-of-GSD) | 2026-12-12 |
| 3. Production gate & re-map | 0/1 | Re-map done; gate pending | - |
| 4. Editorial CMS (Pages CMS) | 0/TBD | Repurposed; owner-gated | - |