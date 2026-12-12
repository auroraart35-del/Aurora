---
last_mapped_commit: e069483584f592342395b207bb30cb3047cc7864
last_mapped_at: 2026-12-12
---
# Codebase Concerns

<!-- refreshed: 2026-12-12 -->

**Analysis Date:** 2026-12-12

## Tech Debt

**Hardcoded issue number "nº 007" (×3):**
- Issue: The lead issue number is a literal string in three places instead of deriving from the lead post's `numero` field. Changing the lead post in `src/data/site.js` leaves all three stale.
- Files: `src/pages/index.astro:33` (SSR dateline `aurora · nº 007 · {hoje}`), `src/pages/index.astro:121` (picks header `semana nº 007 · 04.12.`), `src/layouts/Gazeta.astro:199` (client dateline `hoje.textContent = \`aurora · nº 007 · ${d}\``). The source of truth is `src/data/site.js:31` (`numero: '007'` on the `lead: true` post).
- Impact: The home dateline, the picks header, and the client-overwritten dateline will disagree with the archive and reader pages the moment the lead post changes. This is the exact drift the swap-point design exists to prevent.
- Fix approach: Derive all three from `posts.find(f => f.lead).numero` (already imported in `src/pages/index.astro:3,22-23`). For the client script in `src/layouts/Gazeta.astro`, inject the lead number via a `data-` attribute or a small JSON blob rather than hardcoding it. Tracked as HYG-01.

**Contact email hardcoded, `emailReal` flag is dead:**
- Issue: `src/pages/contato.astro:18` hardcodes `mailto:contato@auroracoletivo.com.br` instead of rendering `site.email` from `src/data/site.js:17`. The `emailReal` flag (`src/data/site.js:18`) is read by **nothing** in the codebase (0 usages outside the data module), and the `[amostra] endereço provisório` notice (`src/pages/contato.astro:19`) is unconditional.
- Impact: Flipping `emailReal: true` does nothing — the page keeps the sample email and keeps showing the sample notice. Phase 2 success criterion "the contact page shows the real email and the sample-address notice is gone" cannot be met by a flag flip alone; it requires a code change. Editing `site.email` also does not update the page.
- Fix approach: Import `site` in `src/pages/contato.astro`, render `site.email` in the `mailto:` href and link text, and gate the notice with `{!site.emailReal && (...)}`. Tracked as HYG-02 / CHAN-02.

**Sample notices on home + archive are not gated by `substackReal`:**
- Issue: `substackReal` is read only in `src/pages/publicacoes/[slug].astro:79`. The archive band label `[amostra] leitura no leitor próprio` (`src/pages/publicacoes.astro:36`) and the home band `[amostra] títulos sintéticos` (`src/pages/index.astro:104`) are hardcoded strings.
- Impact: Flipping `substackReal: true` removes the reader-page notice but leaves the archive and home notices visible — the site would claim real content while still labelling it sample. Phase 2 criterion "substackReal: true removes the sample notices on reader pages and the archive" is only half-wired.
- Fix approach: Gate both band labels on `site.substackReal` (import `site` in `src/pages/publicacoes.astro` and `src/pages/index.astro`), or move the notice text into `src/data/site.js` so one flag controls every surface.

**Orphaned fields in the swap-point module:**
- Issue: Five fields in `src/data/site.js` are written but never read by any template: `nome` (`:12`), `protocolo` (`:19`), and per-post `tag` (e.g. `:32`), `kws` (e.g. `:38`), `dest` (e.g. `:40`, `:57`). The tag system was removed site-wide (commit `3546f3e`), leaving `tag`/`kws` behind; `dest` is set on two posts but no template filters on it; `protocolo` duplicates the marquee lines in `src/layouts/Gazeta.astro:6-7` and the dateline in `src/pages/index.astro:34`.
- Impact: The "single swap point" contract is misleading — an editor updating `protocolo` or removing a `tag` sees no effect. Dead fields invite future contributors to wire them up incorrectly or to assume they are live.
- Fix approach: Either delete the orphaned fields or wire them (e.g. render `site.protocolo` in the dateline instead of the literal). If a future Substack feed loader needs `tag`/`kws`, keep them but document the consumer. Tracked under HYG-03/HYG-04.

