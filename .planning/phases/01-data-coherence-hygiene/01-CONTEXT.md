# Phase 1: Data & coherence hygiene - Context

**Gathered:** 2026-12-12
**Status:** Ready for planning
**Mode:** Autonomous smart-discuss (no interactive questions — every grey area resolved as a reversible technical choice or was pre-approved by the ROADMAP).

<domain>
## Phase Boundary

Make the site tell one true story with **zero visual change**: issue numbers, the contact email,
and the editorial arrays (mortos / picks / manifesto) all derive from the single swap-point module
(`src/data/site.js`); dead code and dead assets are removed; the lying X stamp is gone; project
metadata is reconciled. The locked design system (UI-01) is untouched — the only visible delta is
the owner-pre-approved removal of the X social stamp.

Out of scope: any new visual direction, the duplicated "edições em breve" block (live duplication,
not dead code), the duplicated brand SVG (design-area refactor), image dimensions/lazy-loading
(perf, Phase 3 gate territory), SEO/OG metadata (flagged as a future phase).
</domain>

<decisions>
## Implementation Decisions

### Issue numbers (HYG-01)
- Derive the lead issue number from `posts.find(f => f.lead).numero` in all three places: the SSR
  home dateline, the home picks header, and the client-overwritten dateline. The client script
  receives the number via a `data-numero` attribute on `#hoje` (the layout is shared; the number is
  a home-page concept, so it is injected by `index.astro`, not imported into the layout).
- While editing the client dateline line, align its month format to `short` so it matches the SSR
  path and the owner's preview mock ("11 de dez. de 2026"). This also removes the catalogued
  post-hydration format swap (CONCERNS "Date format changes after hydration"). — Reversibility:
  reversible — one format token in one script line.

### Contact email (HYG-02)
- `contato.astro` imports `site` and renders `site.email` in both the `mailto:` href and the link
  text; the `[amostra] endereço provisório` notice is gated on `{!site.emailReal && ...}`. This
  wires the currently-dead `emailReal` flag so Phase 2 can retire the notice by flipping one flag.
  No visible change now (flag stays false, email value unchanged).

### Editorial arrays (HYG-03)
- Move `mortos`, `picks`, and the manifesto paragraphs from `index.astro` frontmatter/inline markup
  into `src/data/site.js` as named exports. `mortos` carries its image imports in `site.js`
  (Astro/Vite resolves asset imports in `.js` identically; the rotator needs the resolved `.src`
  string for its `data-items` JSON).
- Manifesto: move the existing 5 paragraphs verbatim (Option A). Do **not** derive from
  `docs/ensaio.md` at build time — that file is a single continuous paragraph, and re-splitting it
  risks a visual change, which this phase forbids. The ensaio.md duplication is noted as deferred.
- HYG-03 is kept despite the pending CMS (D-09 flags it "partially redundant"): it is cheap, it
  completes the ROADMAP-defined phase, and it keeps the single-seam contract true until Phase 4
  migrates content into collections.

### Dead code & assets (HYG-04)
- Remove the unreachable lead-card branch (`{f.lead && ...}` + the `lead` class in the home feed
  map) — the feed is filtered to exclude the lead, and only one post is `lead: true`.
- Remove the dead `rise` class (0 definitions, 12 usages across 4 pages) — vestige of removed
  entrance animations (owner directive: "entrances removed: page is static").
- Delete unused images (`cruzesousa.jpg`, `dawn.jpg`, `hilda.jpg` — 0 imports), the orphaned root
  `assets/fonts/` directory, the 4 undeclared woff2 faces under `src/styles/fonts/` (keep only the
  4 declared: arimo-latin, arimo-700-latin, archivo-black-400-latin, archivo-black-400-latin-ext),
  and the stray `src/assets/img/node_modules/` vite-sync cache.

### X stamp (HYG-05)
- Remove the second social cell (X logo, `aria-label="Aurora no X"`) — it links to the Substack URL,
  and no real X profile exists for this anonymous collective, so "fix the href" has no valid target.
  The ROADMAP pre-approves removal ("label and href agree **or it is removed**"). The
  `.stamp-row.social` grid is left untouched (conservative: no design-system CSS edit); the single
  remaining Substack cell occupies the left column. Flagged for the visual gate.

