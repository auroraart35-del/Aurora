# Roadmap: Aurora Coletivo — aurora-violeta

## Overview

Bring the live site under GSD management without touching its locked design: first make the data
model tell one true story (hygiene fixes the map catalogued), then swap the sample channels and
content for the real Substack/email/texts the owner provides, then pass a full production gate and
re-map the codebase after the owner's out-of-GSD edit rounds. Every phase is a data, wiring, or
verification change; the design system stays locked throughout.

## Phases

- [x] **Phase 1: Data & coherence hygiene** — derive issue numbers and editorial content from the
      swap-point module; remove dead code/assets; fix the X stamp and project metadata.
- [ ] **Phase 2: Real channels & content** — wire the real Substack endpoint and email; replace
      sample posts with real writing; sample notices disappear, design untouched.
- [ ] **Phase 3: Production gate & re-map** — build/crawl/a11y/visual gate on every route; verify
      the live deploy; refresh the codebase map at the shipped tree.
- [ ] **Phase 4: 4 Editorial CMS (Sveltia)** — git-based Sveltia admin at /admin so non-programmers
      publish posts/articles; content moves to Astro content collections; OAuth via sveltia-cms-auth.

## Phase Details

### Phase 1: Data & coherence hygiene
**Goal**: The site tells one true story — issue numbers, contact email, and editorial content all
derive from `src/data/site.js`, dead code/assets are gone, and the X stamp no longer lies — with
zero visual change.
**Depends on**: Nothing (first phase)
**Requirements**: HYG-01, HYG-02, HYG-03, HYG-04, HYG-05, HYG-06, UI-01
**Success Criteria** (what must be TRUE):
  1. No literal issue number remains in templates or the client script; the dateline, picks header,
     and client dateline all derive from the lead post's data (`posts.find(f => f.lead).numero`).
  2. `src/pages/contato.astro` renders `site.email`; editing the module updates the page.
  3. Mortos, picks, and manifesto text are read from the swap-point module, not page frontmatter.
  4. Dead assets/fonts/code removed; `npm run build` stays green; visual review at 1440×900 and
     390×844 shows zero design regression.
  5. The X stamp's label and href agree (or it is removed); `package.json` says `aurora-violeta`;
     README describes the project.
**Plans**: TBD (refined in `/gsd-plan-phase`; ~2 plans expected)

Plans:
- [x] 01-01: Derive issue numbers + consolidate editorial arrays into `src/data/site.js`.
- [x] 01-02: Cleanup pass — dead code/assets/fonts, X stamp, package name, README; build + visual gate.

### Phase 2: Real channels & content
**Goal**: The site carries the real Substack channel and real published writing; every `[amostra]`
channel notice is gone and the reading experience is structurally unchanged.
**Depends on**: Phase 1; requires owner-supplied real Substack URL, real contact email, and real
texts (or Substack feed access)
**Requirements**: CHAN-01, CHAN-02, CONT-01
**Success Criteria** (what must be TRUE):
  1. All outbound subscribe links point at the real Substack; `substackReal: true` removes the
     sample notices on reader pages and the archive.
  2. The contact page shows the real email; `emailReal: true` removes the sample-address notice.
  3. The archive lists real posts; every reader page renders (owner-supplied data or a build-time
     feed loader replacing the sample `posts` array).
  4. No layout, typography, or component change — design diff against Phase 1 is empty.
**Plans**: TBD (refined in `/gsd-plan-phase`; ~2 plans expected)

Plans:
- [ ] 02-01: Channel swap — real Substack/email values, flags flipped, notices removed, links verified.
- [ ] 02-02: Real content — posts data replaced (owner texts or feed loader); reader pages verified.

### Phase 3: Production gate & re-map
**Goal**: The live site passes a full verification gate, and `.planning/codebase/` reflects the
shipped tree after the owner's out-of-GSD edits.
**Depends on**: Phase 2
**Requirements**: VERF-01, VERF-02
**Success Criteria** (what must be TRUE):
  1. Clean build; internal-link crawl returns zero 404s; accessibility scan clean or exceptions
     documented with reasons.
  2. Every route vision-reviewed at 1440×900 and 390×844; remaining issues fixed or explicitly
     accepted.
  3. Deploy verified live at `retolc.github.io/aurora-violeta`.
  4. `/gsd-map-codebase` re-run and committed; drift stamp lands on the current HEAD.
**Plans**: TBD (refined in `/gsd-plan-phase`; ~2 plans expected)

Plans:
- [ ] 03-01: Production gate — build, crawl, a11y, visual review, live deploy verification.
- [ ] 03-02: Codebase re-map + stamp at the shipped tree; planning docs reconciled.

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Data & coherence hygiene | 2/2 | Complete | 2026-12-12 |
| 2. Real channels & content | 0/TBD | Not started | - |
| 3. Production gate & re-map | 0/TBD | Not started | - |

### Phase 4: 4 Editorial CMS (Sveltia)

**Goal:** A git-based Sveltia CMS at `/admin` lets non-programmer editors publish posts/articles and
edit site content; content migrates from `src/data/site.js` into Astro content collections; GitHub
OAuth via the official sveltia-cms-auth Worker; no DB; design locked.
**Requirements**: CMS-01 (promoted from v2); UI-01 (design lock still binding)
**Depends on:** Phase 1 — REORDER LOCKED in `04-CONTEXT.md` (D-09): the CMS lands before real
content; final order/numbering to be reconciled by the planner; the production gate stays last.
**Plans:** 0 plans

Plans:
- [ ] TBD (run /gsd-plan-phase 4 to break down)