**Editorial content lives in page frontmatter, not the swap-point module:**
- Issue: The six references (`mortos`) are defined inline at `src/pages/index.astro:13-20`; the weekly `picks` at `src/pages/index.astro:24-29`; the manifesto prose at `src/pages/index.astro:74-78`. The manifesto text is a verbatim copy of the owner's essay in `docs/ensaio.md`.
- Impact: Violates the stated backend principle (`src/data/site.js:1-9`: "tudo que é amostra está aqui"). Updating a reference, a pick, or the manifesto requires editing a page template, and the manifesto can drift from `docs/ensaio.md` silently.
- Fix approach: Move `mortos`, `picks`, and the manifesto paragraphs into `src/data/site.js` (or a sibling module) and import them in `src/pages/index.astro`. Consider deriving the manifesto from `docs/ensaio.md` at build time to eliminate the duplicate. Tracked as HYG-03.

**Duplicated "edições em breve" block:**
- Issue: The identical coming-soon cell is copy-pasted in `src/pages/index.astro:96-102` and `src/pages/publicacoes.astro:17-23`.
- Impact: Any copy or styling change must be made twice; the two copies can drift.
- Fix approach: Extract a shared component (e.g. `src/components/Eicoes.astro`) or render it from a single data constant.

**Dead `rise` class (12 uses, 0 definitions):**
- Issue: The class `rise` is applied to 12 elements across `src/pages/index.astro`, `src/pages/publicacoes.astro`, `src/pages/contato.astro`, and `src/pages/404.astro`, but `.rise` is not defined anywhere in `src/styles/gazeta.css` (0 matches). It is a vestige of removed entrance animations (see the comment `src/layouts/Gazeta.astro:159`: "entrances removed: page is static").
- Impact: Misleading markup — a contributor may assume `rise` does something and style against it. No runtime effect today.
- Fix approach: Remove the `rise` class from all elements, or define it in `src/styles/gazeta.css` if an entrance animation is ever restored.

**Unreachable lead-card branch:**
- Issue: `src/pages/index.astro:108` renders `{f.lead && <span class="lead-fig">...}` inside the feed map, but the feed is filtered with `f !== destaque` (`:106`) and `destaque` is the only post with `lead: true` (`src/data/site.js:39`). The branch can never be true.
- Impact: Dead code that suggests multiple lead cards are supported when the data model allows only one.
- Fix approach: Delete the `{f.lead && ...}` branch, or change the filter to allow additional lead cards if that is the intent. Tracked under HYG-04.

**Duplicated inline brand SVG:**
- Issue: The sun/emblem SVG (~40 paths, ~6KB) is inlined twice: the header brand at `src/layouts/Gazeta.astro:61` (38×38) and the home sun button at `src/pages/index.astro:39` (88×88). They are not identical (different sizes) but share the same path data.
- Impact: Changing the emblem requires editing two large inline SVG blocks; they can drift. The home sun also has independent click-to-spin logic (`src/layouts/Gazeta.astro:138-148`).
- Fix approach: Extract a shared `Emblem.astro` component accepting a `size` prop, or move the SVG to `public/` and reference it. Keep the spin behavior on the home instance only.