### Project metadata (HYG-06)
- `package.json` name → `aurora`. The ROADMAP/REQUIREMENTS text says `aurora-violeta`, but that
  predates the owner's retarget commit `166c7f0` (remote `auroraart35-del/Aurora`, base `/Aurora/`);
  CONCERNS flags three conflicting identities and asks to converge on the real one. `aurora` matches
  the repo and wordmark. Deviation from the literal requirement text is recorded here.
- Rewrite `README.md` to describe Aurora Coletivo (replace the Astro starter boilerplate).
- The stale `aurora-violeta` / `retolc.github.io` references in the planning docs are **not** edited
  here (CONCERNS marks them owner/GSD-doc, needing sign-off); flagged for the orchestrator/Phase 3.

### Decided autonomously
- [Issue numbers] Q: "Should the client dateline derive the number from data or keep a literal?" → Selected: "derive via data-numero attribute" — reversible, one script line.
- [Issue numbers] Q: "Month format on the client dateline?" → Selected: "short, matching SSR + owner mock" — reversible, one token; removes a catalogued hydration swap.
- [Editorial arrays] Q: "Move manifesto to site.js, or derive from docs/ensaio.md?" → Selected: "move the 5 paragraphs verbatim" — reversible; deriving would risk a visual change.
- [Dead code] Q: "Remove the dead `rise` class or define it?" → Selected: "remove" — reversible; entrances were deliberately removed.
- [X stamp] Q: "Remove or keep the X social cell?" → Selected: "remove" — ROADMAP pre-approved; no real X target exists to link to.
- [Metadata] Q: "package.json name?" → Selected: "`aurora`" — reversible; private package, converges on the post-retarget identity.
- [HYG-03 vs CMS] Q: "Do HYG-03 now even though the CMS will re-migrate?" → Selected: "yes" — reversible; cheap, completes the phase, keeps the seam true.

### Claude's Discretion
- Exact task breakdown within the two ROADMAP plans (01-01 derive+consolidate, 01-02 cleanup+gate).
- Whether the lone Substack social cell needs a minor layout tweak if the visual gate flags the
  half-empty row (conservative default: leave the grid as-is).

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/data/site.js` — the single swap point; already exports `site` + `posts`. Gains `mortos`,
  `picks`, `manifesto` and the image imports they need.
- `destaque` (= `posts.find(f => f.lead)`) already computed in `index.astro:23` — the source for the
  derived issue number.

### Established Patterns
- Single data seam: pages import from `site.js`, never fork content (CONVENTIONS.md).
- BASE_URL discipline (`import.meta.env.BASE_URL`) for all internal links.
- Honest states: `[amostra]` notices gated on `substackReal`/`emailReal` flags.

### Integration Points
- `src/pages/index.astro` — dateline, picks header, feed map, social row, manifesto, mortos rotator.
- `src/layouts/Gazeta.astro:196-200` — client dateline overwrite (shared layout).
- `src/pages/contato.astro:18-19` — hardcoded email + unconditional notice.
- `src/styles/gazeta.css` — font `@font-face` block (lines 8-35); `.stamp-row.social` grid (line 179).
</code_context>

<specifics>
## Specific Ideas

- Owner preview mock (`~/Downloads/Aurora_—_prévia_com_indicações_da_semana.html`) shows the dateline
  as "aurora · nº 007 · 11 de dez. de 2026" — confirms the `short` month format target.
- The owner's real essay lives in `docs/ensaio.md` (source of the manifesto prose); a future build-time
  derivation could remove the duplication once the paragraph split is confirmed stable.
</specifics>

<deferred>
## Deferred Ideas

- Derive the manifesto from `docs/ensaio.md` at build time (eliminate duplication) — after Phase 4.
- Reconcile stale `aurora-violeta` / `retolc.github.io` references in PROJECT.md / REQUIREMENTS.md /
  ROADMAP.md — owner/GSD docs, needs sign-off; Phase 3 re-map territory.
- Duplicated "edições em breve" block and duplicated brand SVG — live duplication, not dead code;
  candidate for a later cleanup, out of Phase 1 scope.
- SEO/OG/sitemap metadata — flagged by CONCERNS as a future phase.
</deferred>

---

*Phase: 1 — Data & coherence hygiene*
*Context gathered: 2026-12-12 (autonomous smart-discuss)*