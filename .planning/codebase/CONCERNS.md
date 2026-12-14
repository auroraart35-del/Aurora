---
last_mapped_commit: 3af28a7349d33f2f08688bc94f7d07385615dabc
last_mapped_at: 2026-12-14
---
<!-- refreshed: 2026-12-13 -->
# Codebase Concerns

**Analysis Date:** 2026-12-13

Full-repo concerns audit at HEAD `3af28a7` (main code == `d432a9a` + planning/graph commits). Every item below was verified against the current tree; the 2e6d3d6-era map (77 commits stale) is wholesale replaced — items fixed since are listed under "Recently Resolved" only.

## Tech Debt

**No test framework, no linter, no typecheck gate:**
- Issue: Verification is `npm run build` plus live crawls only. `package.json` scripts are dev/build/preview/astro only (`package.json:6-11`); zero lint/format/test configs exist (no `eslint.config.*`, `.prettierrc*`, `vitest.config.*`, `playwright.config.*`); zero `*.test.*`/`*.spec.*` files; no `astro check` in scripts or CI. The CI build job runs `npm ci` → Substack fetch → `npm run build` with no test/lint step (`.github/workflows/deploy.yml:28,29,38`).
- Files: `package.json`, `.github/workflows/deploy.yml`, `tsconfig.json` (strict, never enforced)
- Impact: No automated regression net for the reader (`src/components/LeitorTools.astro`), radio, theme toggle, counter, or the mobile-render guard — the site's highest-traffic surfaces ship on manual crawl discipline alone.
- Fix approach: `astro check` in CI (cheapest gate, needs `@astrojs/check`); `node --test` fixtures for the data mappers (`src/data/site.js`, `scripts/substack.mjs`); Playwright smoke crawl of the 12 pages. Severity: High, status: Open.