**Stale project metadata:**
- Issue: `package.json:2` names the project `aurora-nocturno`; `README.md` is the untouched Astro starter boilerplate. The repo now deploys to `auroraart35-del/Aurora` at base `/Aurora/` (`astro.config.mjs:6`, `.github/workflows/deploy.yml:32`), while `.planning/PROJECT.md:17` and `.planning/ROADMAP.md:72` still reference `aurora-violeta` / `retolc.github.io/aurora-violeta`.
- Impact: Three different project identities across metadata (aurora-nocturno, Aurora, aurora-violeta). The README tells a new contributor nothing about the actual project. The planning docs' deploy URL is stale.
- Fix approach: Set `package.json` name to the agreed project name, rewrite `README.md` to describe Aurora Coletivo, and reconcile the base-path/URL references in the planning docs. Tracked as HYG-06. Note: this document does not modify planning docs — flag for the orchestrator.

**Dead and orphaned font/image assets:**
- Issue: Tracked but never referenced: `src/assets/img/cruzesousa.jpg`, `src/assets/img/dawn.jpg`, `src/assets/img/hilda.jpg` (0 imports); the entire root `assets/fonts/` directory (`arimo-latin.woff2`, `arimo-latin-ext.woff2`, `bebas-neue-400-latin.woff2`, `bebas-neue-400-latin-ext.woff2`) — CSS loads fonts via relative `./fonts/` from `src/styles/fonts/`; inside `src/styles/fonts/`, `arimo-latin-ext.woff2`, `arimo-700-latin-ext.woff2`, `bebas-neue-400-latin.woff2`, and `bebas-neue-400-latin-ext.woff2` have no `@font-face` rule (only `arimo-latin`, `arimo-700-latin`, `archivo-black-400-latin`, `archivo-black-400-latin-ext` are declared, `src/styles/gazeta.css:8-35`).
- Impact: ~150KB of dead font weight in the repo and confusion about which fonts are live. The root `assets/fonts/` duplicates files that also exist under `src/styles/fonts/`.
- Fix approach: Delete the unreferenced images and font files; remove the root `assets/` directory if nothing else lives there. Keep `src/styles/fonts/` limited to the four declared faces. Tracked under HYG-04.

**Stray vite-sync cache inside the image folder:**
- Issue: `src/assets/img/node_modules/` (1.2MB, untracked — `.gitignore` `node_modules/` matches at any depth) contains Astro dev-toolbar vite-sync deps that leaked into the asset directory.
- Impact: Pollutes the source tree; tools that scan `src/assets/img/` for images may pick up `.js`/`.map` files. No build effect (Astro only bundles imported assets), but it is junk that should not live under `src/`.
- Fix approach: Delete `src/assets/img/node_modules/`. Investigate why the dev server wrote sync artifacts there (likely a misconfigured `srcDir` or an asset import path). Tracked under HYG-04.

## Known Bugs

**X social stamp label and href disagree:**
- Symptoms: The second social cell shows the X (Twitter) logo with `aria-label="Aurora no X"` but links to `https://orgaoaurora.substack.com/?utm_campaign=profile_chips` — the same Substack URL as the first cell. Clicking the X icon takes the reader to Substack.
- Files: `src/pages/index.astro:54-56`.
- Trigger: Click or keyboard-activate the X stamp on the home page.
- Workaround: None — fix the href to the real X profile or remove the stamp. Tracked as HYG-05.

**Date format changes after hydration:**
- Symptoms: The SSR dateline renders the date with `month: 'short'` → "04 de dez. de 2026" (`src/pages/index.astro:12`), then the client script overwrites `#hoje` with `month: 'long'` → "04 de dezembro de 2026" (`src/layouts/Gazeta.astro:198`). The visible format changes once JS runs, and the SSR value is the build date, not the visitor's date.
- Files: `src/pages/index.astro:12`, `src/layouts/Gazeta.astro:196-200`.
- Trigger: Load the home page with JS enabled; observe the dateline text change format after hydration.
- Workaround: Use the same `Intl.DateTimeFormat` options (both `short` or both `long`) in the SSR and client paths so the overwrite is invisible. Verified via Node: `pt-BR` short → "04 de dez. de 2026", long → "04 de dezembro de 2026".

