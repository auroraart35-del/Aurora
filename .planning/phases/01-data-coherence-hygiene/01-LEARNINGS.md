---
phase: 01
phase_name: "Hygiene residuals (re-scoped)"
project: "Aurora"
generated: "2026-12-14"
counts:
  decisions: 19
  lessons: 13
  patterns: 9
  surprises: 9
missing_artifacts:
  - "01-VERIFICATION.md"
  - "01-UAT.md"
sources:
  - ".planning/phases/01-data-coherence-hygiene/01-CONTEXT.md"
  - ".planning/phases/01-data-coherence-hygiene/01-01-PLAN.md"
  - ".planning/phases/01-data-coherence-hygiene/01-01-SUMMARY.md"
  - ".planning/phases/01-data-coherence-hygiene/01-02-PLAN.md"
  - ".planning/phases/01-data-coherence-hygiene/01-02-SUMMARY.md"
  - ".planning/quick/261213-60f-the-pages-cms-doesnt-have-all-we-need-i-/261213-60f-PLAN.md"
  - ".planning/quick/261213-60f-the-pages-cms-doesnt-have-all-we-need-i-/261213-60f-SUMMARY.md"
  - ".planning/quick/261213-8je-make-a-dark-mode-for-the-website-use-imp/261213-8je-PLAN.md"
  - ".planning/quick/261213-8je-make-a-dark-mode-for-the-website-use-imp/261213-8je-SUMMARY.md"
  - ".planning/STATE.md"
  - ".planning/ROADMAP.md"
  - ".planning/debug/resolved/mobile-safari-blank-render.md"
  - ".planning/docs/AURORA-WINDOW-REPORT-2026-12-13.md"
---

# Phase 01 Learnings: Hygiene residuals (re-scoped)

Original phase: **01-data-coherence-hygiene** (plans 01-01, 01-02, complete 2026-12-12), re-scoped to
residuals by the alignment merge. Extraction scope: the two plans + summaries, quick batches
`261213-60f` (Pages CMS full editing) and `261213-8je` (dark mode), the resolved
`mobile-safari-blank-render` debug session, the 2026-12-13 window report, and STATE.md / ROADMAP.md
as re-baselined at HEAD `37ffb1b`.

## Decisions

### Derive issue numbers from the lead post; format the client dateline like SSR
The number comes from `posts.find(f => f.lead).numero` in all three sites (SSR dateline, picks
header, client overwrite). The client script reads it from a `data-numero` attribute on `#hoje`, and
its month format moved from `long` to `short`.

**Rationale:** no literal `nº 007` may survive in a template; the layout is shared so the home-page
concept is injected by `index.astro`, not imported into the layout; `short` matches the SSR render and
the owner preview mock ("11 de dez. de 2026") and deletes the catalogued post-hydration format swap.
**Source:** 01-CONTEXT.md, 01-01-PLAN.md, 01-01-SUMMARY.md

---

### Move the editorial arrays into the swap-point module; move the manifesto verbatim
`mortos`, `picks` and the five manifesto paragraphs moved from `index.astro` frontmatter into
`src/data/site.js` as named exports, with the portrait image imports carried along.

**Rationale:** one seam for all editorial content (CONVENTIONS). Deriving the manifesto from
`docs/ensaio.md` at build time was rejected — that file is one continuous paragraph and re-splitting
it risks a visual change, which the phase forbids.
**Source:** 01-CONTEXT.md, 01-01-PLAN.md

---

### Do the consolidation even with a CMS migration pending
HYG-03 ran although the CMS (D-09, "partially redundant") would re-migrate the same content.

**Rationale:** cheap, completes the ROADMAP-defined phase, and keeps the single-seam contract true
until content moves into collections. (Phase 4 was later dropped outright.)
**Source:** 01-CONTEXT.md

---

### Gate "honest state" notices on flags instead of deleting them
`[amostra]` notices render on `!site.emailReal` / `!substackReal`, wiring the then-dead `emailReal`.

**Rationale:** the demo→real cutover becomes a one-flag flip for the next phase, with no visible
change today.
**Source:** 01-CONTEXT.md, 01-01-PLAN.md, 01-01-SUMMARY.md

---

