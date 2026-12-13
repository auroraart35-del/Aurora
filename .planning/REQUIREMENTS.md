# Requirements: Aurora

**Defined:** 2026-12-12
**Core Value:** A publication-as-institution façade that can be populated with real Substack content and a real contact channel without changing its design, layout, or reading experience.

## v1 Requirements

Requirements for the initial GSD-managed release. Each maps to a roadmap phase.

### Hygiene

- [x] **HYG-01**: Issue numbers derive from the posts data — changing the lead post updates the home dateline, picks header, and client dateline together; no literal "nº 007" remains in `src/pages/index.astro` or `src/layouts/Gazeta.astro`
- [ ] **HYG-02**: The contact page renders the email from `src/data/site.js` — updating `site.email` updates `src/pages/contato.astro` with no template edit (reopened 2026-12-13: the alignment carry kept the owner's `contato.astro`, which hardcodes `orgaoaurora@gmail.com`; `site.email` is dead config)
- [ ] **HYG-03**: Editorial arrays (mortos references, weekly picks, manifesto text) live in the swap-point module (`src/data/site.js`), not in page frontmatter
- [x] **HYG-04**: Dead code and dead assets removed — unreachable lead-card branch, unused images (`cruzesousa.jpg`, `dawn.jpg`, `hilda.jpg`), unused Bebas Neue fonts, orphaned root `assets/fonts/`, `src/assets/img/node_modules/` cache — with the build staying green
- [x] **HYG-05**: The X social stamp is fixed or removed — its label and href agree (currently X logo labeled "Aurora no X" links to Substack, `src/pages/index.astro:56-58`)
- [x] **HYG-06**: `package.json` name is `aurora` and `README.md` describes the project instead of the Astro starter boilerplate

### Channels

- [x] **CHAN-01**: Subscription links point at the real Substack endpoint and the `[amostra]` channel notices are gone (`substackReal: true` in `src/data/site.js`)
- [x] **CHAN-02**: The contact page shows the real contact email and the sample-address notice is gone — substantively done (real email live on `/contato`); note `site.js` still carries dead `emailReal: false` + placeholder address (Phase 1 residual)

### Content

- [x] **CONT-01**: The publicações archive presents real published writing in place of the 7 sample posts — owner-supplied texts or a build-time Substack feed — with every reader page (`/publicacoes/<id>/`) rendering correctly

### Verification

- [ ] **VERF-01**: The production gate passes — clean build, internal-link crawl with zero 404s, accessibility scan clean (or exceptions documented), and visual review of every route at 1440×900 and 390×844
- [ ] **VERF-02**: The codebase map is re-run (`/gsd-map-codebase`) and committed after out-of-GSD edits, so `.planning/codebase/` reflects the shipped tree (reopened 2026-12-13: the map predates the radio/Anos2000/cursor/autores wave)

### UI (constraint)

- [ ] **UI-01**: The locked design system survives every change — no new visual direction **from GSD work**, no banned words ("prancha", "gazeta", "cavaleiros do sol"), single-ink discipline intact (owner iterates the visual surface directly out-of-GSD — radio/Anos2000/cursor landed 2026-12-12/13; re-checked at the Phase 3 gate)

## v2 Requirements

Deferred to future release. Tracked but not in the current roadmap.

### Editorial Operations

- **EDED-01**: The "edições" section presents real magazine editions when the digital magazine exists (currently an explicit coming-soon state)
- **SUBS-01**: A real subscribe form/embed replaces the honest sample form on `/publicacoes/` (needs a channel backend decision)

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Backend / database / server | Static-only is an owner constraint ("maintain everything simple"); any dynamic feature needs an explicit owner decision |
| i18n / language switcher | Portuguese (BR) only — owner scope |
| Marketing, analytics, trackers | "We are not selling anything… 0 marketing"; trackers violate the no-corporate positioning |
| Corporate / portfolio framing | Positioning is publication-as-institution, not startup landing or portfolio |
| WordPress / hosted CMS backends | Fails the "totally free + no DB + minimum infrastructure" constraints the owner set on 2026-12-12 |
| Editorial CMS (Sveltia / Keystatic / Decap / `/admin` panel) | Dropped by owner 2026-12-13 — Pages CMS is live for weekly picks only; no editorial-CMS build planned |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| HYG-01 | Phase 1 | Done (verified against a439090 — numbers derive) |
| HYG-02 | Phase 1 | Open — carry superseded the wiring; `contato.astro` hardcodes the email, `site.email` is dead config |
| HYG-03 | Phase 1 | Open — mortos/manifesto still in page frontmatter (refactor deferred; image-import care needed) |
| HYG-04 | Phase 1 | Done (carry `3013458`) |
| HYG-05 | Phase 1 | Done (2026-12-12) |
| HYG-06 | Phase 1 | Done (2026-12-12) |
| UI-01 | constraint | Owner-driven exceptions landed out-of-GSD (radio/Anos2000/cursor); GSD work adds no visual direction |
| CHAN-01 | Phase 2 | Done (owner) |
| CHAN-02 | Phase 2 | Done (owner) — real email live; `site.js` dead config is a Phase 1 residual |
| CONT-01 | Phase 2 | Done (owner) |
| VERF-01 | Phase 3 | Pending — production gate |
| VERF-02 | Phase 3 | Open — map predates the radio/Anos2000/cursor/autores wave; re-map pending |

**Coverage:**
- v1 requirements: 12 total
- Mapped to phases: 12
- Unmapped: 0 ✓

---
*Requirements defined: 2026-12-12*
*Last updated: 2026-12-13 — Phase 4 dropped (CMS-01 → Out of Scope); HYG-02/VERF-02 reopened after the alignment carry*