**Current-page nav state only matches exact archive URL:**
- Symptoms: `aria-current="page"` is set only when `Astro.url.pathname` exactly equals `${base}publicacoes/` or `${base}contato/` (`src/layouts/Gazeta.astro:64-65`, `:74`). On a reader page (`/publicacoes/<slug>/`), no topnav item is marked current.
- Files: `src/layouts/Gazeta.astro:64-65`.
- Trigger: Open any reader page; the "publicações" tab is not highlighted.
- Workaround: Known deferral (commit `ad35259`: "current-page nav state (amber)"). Use a prefix match (`pathname.startsWith(...)`) if highlighting on reader pages is desired.

## Security Considerations

**No secrets in the repository:**
- Risk: N/A — verified 2026-12-12 that no `.env`, credential, key, or secret files exist in this repo. `.gitignore` excludes `.env`/`.env.production`.
- Files: `.gitignore:18-20`.
- Current mitigation: None needed; no secrets present.
- Recommendations: If a build-time Substack feed loader is added (Phase 2), any API token must go through GitHub Actions secrets or a build-time env var, never committed. Keep `.env*` ignored.

**Subscribe form collects no data (honest sample state):**
- Risk: Low. The form (`src/pages/publicacoes.astro:27-32`) has no `action`, no backend, and the client script only prevents default and writes a notice (`src/layouts/Gazeta.astro:205-215`). The email input is never transmitted or stored.
- Files: `src/pages/publicacoes.astro:27-33`, `src/layouts/Gazeta.astro:205-215`.
- Current mitigation: The form is explicitly labelled `[amostra] formulário sem backend` and the result notice says it is a sample.
- Recommendations: When wiring the real Substack (Phase 2), submit to the Substack endpoint over HTTPS and keep the `aria-live` announcement honest. Do not add a hidden collector.

**External links open safely; no CSP (platform limitation):**
- Risk: Low. Outbound links (Substack, Wikipedia rotator targets) use `target="_blank"` with `rel="noopener noreferrer"` (`src/layouts/Gazeta.astro:67`, `src/pages/index.astro:51,54`, `src/pages/publicacoes/[slug].astro:48`). Rotator jump links navigate same-tab without `target`.
- Files: `src/layouts/Gazeta.astro:67`, `src/pages/index.astro:51-56`, `src/pages/publicacoes/[slug].astro:48`.
- Current mitigation: `noopener noreferrer` on all `_blank` links. GitHub Pages cannot serve custom security headers without a custom workflow/proxy.
- Recommendations: Accept the no-CSP limitation for a static Pages site, or add a Content-Security-Policy via a Pages custom-header workaround only if the owner requires it. The mailto domain `auroracoletivo.com.br` is sample — when the real email arrives, confirm the owner controls that domain to avoid mail spoofing/confusion.

## Performance Bottlenecks

**Images lack dimensions, lazy loading, and responsive variants:**
- Problem: No `<img>` tag in the codebase carries `width`/`height`, `loading="lazy"`, or a `srcset`. Astro's built-in image optimization (`astro:assets` / `<Image />`) is not used — images are raw imports (`src/pages/index.astro:4-10`, `src/pages/publicacoes.astro:3`, `src/pages/contato.astro:3`). Total asset weight ~1.1MB; the largest are `src/assets/img/junger.jpg` (301KB), `camoes.jpg` (187KB), `press.jpg` (182KB).
- Files: `src/pages/index.astro:61,84,108`, `src/pages/publicacoes.astro:48`, `src/pages/contato.astro:24`, `src/assets/img/`.
- Cause: Missing intrinsic dimensions cause layout shift (CLS) as images load; no lazy loading means below-the-fold hero/rotator images download eagerly; no `srcset` means mobile downloads desktop-sized files.
- Improvement path: Add `width`/`height` (or CSS `aspect-ratio`, already used for `.plate` at `src/styles/gazeta.css:186`) to reserve space; add `loading="lazy"` to below-the-fold images; migrate to `astro:assets` `<Image />` for automatic responsive variants and modern formats. A prior pass already cut total weight 3.4MB→0.8MB (commit `7947d51`); this is the remaining CLS/responsive gap.