### Remove the X social stamp rather than fix its href
The second social cell (X logo, `aria-label="Aurora no X"`) was deleted; the Substack cell remains.

**Rationale:** the cell pointed at the Substack URL and no real X profile exists for an anonymous
collective, so "label and href agree" has no valid target; the ROADMAP pre-approved removal.
**Source:** 01-CONTEXT.md, 01-02-PLAN.md, 01-02-SUMMARY.md

---

### Derive the picks-header date in `DD.MM.` with the trailing dot
The `dd.mm` string is built from `destaque.data` through a small month-abbreviation map, falling back
to the raw string on a parse miss.

**Rationale:** matches the `meta`-field convention ("turno 03:00 · 04.12.") and keeps the rendered
string byte-identical — zero visual change.
**Source:** 01-01-SUMMARY.md

---

### Delete dead code and dead assets outright, do not define them
Removed: the unreachable lead-card branch, the `rise` class (0 definitions, 12 usages, 4 pages), 3
unused images, the orphaned root `assets/fonts/`, the 4 undeclared woff2 faces, the stray
`src/assets/img/node_modules/` vite-sync cache.

**Rationale:** entrances were deliberately removed by owner directive ("page is static"), so `rise`
has no future; undeclared faces are loaded by nothing.
**Source:** 01-CONTEXT.md, 01-02-PLAN.md, 01-02-SUMMARY.md

---

### Converge the package name on the live repo identity, and record the deviation
`package.json` name → `aurora`, deviating from the literal `aurora-violeta` in ROADMAP/REQUIREMENTS.

**Rationale:** the requirement text predates the owner's retarget commit `166c7f0`; CONCERNS listed
three conflicting identities. Stale identity strings in owner/GSD docs were left for sign-off, not
silently rewritten.
**Source:** 01-CONTEXT.md, 01-02-PLAN.md

---

### Seed the CMS JSON files by extracting the live literals programmatically
`site.json`, `sobre.json`, `muertos.json`, `contato.json` were generated by regex extraction over the
live `.astro`/`.js` literals; `site.js` kept the same export shape (`{...siteConfig, substackReal}`).

**Rationale:** byte fidelity of typographic quotes, accents, en-dashes and the middle dot in
`protocolo`; an unchanged export shape means every existing consumer
(`Gazeta.astro`, `index.astro`, `publicacoes/[slug].astro`) keeps working without a page edit.
**Source:** 261213-60f-SUMMARY.md, 261213-60f-PLAN.md

---

### Muertos images live under `public/uploads/muertos/` and resolve through `capa()`
Images were copied (not moved) into the media folder, paths stored as `/uploads/muertos/...`, resolved
by the existing base-prefixing helper for both the face markup and the rotator `data-items`.

**Rationale:** that is the mechanism CMS-managed paths already use, so admin edits and the rotator
contract stay compatible.
**Source:** 261213-60f-PLAN.md, 261213-60f-SUMMARY.md

---

### Articles stay out of the CMS
`src/data/substack.json` is deliberately absent from `.pages.yml`; the CI RSS pull
(`scripts/substack.mjs`, cron `17 */6 * * *`) owns it, and the `amostras` fallback keeps working when
the feed is empty.

**Rationale:** a CMS entry there would be overwritten/conflicted by the pipeline, and reader ids derive
from the feed.
**Source:** 261213-60f-PLAN.md, 261213-60f-SUMMARY.md

---

### Dark mode = OS-driven default plus a footer manual toggle
`prefers-color-scheme` drives the default; a button in the Anos2000 footer cycles themes, persists in
`localStorage.aurora_tema`, forces the theme over the OS with `data-theme`, and is bootstrapped by an
`is:inline` head script before first paint.

**Rationale:** the nav is owner-pinned (flat bar, one quiet "assine"), so no toggle may live there; the
footer strip is the owner-owned surface. The head bootstrap prevents the theme flash.
**Source:** 261213-8je-PLAN.md, 261213-8je-SUMMARY.md, STATE.md

---

### The dark block re-declares only the inverting tokens; fills and amber inherit
Ground `#120033`, panels `#0b0021`, ink/hairlines/focus `#edebe7`; `--band`/`--band-deep`/`--sol`/
`--coral`/`--folha`/`--paper` untouched.