**Undeclared `sharp` dependency (clean-install breakage risk):**
- Issue: `scripts/md-img-lazy.mjs:7` and `scripts/optimize-images.mjs:4` both `import sharp from 'sharp'`, and both are re-runnable maintenance scripts, but `sharp` is not in `package.json` dependencies (`package.json:12-16`). Installed version 0.35.6 exists only as a transitive entry in `package-lock.json` (Astro's image toolchain).
- Files: `scripts/md-img-lazy.mjs`, `scripts/optimize-images.mjs`, `package.json`
- Impact: If Astro's transitive tree stops shipping sharp, the 400 KB image-cap pipeline breaks silently on a clean clone — the exact debt the mobile-payload fix just created.
- Fix approach: `npm i -D sharp`, pinned to the tested 0.35.x. Severity: Medium, status: Open.

**Dormant AMOSTRA demo corpus + dead taxonomy fields:**
- Issue: `src/data/site.js:28-131` carries ~7 hand-written demo posts (`amostras`) with fabricated dates/numbers; the export at `src/data/site.js:194` (`posts = temSubstack ? reais : amostras`) is permanently on the `reais` branch because `src/data/substack.json` is non-empty (2 posts) — the demo branch is dead code kept alive only by the Substack-fetch failure path. The amostras entries also carry `tag`, `kws`, `dest` fields; repo-wide grep confirms no page, layout, or component reads any of the three (tag system removed site-wide).
- Files: `src/data/site.js`
- Impact: ~100 lines of misleading demo data in the file documented as the single swap point; a Substack outage would silently publish fake demo texts to production.
- Fix approach: Delete `amostras` + the ternary (ship `reais`, keep the fetch guard); strip `tag`/`kws`/`dest` from the shape. Severity: Medium, status: Open.

**Planning-metadata drift (docs say 6 pages, build emits 12):**
- Issue: `dist` contains 12 HTML files + `rss.xml` at HEAD (6 static pages + 4 `/ensaios/` posts + 2 `/publicacoes/` posts), verified with `find dist -name '*.html'`; `.planning/STATE.md:6` still stamps "Build green (6 pages)".
- Files: `.planning/STATE.md`, `dist/`
- Impact: Page-count claims in planning docs understate the build surface; crawls written against "6 pages" skip the generated article routes.
- Fix approach: State 12 rendered pages (6 static + 6 generated); derive the number from `dist` at map time. Severity: Low (documentation), status: Open.

**Superseded git refs pending owner deletion:**
- Issue: `backup/pre-align-20261212` (14 commits ahead of main), `backup/pre-align-20261213` (2 ahead), `fix/pages-cms-ensaios-body-type` (1 ahead, patch-id identical to merged `e7b2ce0`, upstream gone), plus `stash@{0}` "pre-align worktree 20261213" — verified via `git branch -a` / `git stash list` / `git rev-list --count`.
- Files: repo refs (no working-tree impact)
- Impact: Ref cruft invites resuming from pre-align state; a later checkout can resurrect superseded code.
- Fix approach: Owner confirms alignment is final → delete 3 branches + stash. Severity: Low (housekeeping), status: Open.

## Known Bugs

**No open bugs found.** Zero `TODO`/`FIXME`/`HACK`/`XXX` markers in `src/` and `scripts/`; the data-pair spot-checks (Test Coverage Gaps) found no contradictions today. The entity-leak, dateline-number and post-renumbering bugs from the previous map are fixed (see Recently Resolved). One cosmetic quirk remains:

**Footer theme button ships the label "auto":**
- Symptoms: `src/components/Anos2000.astro:9` renders `<button id="tema-toggle">auto</button>`; the `auto` tri-state was dropped in `cb6b174` and JS rewrites the label to `claro`/`escuro` on init (`src/layouts/Gazeta.astro:264-285`) — pre-JS/no-JS visitors see a state that no longer exists.
- Files: `src/components/Anos2000.astro`, `src/layouts/Gazeta.astro`
- Trigger: JS disabled, or view-source.
- Workaround: cosmetic; fix by shipping initial text `claro`. Severity: Low, status: Open.

## Security Considerations

**Abacus counter admin key (`secrets.ABACUS_ADMIN_KEY`):**
- Risk: `.github/workflows/zerar-contador.yml:23` injects the key as a Bearer header for the reset endpoint; `:26` echoes only the key **length** to the log (no value — keep it that way). The reset is destructive ("o contador volta a 000000 ... não dá para desfazer") and triggerable from the Pages CMS editor UI (`.pages.yml:5-11` action with confirm dialog) and from any `gh workflow run` with repo write access.
- Files: `.github/workflows/zerar-contador.yml`, `.pages.yml`
- Current mitigation: key lives only in GitHub Actions secrets (never in repo/env files — verified: no `.env*` exists, `.gitignore:17-18` covers them); workflow `permissions: contents: read`; Pages CMS confirm dialog; post-reset verification step requires `value == 0`.
- Recommendations: never expand logging around `ABACUS_TOKEN`; scope Pages CMS editor logins to people entitled to zero the counter. Severity: Medium (controlled), status: Open by design.

**Public, unauthenticated visit counter:**
- Risk: the odometer counts via public Abacus endpoints `hit`/`get` for `ligaurora.com.br/visitantes2` (`src/components/Anos2000.astro:29`) — anonymous curl inflates it; no server-side verification exists.
- Files: `src/components/Anos2000.astro`
- Current mitigation: domain check + once-per-session `sessionStorage` flag `aurora_visita` (`:28,32`) and `?dev=1` opt-out `aurora_dev` (`:23-27`) — keeps honest traffic, not a defense; fetch failure is caught, odometer keeps `------`.
- Recommendations: treat the number as decorative (it is); no action. Severity: Low, status: accepted.

**Third-party relay + stored HTML in the publish path:**
- Risk: (a) the Substack fetch falls back through `api.allorigins.win` when Substack 403s GitHub IPs (`scripts/substack.mjs:7-8`) — article bodies transit a third-party proxy at deploy time; (b) `src/pages/publicacoes/[slug].astro` renders `p.html` with `set:html` from `src/data/substack.json`, a file anyone with repo write can hand-edit, bypassing the ingest sanitizer; no CSP meta tag in the layout (GitHub Pages can't set headers).
- Files: `scripts/substack.mjs`, `src/data/substack.json`, `src/pages/publicacoes/[slug].astro`
- Current mitigation: ingest sanitization with tag/attr allowlist + subscribe/share anchor stripping (`scripts/substack.mjs:30-34`).
- Recommendations: re-sanitize at render time (defense in depth) and add a restrictive CSP meta tag. Severity: Medium, status: Open.

**Secrets posture (clean):** no `.env*` files exist; `.gitignore:17-18` ignores `.env`/`.env.production`; no `wrangler.toml`/R2 credentials tracked (radio streams are public-read R2 URLs — no secrets needed); Substack and `ABACUS_ADMIN_KEY` live only in GitHub Actions secrets. Keep values out of any file, including this map.

## Performance Bottlenecks

**95 MB of tracked media in git (clone + Pages artifact cost):**
- Problem: `public/` = 95 MB tracked — `public/audio` 85 MB (23 MP3s), `public/uploads` 9.6 MB. Astro copies `public/` into `dist/` verbatim: `dist` = 97 MB (audio 85 MB, uploads 9.6 MB, `_astro` JS+CSS 956 KB), and every `actions/upload-pages-artifact` ships the full media tree.
- Files: `public/audio/`, `public/uploads/`, `dist/`
- Cause: media committed to the repo; no CDN-only audio.
- Improvement path: move MP3s fully into R2 (121/144 already live there, `src/data/radio.json`) so the artifact shrinks to ~10 MB. Severity: Medium, status: Open.

**Full 144-track playlist embedded in every page:**
- Problem: `src/layouts/Gazeta.astro:22` imports `src/data/radio.json` and serializes all 144 tracks into `data-list` on the shell section (`src/layouts/Gazeta.astro:126`) — the ~29 KB playlist JSON ships inside every page's HTML (verified in `dist/index.html`), not only where the radio plays.
- Files: `src/layouts/Gazeta.astro`, `src/data/radio.json`
- Cause: layout-level import for a single widget.
- Improvement path: per-channel lists, or lazy-load on first radio interaction. Severity: Low, status: Open.

**SVG print/dither filters on low-end mobile:**
- Problem: `filter: url(#print-fx)` chains feTurbulence + feDisplacementMap over main content and footer (`src/styles/gazeta.css:87`), dither chains on plate/rotator/lead images (`src/styles/gazeta.css:226,338`); per-paint evaluation is expensive on mobile GPUs.
- Files: `src/styles/gazeta.css`, `src/layouts/Gazeta.astro`
- Current mitigation: touch devices get `filter: none` on `.layer-wrap` (`src/styles/gazeta.css:95`, `@media (pointer: coarse), (max-width: 680px)`) — the mobile blank-render/payload fix; the dither chain remains active on touch.
- Improvement path: measure dither cost on a mid-tier phone; bake texture into a static background if jank shows. Severity: Low, status: Open.

## Fragile Areas

**`src/layouts/Gazeta.astro` — 913-line god layout:**
- Files: `src/layouts/Gazeta.astro` (913 lines), `src/styles/gazeta.css` (767 lines), `src/components/LeitorTools.astro` (317 lines)
- Why fragile: one file carries the theme bootstrap inline script (`:41-49`), the WebKit view-transition guard (`:51-66`), the full radio player (~`:453-800`, channel/volume persistence at `:471,549,575,768`), the theme-toggle logic (`:264-285`), references rotator, retro Web Audio sound effects (`:394-396`), print-fx SVG defs — ~10 inline scripts whose execution order matters (the `is:inline` guards at `:41` and `:57` must precede `<ClientRouter fallback="swap" />` at `:66`, or the iOS blank-render bug returns). `gazeta.css` holds the entire visual identity in one sheet.
- Safe modification: change one script block at a time; preserve `is:inline` ordering; verify on real iOS Safari before merging; keep `(pointer: coarse)`/`(max-width: 680px)` fallbacks (`src/styles/gazeta.css:95,435,575`) intact.
- Test coverage: none. Severity: High, status: Open.

**Data-pair write targets (CMS writes one file, code reads the pair):**
- Files: `src/data/edicoes.json` ↔ `src/data/edicoes_lista.json`, `src/data/indicacoes.json` ↔ `src/data/indicacoes_acervo.json`
- Why fragile: Pages CMS edits `edicoes.json` (placeholder copy only) and `indicacoes.json` (`.pages.yml:13-16`), while routes read the siblings: `src/pages/edicoes/[slug].astro` generates from `edicoes_lista.json` (currently `[]` → 0 paths; consumed at `src/data/site.js:156-166`, `src/data/ensaios.js:3`), and `src/pages/acervo.astro:3-4` reads both indication files; `indicacoes_acervo.json` is written only by the weekly archiver (`.github/workflows/arquivar-indicacoes.yml` + `scripts/arquivar-indicacoes.mjs:10-11`). An editor can change the CMS-facing file with zero effect on pages, or hand-edit a sibling and desync the archiver.
- Safe modification: keep `edicoes_lista.json` schema-compatible; never hand-edit archiver-owned `indicacoes_acervo.json`.
- Test coverage: none. Severity: Medium, status: Open.

**Unversioned localStorage keys (silent user resets):**
- Files: `src/layouts/Gazeta.astro` (`aurora_tema` at `:44,268,280`; `aurora_radio_canal` at `:471,768`; `aurora_radio_vol` at `:549,575`), `src/components/Anos2000.astro` (`aurora_dev` at `:23,27`), `sessionStorage` `aurora_visita` (`:28,32`)
- Why fragile: keys carry no version/suffix and values are raw (`'claro'|'escuro'`, channel slugs, volume floats); a key rename or value-format change (e.g. channel slug `genz` → anything) silently resets every reader's theme/radio state. Reader tool state is intentionally not persisted (no storage calls in `src/components/LeitorTools.astro`).
- Safe modification: version keys on change with a one-shot migration read from the old key; centralize key names in one documented list.
- Test coverage: none. Severity: Medium, status: Open.

**Feed ingest has unguarded throw paths:**
- Files: `scripts/substack.mjs` (`new URL(i.link)` at `:29`, `new Date(i.pubDate)` at `:41`)
- Why fragile: a missing link or invalid pubDate throws mid-loop, killing the ingest step → deploy blocked despite good posts; today's feed is clean (2/2 parsed, no future dates), so the exposure is latent.
- Safe modification: per-item try/catch with skip+log; `isNaN` guard on dates.
- Test coverage: none (no fixtures). Severity: Medium, status: Open.

**Untyped single swap point:**
- Files: `src/data/site.js` (193 lines, plain JS), `tsconfig.json` (strict, never enforced — no `astro check` in `package.json:6-11` or CI)
- Why fragile: every page depends on its shape; a rename (`resumo`, `corpo`) fails at build at best, in production at worst.
- Safe modification: convert to TS with an exported `Post` type; add `astro check` to CI.
- Test coverage: none. Severity: Medium, status: Open.

## Scaling Limits

**Radio storage is externally managed:**
- Current capacity: 144 tracks in `src/data/radio.json` — 121 R2-hosted (`https://pub-…r2.dev/NNN.mp3`) + 23 local (`/audio/NNN.mp3`, all 23 verified present in `public/audio/`); channels genz 73 / millennials 71; 0 duplicate tracks; 67 entries carry empty optional `spotifyId` (benign).
- Limit: no `wrangler.toml`/`wrangler.jsonc` tracked (verified via `git ls-files`) — the R2 bucket is managed entirely outside the repo; a bucket rename/deletion breaks 121/144 streams with no in-repo pointer.
- Scaling path: commit a secrets-free `wrangler.toml` (bucket name only) + an upload/numbering runbook in `docs/`; validate `src:` URLs weekly. Severity: Medium, status: Open.

**GitHub Pages artifact / unbounded `substack.json`:**
- Current capacity: 97 MB dist artifact per deploy; `src/data/substack.json` at 2 posts, appended forever with full sanitized HTML per item (no prune in `scripts/substack.mjs:38-51`).
- Limit: Pages artifact ceilings (media, above); JSON/history/build-time growth linear with feed age at hundreds of posts.
- Scaling path: R2 for audio; age/count-based prune past ~100 posts. Severity: Low, status: Open.

## Dependencies at Risk

**`sharp` 0.35.6 (transitive, undeclared):**
- Risk: imported directly by the image-cap scripts (`scripts/optimize-images.mjs:4`, `scripts/md-img-lazy.mjs:7`) without declaration.
- Impact: clean install/upgrade breaks the 400 KB pipeline.
- Migration plan: declare `devDependencies.sharp` pinned at 0.35.x. Severity: Medium.

**`api.allorigins.win` free proxy:**
- Risk: sole fallback when Substack 403s GitHub runners (`scripts/substack.mjs:8`); no SLA; failure exits 0 with `::warning::` (`scripts/substack.mjs:23-26`) → publication silently freezes.
- Impact: Substack is the subscribe-only source of record and article bodies are by design NOT CMS-editable — a frozen feed has no editorial workaround.
- Migration plan: self-hosted relay (Cloudflare Worker) with browser UA; staleness alarm (see Missing Critical Features). Severity: Medium.

**Abacus counter (`abacus.jasoncameron.dev`):**
- Risk: free third-party service is a hard dependency of the odometer (`src/components/Anos2000.astro:29`) and of `zerar-contador.yml`; disappearance blanks the counter (gracefully — fetch failure caught at `:34`).
- Migration plan: optional self-host (Cloudflare KV/Worker). Severity: Low.

**Pages CMS (hosted admin UI):**
- Risk: the only editorial editing surface for `indicacoes.json`, `site.json`, `sobre.json`, `muertos.json`, `contato.json`, `datelines.json`, `edicoes.json`, ensaios (rich-text body, `.pages.yml:246-248`) and `public/uploads/` media (`.pages.yml:1-3` media input); it writes straight to `main` with `contents: write` — a CMS schema mistake (e.g. the invalid `markdown` type) breaks config/site with no local preview gate.
- Migration plan: validate `.pages.yml` schema changes by build before merge; never reintroduce `markdown` as a field type. Severity: Medium.

## Missing Critical Features

**No pipeline monitoring for the Substack cron:**
- Problem: the deploy workflow fetches the feed every 6 h (`.github/workflows/deploy.yml:8`, cron `17 */6 * * *`); on fetch failure the script warns and exits 0 (`scripts/substack.mjs:23-26`), so CI stays green while publication freezes at the last good commit.
- Blocks: detecting upstream outage/rate-limit before readers do; no CMS escape hatch for article bodies (source of record is Substack).
- Fix: fail/alarm after N consecutive warnings; expose the item count (today: 2) and newest `iso` as a status signal. Severity: Medium-High, status: Open.

**No regression net (tests/smoke):**
- Problem: see Tech Debt + Test Coverage Gaps — verification of reader, radio, theme, counter and the mobile guard is `npm run build` + human crawls only.
- Blocks: safe refactors of `src/layouts/Gazeta.astro` (the highest-blast-radius file).
- Fix: `astro check` + fixture tests + a Playwright crawl. Severity: High, status: Open.

## Test Coverage Gaps

**Reader, radio, theme, counter, mobile guard:**
- What's not tested: all interactive surfaces — reader tools (`src/components/LeitorTools.astro`, 317 lines), radio player + channel/volume persistence (`src/layouts/Gazeta.astro:453-800`), theme toggle + no-flash bootstrap (`:41-49,264-285`), odometer (`src/components/Anos2000.astro`), the WebKit `startViewTransition` guard (`:51-66`), rotator pause semantics (WCAG 2.2.2). Mobile surfaces: touch users get no print-fx on `.layer-wrap` (`src/styles/gazeta.css:95`) and no custom cursor (`src/components/Cursor.astro:15`, `(pointer: fine)` gate) — canvas emblem Amanhecer (`src/components/Amanhecer.astro:2,120`, 2d canvas) and the AustroBoros SVG button (`src/components/AustroBoros.astro`, JS-driven in the layout) are JS-dependent surfaces with zero coverage.
- Files: as listed.
- Risk: the iOS blank-render bug class (fixed at `fdb41dd`+`d432a9a`) is exactly what a mobile smoke crawl catches; today only humans catch it.
- Priority: High.

**Data-file coherence (spot-checked 2026-12-13 — all clean, no guard exists):**
- Verified clean at HEAD: `edicoes.json` placeholder copy matches empty `edicoes_lista.json` (`[]`); `indicacoes.json` is week "001" (`src/data/indicacoes.json:2-3`) with `indicacoes_acervo.json` `[]` (weekly archiver hasn't rolled yet — Monday cron, alignment landed Sunday 2026-12-13; consistent); all 5 `capa` uploads referenced by `indicacoes.json` exist in `public/uploads/`; all 7 `muertos.json` images exist in `public/uploads/muertos/`; all 23 local `/audio/` refs exist; no future dates in `src/data/substack.json` (2 items, newest 2026-12-09T19:25Z, oldest 2026-10-15, 0 empty bodies) nor in the 4 ensaios frontmatter dates (`src/content/ensaios/*.md:5`, 2025-11-03→2026-10-10); no stray non-Portuguese characters (only legitimate "Ernst Jünger", `src/data/muertos.json:24`); `site.json` email `orgaoaurora@gmail.com` is the email pages render (`src/pages/contato.astro:24`); 0 duplicate tracks in `radio.json`.
- Quirks (not defects): `src/content/ensaios/carta-aos-pretensiosos-desambiciosos.md:5` is dated 2025-11-03, predating the "est. 2026" footer copy (`src/data/site.json:7`); section file named `muertos.json` (Spanish) while the CMS labels it "mortos".
- Risk: none of these invariants is machine-checked — a CMS write with a future date, missing `capa`, or week-number regression ships to production unimpeded.
- Priority: High — cheapest guard is a build-time zod pass over `src/data/*.json` (Astro ships zod).

## Recently Resolved

- **Mobile Safari/WebKit blank render — FIXED (`fdb41dd` + `d432a9a`):** `startViewTransition` neutralized for Apple-WebKit by an inline script running before the router module (`src/layouts/Gazeta.astro:51-64`) + `<ClientRouter fallback="swap" />` (`:66`); print-fx filter disabled for touch (`src/styles/gazeta.css:95`, `(pointer: coarse), (max-width: 680px)`); verified 12/12 pages on production.
- **Image payload cap — FIXED:** 400 KB per-image rule + lazy/dimension-constrained article images (`scripts/optimize-images.mjs`, `scripts/md-img-lazy.mjs` with sharp); index page 5,096 KB → 927 KB; `_astro` JS+CSS 9,830 KB → 956 KB (measured in `dist/`).
- **Pages CMS `body` field type — FIXED (`e7b2ce0`):** ensaios body is `type: rich-text` (`.pages.yml:246-248`); `markdown` is NOT a valid Pages CMS type and breaks the whole config — never reintroduce it.
- **Dark-mode cycle — FIXED (`cb6b174`):** `claro ↔ escuro` toggle reflecting OS on first visit (`src/layouts/Gazeta.astro:264-285`); the tri-state `auto` was dropped (leftover label: see Known Bugs).
- **Hardcoded URLs/emails + email drift — FIXED:** pages interpolate the single source of truth — `site.substack` (`src/pages/index.astro:39,126`; `src/pages/publicacoes.astro:33`) and `site.email` (`src/pages/contato.astro:24`).
- **Dateline number / renumbering bugs — FIXED:** the home dateline no longer hardcodes "nº 007"; numbers derive from the feed via `numero: String(substack.length - i).padStart(3, '0')` in `src/data/site.js` (stable within a build; positional renumbering remains as data-design debt, see Fragile Areas).
- **Orphaned fonts — FIXED:** root `assets/fonts/` deleted; `src/styles/fonts/` ships exactly the 4 referenced woff2 files (`src/styles/gazeta.css:13,20,27,34`).

---

*Concerns audit: 2026-12-13*