**SVG print-fx filters are GPU-expensive (owner-locked design):**
- Problem: `filter: url(#print-fx)` (feTurbulence + feDisplacementMap) is applied to the footer (`src/styles/gazeta.css:84`) and `url(#dither-3)` to hero/plate images (`src/styles/gazeta.css:189,300,452`); `url(#stamp-fx)` to stamps (`:173`). feTurbulence/feDisplacementMap are costly, especially on large hero images and low-end mobile GPUs.
- Files: `src/layouts/Gazeta.astro:36-57` (filter defs), `src/styles/gazeta.css:84,173,189,300,452`.
- Cause: The single-ink print-discipline aesthetic relies on live SVG displacement filters rather than pre-baked textures.
- Improvement path: This is the owner-locked design system — do not change without owner approval. If jank is reported, the safe lever is reducing filter region/numOctaves or pre-rendering dithered textures, not removing the effect. `prefers-reduced-motion` already gates animation but not these static filters.

## Fragile Areas

**The layout script is a single 140-line inline block handling 8 unrelated concerns:**
- Files: `src/layouts/Gazeta.astro:100-237`.
- Why fragile: One `<script>` wires the nav focus trap, marquee pause, sun spin, manifesto deep-link, references rotator, client dateline, sample form, and countdown. There is no module separation, and the file is a churn hotspot (12 commits touching `src/layouts/Gazeta.astro`). An edit to one behavior can silently break another (e.g. the `backdrop` inert list at `:106` must stay in sync with the page structure).
- Safe modification: When changing one behavior, re-read the whole script block; test the nav panel, marquee pause, rotator pause, and countdown together after any edit. Consider splitting into separate `<script>` blocks per concern if further edits are expected.
- Test coverage: None. No automated test exercises any of this client behavior.

**Prev/next navigation assumes a newest-first posts array (comment-only invariant):**
- Files: `src/pages/publicacoes/[slug].astro:11-13` (`anterior = posts[i + 1]`, `proxima = posts[i - 1]`), `src/data/site.js:26` (comment "Ordem: mais recente primeiro").
- Why fragile: The ordering contract is a comment, not enforced in code. If a future Substack feed loader (Phase 2) returns posts oldest-first or unordered, prev/next silently invert with no error.
- Safe modification: Sort `posts` explicitly by date/number at the top of `src/data/site.js` (or in `getStaticPaths`) so the invariant holds regardless of feed order. Add a build-time assertion that `posts` is sorted.
- Test coverage: None. A data-order regression would ship undetected.

**Countdown hardcodes a Friday weekly cadence in client JS:**
- Files: `src/layouts/Gazeta.astro:217-236` (`nextEdition()` targets the next Friday 08:00 UTC = 05:00 BRT).
- Why fragile: The cadence is hardcoded. The sample posts are mostly Fridays (verified: nº 007, 006, 005, 004, 003, 002 are Fridays; nº 001 is a Monday), but the protocol string says "publicação 05:00" without stating weekly-vs-daily. If the owner changes the cadence, the countdown silently lies.
- Safe modification: Derive the next-edition schedule from data (e.g. a `site.publicationDay` field) or document the Friday assumption explicitly in `src/data/site.js` near `protocolo`.
- Test coverage: None.

**`getStaticPaths` maps `post.id` → slug; duplicate ids collide:**
- Files: `src/pages/publicacoes/[slug].astro:5-7`.
- Why fragile: If a feed loader ever produces two posts with the same `id`, Astro will error at build time (duplicate route params). This is a safe failure (build breaks loudly), but the error message may not point at the data cause.
- Safe modification: When adding a feed loader, dedupe/validate ids before mapping. No change needed for the current static array.
- Test coverage: None.