**Rationale:** the violet blocks do double duty as "ink blocks" and as the dark backings that
`mix-blend-mode: screen` dithered media needs; inverting them would wash the images out. Ground
#120033 is darker than every fill, so the blocks read as lighter than the ground.
**Source:** 261213-8je-PLAN.md, 261213-8je-SUMMARY.md

---

### Introduce `--on-sol` for text/borders on amber fills (constant across themes)
Nine amber rules moved from `var(--ink)` to `var(--on-sol)` (#200069).

**Rationale:** identical to `--ink` under light tokens (zero light drift), and cream-on-amber measures
≈1.9:1 at night — illegible without the split.
**Source:** 261213-8je-PLAN.md, 261213-8je-SUMMARY.md

---

### The night palette inverts the shipped cream model; the surface-brief violet palette was not adopted
`#211354/#643AFC/#4427AB` were considered and rejected; only its ink `#edebe7` and the darkness idea
were borrowed.

**Rationale:** the brief palette introduces a second violet and breaks the single-ink discipline; that
world is a redesign conversation, not a token block.
**Source:** 261213-8je-PLAN.md, 261213-8je-SUMMARY.md

---

### The owner's newer src versions win in the alignment merge
`site.js`, `Gazeta.astro`, `index/contato/publicacoes.astro` stayed at the remote's newer versions;
the local Phase 1 hygiene edits in those files were superseded and NOT re-applied. Only non-conflicting
local work (dead-asset removal, `.gitignore`, planning re-baseline) carried.

**Rationale:** "new version wins" — the owner's wave is the live design surface; Phase 1 was re-scoped
to residuals instead of forcing a re-apply.
**Source:** commit `3013458` message, ROADMAP.md (Re-baseline #2), STATE.md (Decisions)

---

### Phase 4 (Sveltia editorial CMS) dropped; Pages CMS extended instead
The phase directory was deleted; Pages CMS covers site config, sobre+manifesto, muertos, autores,
contato via `type: file` collections; articles remain Substack + CI RSS; `radio.json` editing deferred
pending a form-UX decision.

**Rationale:** owner decision 2026-12-13 — no editorial-CMS build is planned; Sveltia/Keystatic/Decap
are out of scope.
**Source:** ROADMAP.md (Dropped 2026-12-13), STATE.md (Decisions, Deferred Items)

---

### Base path `/Aurora/` is gone; both hosts serve the domain root
`ASTRO_BASE=/Aurora/` was deleted in `2ff2087`; `astro.config.mjs` sets only `site:
https://www.ligaurora.com.br`; the Pages artifact ships `public/CNAME`.

**Rationale:** with the CNAME binding, GitHub Pages serves the custom domain at `/` exactly like
Vercel, so every built link is root-absolute and resolves identically on both hosts. Any surviving
`/Aurora/` claim in older artifacts is obsolete.
**Source:** STATE.md (Decisions), ROADMAP.md (Re-sync #3), docs/DEPLOYMENT.md

---

### The design surface is owner-driven; GSD does data, wiring and verification
Re-intel order after an out-of-band window is map → graph → docs → health → learnings → progress,
unattended, one writer per turn.

**Rationale:** the retro-2000 footer, radio, cursor, emblems and canvases all arrived out-of-GSD; GSD
must not invent visual direction without owner go-ahead, and derived artifacts must be rebuilt from
measurements after such a window.
**Source:** ROADMAP.md (Reality check), STATE.md (Decisions),
.planning/docs/AURORA-WINDOW-REPORT-2026-12-13.md (§5)

---

## Lessons

### Never let Astro's native `startViewTransition` run on WebKit — guard it in the head
Shadow `document.startViewTransition = undefined` in an `is:inline` script placed **before** the router
module, and use `<ClientRouter fallback="swap" />`.

**Context:** Astro 7.5.0 computes `supportsViewTransitions = inBrowser &&
!!document.startViewTransition` with no vendor sniff, and Safari 18's implementation swaps the DOM
without compositing stylesheets/canvas (withastro/astro#15727; #16058 covers the blank
swipe-back snapshot) — the site rendered partial pages and fully blank articles on iPhone. The swap
fallback keeps `transition:persist` and `astro:before-swap`/`astro:after-swap` firing, so the radio and
chrome survive.
**Source:** .planning/debug/resolved/mobile-safari-blank-render.md, STATE.md, docs/ARCHITECTURE.md

---

### Treat "Chrome on iOS is WebKit" as the diagnostic discriminator
When Android Chrome is fine and iPhone Safari **and** iPhone Chrome are broken, the defect is
WebKit-wide, not a Safari-vs-Chrome feature gap.

**Context:** this discriminator eliminated the "plain CSS feature support" hypothesis in the mobile
session and pointed the fix at the view-transition path.
**Source:** .planning/debug/resolved/mobile-safari-blank-render.md (Key discriminator, Eliminated)

---

### Do not run a whole-surface SVG filter on touch devices — and check inline `style="filter: …"`
Gate the `#print-fx` turbulence/displacement filter on `.layer-wrap` under
`(pointer: coarse), (max-width: 680px)`, and delete inline filter styles so the media query can win.

**Context:** a 2-pass feTurbulence + feDisplacementMap over `<main>` forces WebKit to software-rasterize
the entire article surface, re-rasterized on every theme flip (the slow dark↔light toggle). The footer
carried an inline filter that would have defeated any media-query escape. Desktop texture and the
`prefers-reduced-motion` escape stay intact.
**Source:** .planning/debug/resolved/mobile-safari-blank-render.md (H2, Specialist Review, Resolution)

---

### Cap every referenced raster at 400 KB and give every `<img>` lazy/decoding/width/height
Re-run `scripts/optimize-images.mjs` and `scripts/md-img-lazy.mjs` after adding images, then commit.

**Context:** unresized 0.5–3.6 MB heroes multiplied the swap+paint cost on mobile (publicacoes took
~4 s; index shipped 5 096 KB of images → 927 KB after the cap). **Neither script runs in CI** —
nothing enforces the cap automatically.
**Source:** .planning/debug/resolved/mobile-safari-blank-render.md (H3, S2), docs/DEPLOYMENT.md,
docs/CONFIGURATION.md

---

### Never declare a Pages CMS field type that is not in its schema — `markdown` does not exist
Use `rich-text` for the ensaios body. Valid types: `string, text, rich-text, code, number, boolean,
date, select, reference, image, file, object, block, uuid`.

**Context:** Pages CMS validates the **whole** `.pages.yml` with a strict schema. One invalid type
leaves the admin showing "The repository configuration is invalid" — **no** collection opens, not just
the offending one. The ensaios `body: markdown` declaration in `ed9e36e` collapsed the entire config
until `e7b2ce0`.
**Source:** commit `e7b2ce0` message, STATE.md (Decisions), 261213-60f-PLAN.md (schema verified
against pagescms.org/docs)

---

### Validate `.pages.yml` with the official Pages CMS zod schema before shipping a CMS edit
Run `ConfigurationSchema.safeParse` on the config and require zero issues; the failure mode is global
and invisible in the rendered site.

**Context:** that check pinpointed exactly one issue (`content.8.fields.6.type`) in the broken config
and accepted the pre-`ed9e36e` config, which is how the rich-text rule was proven rather than guessed.
**Source:** commit `e7b2ce0` message

---

### Assume Pages CMS rewrites the whole file on save — seed exactly the fielded keys
Each seed JSON must contain exactly the keys its collection fields define (no extras, none missing) and
field names must match the JSON keys 1:1 (letters/numbers only).

**Context:** anything not modeled in `.pages.yml` is dropped from the file on the owner's first save, so
extra keys are silently destroyed and missing keys break consumers.
**Source:** 261213-60f-PLAN.md (Risk note, Task 2)

---

### Seed migrated data by extracting the live literals programmatically, never by retyping
Generate seeds with a script over the current sources; assert each substitution is unique, verify
untouched blocks byte-identical (tail-diff), and copy images with a sha256 match.

**Context:** typographic quotes, accents, en-dashes and the middle dot in the protocol string must
survive byte-for-byte; the quick task reported `TAIL_IDENTICAL` and a clean dist spot-check as a
result.
**Source:** 261213-60f-SUMMARY.md (decisions block)

---

### Split an overloaded token when one token is both text color and a device fill
Repoint `--ink` → `--band` (radio instrument `.amp-barra`/`.amp-visor`, `.odometro b`, cursor label)
and `--paper` → `--canvas` (`.leitor-nav` cells).

**Context:** those elements are dark "screens" in both themes; a value-identical swap under light tokens
leaves the light rendering untouched while the dark block flips only true text.
**Source:** 261213-8je-PLAN.md, 261213-8je-SUMMARY.md

---

### External SVGs are unreachable by page CSS
`public/favicon.svg` and `public/botao-aurora.svg` keep their daytime hexes; a night tab bar needs
variant files wired with `<link media>`.

**Context:** declared as deferred, not silently dropped — CSS token inversion cannot reach them.
**Source:** 261213-8je-PLAN.md, 261213-8je-SUMMARY.md, STATE.md (Deferred Items)

---

### When merging with an owner wave, keep the owner's versions and re-scope the phase
Do not re-apply your superseded edits; list what survived as residuals.

**Context:** the alignment merge kept remote-newer `site.js`/`Gazeta.astro`/pages, so the phase's
execution record no longer describes the code; Phase 1 reopened as "Hygiene residuals (re-scoped)"
(`emailReal`, `protocolo`, placeholder email, `tag`/`kws`/`dest` on the amostras fallback, hardcoded
Substack URLs, `contato.astro` → `site.email`).
**Source:** commit `3013458` message, ROADMAP.md (Re-baseline #2, Phase 1), STATE.md

---

### Re-baseline from measurements, and log same-day follow-up commits the day they land
Count, grep and build at HEAD; never inherit numbers from the previous STATE.md. Record undocumented
follow-ups (`e7b2ce0`, `cb6b174`, `b417922`) in STATE.md as soon as they are known.

**Context:** 111 of 128 commits in the 2026-12-12→13 window had no planning artifact; the inherited
STATE.md claimed 6 pages (build emits 12 HTML + `rss.xml`) and a graphify graph that never existed in
this repo; 19 of 453 file references in docs pointed at paths that no longer exist.
**Source:** .planning/docs/AURORA-WINDOW-REPORT-2026-12-13.md (§0, §1, §3), STATE.md
("All counts below were measured on disk")

---

### Name the verification net you actually have, and say what it does not cover
Gates are: `npm run build` green (12 HTML + `rss.xml`), the Zod content schema
(`src/content.config.ts`), `.pages.yml` schema validation, grep gates, and measured probes/screenshots.

**Context:** there is no test framework and no linter; ~730 lines of client JS in `Gazeta.astro` plus
the five interactive components (radio, theme, session timer, cursor, reader tools) are covered by
humans on real devices and byte-level dist comparisons, not by tests. The mobile Safari blank render is
the reference case for that gap.
**Source:** docs/TESTING.md, docs/GETTING-STARTED.md, STATE.md (Blockers/Concerns),
.planning/codebase/TESTING.md

---

## Patterns

### Single swap point (`src/data/site.js` = "UM PONTO DE TROCA")
All editorial content is imported from `site.js` (and the JSON stores it sources); pages never fork
content. Switching backends changes zero page code.

**When to use:** any content change, any demo→real cutover, any CMS seeding — add a key to the data
layer and let pages read it.
**Source:** 01-CONTEXT.md, 01-01-SUMMARY.md, docs/ARCHITECTURE.md, 261213-60f-PLAN.md

---

### Grep-gated plans: assert on source **and** on `dist/`
Every task carries `<verify>` grep/count assertions (literal `nº 007` → 0 matches;
`grep uploads/muertos/pessoa.jpg dist/index.html`; `Aurora no X` → 0; YAML collection order).

**When to use:** every plan in this repo — there is no test suite, so the plan's automated gates plus
the build are the regression net.
**Source:** 01-01-PLAN.md, 01-02-PLAN.md, 261213-60f-PLAN.md

---

### Zero-visual-change proof: dist baseline + mechanical diff
Capture the `dist` baseline **before** touching anything, then prove identity with `diff -r`, assert
each substitution is unique, and confirm untouched blocks byte-identical (tail-diff).

**When to use:** any refactor under a design lock — "verificação de identidade visual é um diff -r
mecânico, não olho no olho."
**Source:** 261213-60f-SUMMARY.md (decisions block), 01-02-SUMMARY.md (visual gate)

---

### Computed-color probe matrix for theme work
`getComputedStyle` probes per surface under emulated light and dark (body, bands, social cells, radio
instruments, odometer, crest, nav `aria-current`, reader-nav cells, cursor label) + screenshots at
desktop and 360 px, with contrast ratios recorded.

**When to use:** any palette/token change — it is what proves the light mode is invariant and that no
text goes invisible.
**Source:** 261213-8je-SUMMARY.md, 261213-8je-PLAN.md (verification net)

---

### Attribute-selector tokenization of inline SVG
Theme a brand emblem with `svg circle[stroke="#200069"] { stroke: var(--ink) }`-style rules: the
inline markup and its hex attributes stay untouched as fallback, CSS wins, light resolves identically,
dark inverts.

**When to use:** inline SVG that must follow a theme without editing markup.
**Source:** 261213-8je-PLAN.md, 261213-8je-SUMMARY.md

---

### No-flash theme bootstrap with paired dark blocks
An `is:inline` head script reads `localStorage.aurora_tema` and sets `data-theme` before first paint;
CSS keeps two blocks in sync — `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }`
(auto) and `:root[data-theme="dark"]` (forced), with a comment tying them together.

**When to use:** any OS-preference default with a manual override.
**Source:** 261213-8je-SUMMARY.md (follow-up section)

---

### Honest-state flags for demo→real transitions
Gate provisional `[amostra]` copy on `substackReal` / `emailReal`, derived from whether the real feed
file is filled.

**When to use:** any surface that shows placeholder content until a real backend lands — flip one flag,
touch no page.
**Source:** 01-CONTEXT.md, 01-01-SUMMARY.md, 261213-60f-PLAN.md

---

### AND-gate hypothesis board in debug sessions
List candidate causes, declare `and_gate: yes/no`, write a falsification test ("a partial fix leaving
any single cause intact should NOT clear the owner's repro"), fix each cause at its mechanism, and end
with a `prevention:` line naming the guard that was missing.

**When to use:** multi-cause performance/render defects — this is what stopped symptom masking in the
mobile session.
**Source:** .planning/debug/resolved/mobile-safari-blank-render.md
(reasoning_checkpoint, Resolution, prevention)

---

### Keep operator credentials out of the tree entirely
Wrangler/R2 credentials exist only as operator environment variables (no `wrangler.toml` is
committed); the Abacus reset uses the GitHub Actions repository secret `ABACUS_ADMIN_KEY`, and only the
key's **length** is echoed in logs. Substack needs no credential (public RSS).

**When to use:** any integration added to this repo — repo-side config stays empty; nothing secret is
tracked, so nothing secret can leak from a commit.
**Source:** .planning/codebase/INTEGRATIONS.md

---

## Surprises

### Pages CMS validation is whole-config, and `markdown` is not a field type
`ed9e36e` registered the ensaios `body` as `type: markdown`; the admin stopped opening every
collection. `e7b2ce0` moved it to `rich-text`.

**Impact:** one field-type string takes the entire editing UI down; the rule is now recorded in
STATE.md ("`body` type `rich-text` — `markdown` does not exist"). Also flagged: anyone who pulled
`ed9e36e` needs `npm install` for the `@astrojs/rss` added to the manifest, or the build breaks on
`failed to resolve import`.
**Source:** commit `e7b2ce0` message, STATE.md, .planning/docs/AURORA-WINDOW-REPORT-2026-12-13.md

---

### Astro 7.5.0's ClientRouter has no WebKit guard at all
`supportsViewTransitions` is a bare feature test; dist pages shipped
`astro-view-transitions-enabled` + `fallback content="animate"` on every route, so the native path was
being taken on iOS.

**Impact:** a site-level head guard is now mandatory infrastructure for this stack; the owner's
repro (iPhone 16 Safari and Chrome) reproduced on a stack that "supports" the API.
**Source:** .planning/debug/resolved/mobile-safari-blank-render.md (Evidence, S1)

---

### `markdown.remarkPlugins` is rejected by Astro 7
The Sätteri default processor rejects it (build error demanding legacy
`@astrojs/markdown-remark`), so markdown body images cannot get lazy attributes through a remark
plugin.

**Impact:** the fix is `scripts/md-img-lazy.mjs`, which rewrites whole-line image shorthand into raw
`<img loading="lazy" decoding="async" width height>` HTML — no new dependency, and it must be re-run
after adding article images.
**Source:** .planning/debug/resolved/mobile-safari-blank-render.md (Specialist Review),
docs/DEVELOPMENT.md

---

### The theme toggle shipped as three states and lost `auto` the same day
`261213-8je` shipped auto→claro→escuro→auto persisted in `aurora_tema`; `cb6b174` dropped `auto` —
the button now reflects the current theme, cycles claro/escuro, and the first visit follows the OS.

**Impact:** quick-batch summaries are not the final state; STATE.md carries the shipped behavior.
Follow-up `b417922` also stacked the footer (rádio/y2k/foot) into the page column so borders align at
736 px desktop and with the 12 px phone inset — neither follow-up is in the batch's own artifacts.
**Source:** commit `cb6b174`, commit `b417922`, 261213-8je-SUMMARY.md, STATE.md (Quick Tasks table)

---

### The base path `/Aurora/` was deleted — Pages serves the domain root via `public/CNAME`
`2ff2087` removed `ASTRO_BASE=/Aurora/`; `astro.config.mjs` sets no `base`; the Pages artifact ships
the CNAME, so Pages binds `www.ligaurora.com.br` at `/` like Vercel.

**Impact:** every `/Aurora/` URL claim in older plans, docs and mirror references is obsolete;
`import.meta.env.BASE_URL` is `/`, so root-absolute links are correct on both hosts.
**Source:** STATE.md (Decisions), ROADMAP.md (Re-sync #3), docs/DEPLOYMENT.md, docs/ARCHITECTURE.md

---

### The lone Substack stamp became a layout change the plan had ruled out
`01-02-PLAN.md` said to leave `.stamp-row.social` CSS untouched; the execution made the single cell
span the full row so it reads intentional, recorded as the completion of the approved X removal and
carried into the CSS file.

**Impact:** the only visual delta of a "zero visual change" phase is bigger than the plan allowed;
the visual gate item is marked `human_judgment: true` for exactly this class of delta — capture
screenshots for owner sign-off instead of deciding it locally.
**Source:** 01-02-PLAN.md (T2), 01-02-SUMMARY.md (key-decisions, D4)

---

### The package name identity churned three times across one phase
CONTEXT chose `aurora`; the 01-02 summary recorded `aurora-violeta`; the carry commit renamed
`aurora-nocturno` → `aurora`.

**Impact:** identity strings in planning docs age faster than the repo — verify `package.json`, the
remote and the wordmark at every re-baseline before repeating a name.
**Source:** 01-CONTEXT.md, 01-02-SUMMARY.md, commit `3013458` message, ROADMAP.md

---

### `sharp` is used directly by project scripts as an undeclared transitive dependency
`scripts/optimize-images.mjs` and `scripts/md-img-lazy.mjs` import `sharp` (0.35.x), which resolves
through Astro's optional dependencies and is absent from `package.json`.

**Impact:** "Cannot find module 'sharp'" after a clean install; declare it before adding new
image-pipeline code, because both payload scripts break if Astro stops shipping it.
**Source:** docs/CONFIGURATION.md, docs/DEVELOPMENT.md, docs/GETTING-STARTED.md

---

### The radio scales past what the planning records assumed, and rides in every page
144 tracks: 23 local MP3s (85 MB committed in `public/audio/`) + 121 R2 public URLs; the whole
playlist is serialized into `data-list` on the shell, so ~29 KB of playlist JSON ships inside every
page's HTML.

**Impact:** `radio.json` is deliberately not CMS-editable yet (form UX + R2 upload workflow pending
owner decision), the 144-entry list is excluded from `.pages.yml`, and moving MP3s fully to R2 is the
open payload fix. Secrets stay external: the R2 bucket is maintained out-of-band with operator env
vars, the Abacus reset via the `ABACUS_ADMIN_KEY` repository secret.
**Source:** STATE.md (Measured Baseline), .planning/codebase/CONCERNS.md,
.planning/codebase/ARCHITECTURE.md, .planning/codebase/INTEGRATIONS.md, 261213-60f-PLAN.md