## Scaling Limits

**Home feed and archive render every post in one list:**
- Current capacity: 7 posts (`src/data/site.js:28-139`). The home feed renders all non-lead posts (`src/pages/index.astro:106-116`); the archive renders all posts (`src/pages/publicacoes.astro:38-44`).
- Limit: At ~50-100+ posts the home page becomes very long (no pagination, no "load more"), and the archive list grows linearly. GitHub Pages itself is not the constraint.
- Scaling path: If the real Substack feed grows large, add pagination or a capped home feed (e.g. show the 10 most recent, link to the archive). The swap-point design already isolates this — only `src/data/site.js` and the two list templates change.

**Static build is the only deploy path:**
- Current capacity: Single Astro static output, one dependency, GitHub Pages. Fine for the current 3-page site.
- Limit: No server, no CMS, no dynamic routes beyond `getStaticPaths`. Any dynamic feature (search, comments, subscriptions) requires an owner decision (see `.planning/PROJECT.md:37` — backend/DB is out of scope).
- Scaling path: Stay static; if content volume demands a CMS, revisit via Key Decisions before building (owner constraint: GitHub + free + no DB).

## Dependencies at Risk

**Single dependency, no dev tooling, no type-check gate:**
- Risk: `astro ^7.5.0` is the only dependency (`package.json:15-17`; installed 7.5.0). There are **no dev dependencies** — no `@astrojs/check`, no linter, no test runner. `tsconfig.json` extends `astro/tsconfigs/strict` but nothing runs the type-checker. The `astro check` command mentioned in `README.md:38` is unusable as-is (per `.planning/codebase/TESTING.md`).
- Impact: Type errors, dead code, and a11y regressions ship silently. The only gate is the deploy build (`.github/workflows/deploy.yml`), which runs `npm ci && npm run build` — a build success does not imply type-clean or link-clean.
- Migration plan: Add `@astrojs/check` + `typescript` as dev deps and a `check` script; wire it into CI before deploy. Add a link-checker and an a11y scan (e.g. `axe-core`/`pa11y`) to the Phase 3 production gate.

**Node engine pin is oddly specific:**
- Risk: `package.json:7` requires `node >=22.23.4`; CI uses `node-version: 22` (`.github/workflows/deploy.yml:24`), which resolves to the latest 22.x. If the latest 22.x is below 22.23.4, `npm ci` emits an engine warning (not a failure unless `engine-strict` is set).
- Impact: Low — a warning at most. But the precise pin `22.23.4` looks like a typo or an accidental over-specification.
- Migration plan: Relax to `>=22` or pin to a real LTS line; confirm the CI node version satisfies the engine.

## Missing Critical Features

**No SEO/social metadata:**
- Problem: The layout `<head>` has only `title`, `meta description`, and favicon (`src/layouts/Gazeta.astro:27-33`). There is no canonical URL, no Open Graph / Twitter card tags, no `sitemap.xml`, no `robots.txt`, no JSON-LD. Grep confirms 0 matches for `og:`, `canonical`, `sitemap`, or `robots` in `src/` and `public/`.
- Blocks: Readers arrive from links (Instagram, Substack shares — per `.planning/PRODUCT.md:15`). Without OG tags, shared links render with no preview image/title; without a sitemap/robots, discoverability and crawl control are absent. For a publication whose success metric is "a visitor understands the collective and leaves knowing where to subscribe," link-preview quality directly affects conversion.
- Note: This is not in the current 3-phase roadmap. Flag for the orchestrator as a candidate future phase (it is a metadata/wiring change, design-neutral, and aligns with the "channels" theme).

**No real channels yet (known, Phase 2):**
- Problem: No real Substack endpoint or contact email exists; all such content ships as labelled sample (`src/data/site.js:13-18`, `docs/ensaio.md` holds the owner's real essay).
- Blocks: Phase 2 (real channels & content) — requires owner-supplied values. The swap path is designed (`substackReal`/`emailReal` flags) but half-wired (see Known Bugs above).

**No RSS/Atom feed:**
- Problem: The site is a publication but exposes no feed. Substack has its own, but the site could mirror one for readers who prefer feed readers.
- Blocks: Optional; not required by the current roadmap. Low priority given Substack is the subscription channel.

## Test Coverage Gaps

**Zero automated tests of any kind:**
- What's not tested: Everything. No unit, integration, e2e, link-check, a11y-scan, or visual-regression tests exist. No test runner is installed (`.planning/codebase/TESTING.md` confirms: 0 test configs, no `@astrojs/check`). The only gate is the deploy build.
- Files: `package.json:9-14` (scripts are only `dev`/`build`/`preview`/`astro`), `.github/workflows/deploy.yml` (build + deploy only).
- Risk: The highest-risk untested areas are the data-driven rendering paths that Phase 1 refactors: `getStaticPaths` route generation, prev/next ordering (`src/pages/publicacoes/[slug].astro:11-13`), dateline derivation (`src/pages/index.astro:33`, `src/layouts/Gazeta.astro:199`), and the `substackReal`/`emailReal` flag gating. A regression here ships silently to production.
- Priority: **High** for data-driven rendering and flag gating (Phase 1/2 depend on them); **Medium** for the layout client script (churn hotspot, 8 behaviors in one block); **Low** for static markup/CSS (visual review at the Phase 3 gate covers it).
- Recommendation: Before Phase 1 refactors, add a minimal smoke test that builds the site and asserts: every post in `src/data/site.js` has a corresponding reader route, the home dateline number matches the lead post's `numero`, and `contato.astro` renders `site.email`. Wire a link-check and a11y scan into the Phase 3 gate.

## Data & Content Spot-Check (orchestrator, 2026-12-12)

Cross-check of the data/content files the map depends on — no corruption found:

- `src/data/site.js`: 7 posts; every entry has populated `id`, `data`, `tempo`, `numero`, `titulo`, `resumo`; no `null` optional fields, no future dates (latest 04 dez 2026), no mojibake or stray non-target characters, no empty required fields.
- Post `id`s ↔ built URLs: 7/7 match under `dist/publicacoes/` (`forma-energetica-do-mundo`, `cartas-dos-navegadores`, `veu-da-progresso`, `turno-0300`, `nove-criterios`, `ata-publica`, `ata-1-horizontes`); `getStaticPaths()` (`src/pages/publicacoes/[slug].astro:5-7`) maps `posts` → `slug: p.id` consistently.
- Numeric claims in the map docs ("7 pages generated from `posts`") match the data.
- `substackReal: false` / `emailReal: false` + AMOSTRA markers are intentional placeholders (ROADMAP Phase 2), not defects.

### Stale deploy references — full inventory (extends "Stale project metadata" above)

Beyond `.planning/PROJECT.md:17` and `.planning/ROADMAP.md:72`, the old `aurora-violeta` / `retolc.github.io/aurora-violeta` target also survives in:
- `.hermes/HERMES.md:5,14,55,63,192` — title, "base path `/aurora-violeta/` hardcoded in `astro.config.mjs`", deploy URL, dev-server base.
- `.planning/PROJECT.md:1,47,53` — title, siblings note, platform note.
- `.planning/REQUIREMENTS.md:1` — title.

Actual state since commit `166c7f0`: remote `auroraart35-del/Aurora`, base env-driven (`astro.config.mjs:6`: `process.env.ASTRO_BASE ?? '/Aurora/'`). These are owner/GSD docs — fix is doc-only (no code impact) but needs owner sign-off.

### Stray artifact (trivial, no action)

- `src/assets/img/node_modules/.astro/vite-sync/deps/` — gitignored via the `node_modules/` pattern, untracked, harmless cache (also noted under Tech Debt above).

---

*Concerns audit: 2026-12-12*
