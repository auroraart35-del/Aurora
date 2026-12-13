---
last_mapped_commit: 2e6d3d61c60f3b3ab1d23809318a201facc99c78
last_mapped_at: 2026-12-12
---
# Codebase Concerns

**Analysis Date:** 2026-12-12 (re-baseline stamp: code unchanged since f0d2c5f; only docs commits followed)

## Tech Debt

**Legacy tag-system data fields (`tag`, `kws`, `dest`):**
- Issue: The tag system was removed site-wide (commit `59aa633`), but the data module still emits the fields. Every entry in the `amostras` array carries `tag` and `kws`, and the first two carry `dest`; the `reais` mapping re-adds `tag: 'texto'` and `kws: []`. No page, layout, or script reads any of these three fields.
- Files: `src/data/site.js` (lines 36, 42–44, 54, 60–61, 71, 77, 87, 93, 102, 108, 117, 123, 132, 138; lines 151, 154)
- Impact: Dead data that misleads future edits — the single swap point looks like it still has a taxonomy it doesn't have.
- Fix approach: Delete `tag`, `kws`, `dest` from every `amostras` entry and from the `reais` map in `src/data/site.js`. Pure deletion; no consumer exists.

**Single-swap-point principle bypassed (hardcoded URLs/emails):**
- Issue: `src/data/site.js` is documented as the one place to change, but pages hardcode what it already exports. The Substack URL is repeated verbatim in two pages despite `site.substack` existing; the contact page hardcodes `mailto:orgaoaurora@gmail.com` while `site.email` says `contato@auroracoletivo.com.br` and is never read by anything.
- Files: `src/pages/index.astro` (lines 48, 137), `src/pages/publicacoes.astro` (line 27), `src/pages/contato.astro` (line 18), `src/data/site.js` (lines 18, 21–22)
- Impact: Swapping the Substack handle or contact email requires touching 4+ files, and the two contact emails have already drifted apart — readers see a different address than the data module claims.
- Fix approach: Import `site` in `src/pages/index.astro` and `src/pages/publicacoes.astro` and interpolate `site.substack`; make `src/pages/contato.astro` render `site.email`. Reconcile which email is real (the `emailReal` flag suggests the gmail is the live one) and pin that value in `src/data/site.js`.

**Dead data fields beyond the tag system:**
- Issue: `site.email`, `site.emailReal`, and `site.protocolo` are exported but never consumed. `src/pages/index.astro` (line 31) hardcodes the identical protocol string instead of reading `site.protocolo`.
- Files: `src/data/site.js` (lines 21–23), `src/pages/index.astro` (line 31), `src/pages/contato.astro` (line 8)
- Impact: Three sources of truth for protocol/contact copy that can drift silently.
- Fix approach: Either wire the pages to these fields or delete them; do not keep both.

**Orphaned font files (root `assets/fonts/` confirmed orphaned):**
- Issue: Root `assets/fonts/` holds 4 woff2 files (arimo-latin, arimo-latin-ext, bebas-neue-400-latin, bebas-neue-400-latin-ext), git-tracked, with zero references anywhere. `src/styles/gazeta.css` resolves `./fonts/…` against `src/styles/`, so the live font directory is `src/styles/fonts/`. Within it, only 4 of 8 files are referenced; `arimo-latin-ext.woff2`, `arimo-700-latin-ext.woff2`, `bebas-neue-400-latin.woff2`, and `bebas-neue-400-latin-ext.woff2` have no `@font-face` consumer (Bebas Neue is not used at all).
- Files: `assets/fonts/` (whole directory), `src/styles/fonts/` (4 unused files), `src/styles/gazeta.css` (lines 8–36)
- Impact: Repo bloat and confusion about which fonts are live; a future edit to root `assets/fonts/` would silently do nothing.
- Fix approach: Delete `assets/fonts/` entirely and the 4 unreferenced files in `src/styles/fonts/`. Keep the 4 referenced: arimo-latin, arimo-700-latin, archivo-black-400-latin, archivo-black-400-latin-ext.

**Orphaned images:**
- Issue: `src/assets/img/cruzesousa.jpg`, `src/assets/img/dawn.jpg`, `src/assets/img/hilda.jpg` are imported by nothing.
- Files: `src/assets/img/` (3 files)
- Impact: Dead weight in repo history; ambiguous whether they are "reserved" or forgotten.
- Fix approach: Delete unless a planned page needs them; re-add from git history if so.

**Duplicated placeholder blocks, no components layer:**
- Issue: The "Ainda não há edições da revista." block is duplicated verbatim in two pages, and there is no `src/components/` directory — the layout and 4 pages inline everything.
- Files: `src/pages/index.astro` (lines 93–99), `src/pages/publicacoes.astro` (lines 17–23)
- Impact: The edições launch will require editing both copies; drift is already possible.
- Fix approach: When the issues system lands, extract `src/components/Issues.astro` (and likely `Subscribe.astro`) before adding a third copy.

**Dead CSS and dead JS branches from removed features:**
- Issue: `src/styles/gazeta.css` retains rules with no markup consumer: `.stamp` (line 169), `.stamp-shadow` (line 176), `.ledger .body` (line 252), `.issue-n` (line 421), `.issue-missing` (line 427), `.issue-links` (line 426) — leftovers from the removed stamp row, ledger details, and issues grid. `src/layouts/Gazeta.astro` (lines 205–215) wires a `#subscribe-form`/`#form-note` handler that no page renders (the only `<form>` is `src/pages/publicacoes.astro` line 27, which has no id).
- Files: `src/styles/gazeta.css`, `src/layouts/Gazeta.astro`, `src/pages/publicacoes.astro`
- Impact: Noise that makes the design system look larger than it is; the dead form handler suggests a sample-form behavior that doesn't exist.
- Fix approach: Delete the dead CSS rules and the dead form branch, or give the `publicacoes.astro` form the ids and keep the handler intentionally.

**Stale boilerplate and drifted product docs (RESOLVED 2026-12-12):**
- Issue: `README.md` is still the unmodified "Astro Starter Kit: Minimal" template. `PRODUCT.md` (line 6) claims deployment to `retolc.github.io/aurora-violeta`, but the git remote and `astro.config.mjs` (line 4) say `auroraart35-del.github.io/Aurora`.
- Files: `README.md`, `PRODUCT.md`, `astro.config.mjs`
- Impact: Onboarding reads two wrong facts (project purpose, deploy target).
- Fix approach: Rewrite `README.md` with the real project description and dev commands; correct the deploy URL in `PRODUCT.md`.

**CI-only deps listed as runtime deps:**
- Issue: `fast-xml-parser` and `sanitize-html` are used exclusively by `scripts/substack.mjs`, which runs only in CI — but both sit in `dependencies`.
- Files: `package.json` (lines 17–18), `scripts/substack.mjs` (lines 3–4)
- Impact: Misrepresents the runtime surface; Astro never imports them.
- Fix approach: Move both to `devDependencies` (`npm ci` in the workflow installs them either way).

**Manifesto text duplicated:**
- Issue: The full manifesto appears in `src/pages/index.astro` (lines 71–75) and again in `docs/ensaio.md`; parts are paraphrased in the `veu-da-progresso` sample post.
- Files: `src/pages/index.astro`, `docs/ensaio.md`, `src/data/site.js` (lines 74–82)
- Impact: Owner edits to the essay won't propagate; the site version can drift from the canonical text.
- Fix approach: Treat `docs/ensaio.md` as source; import or copy deliberately when it changes.

**Tracked design-tool artifacts:**
- Issue: `.impeccable/` review/cache artifacts are partially git-tracked (brief, config, two reference PNGs, surfaces index) while `shots/` is correctly ignored.
- Files: `.impeccable/brief-home.md`, `.impeccable/config.json`, `.impeccable/reference/cult-home.png`, `.impeccable/reference/remilia-home.png`, `.gitignore` (line 24)
- Impact: Tool churn lands in history; inconsistent with how `shots/` is handled.
- Fix approach: Decide once: ignore `.impeccable/` wholesale or track only the brief/surfaces, and make `.gitignore` match.

## Known Bugs

**HTML entities leak into reader-visible summaries:**
- Symptoms: Both posts in `src/data/substack.json` have `resumo` values containing raw entities (`c&#243;smica`, `ahrim&#226;nica`, `Evang&#233;licos`). Pages render `resumo` as escaped text interpolation, so readers literally see `&#243;` instead of `ó` on the home feed and reader pages.
- Files: `src/data/substack.json`, `src/pages/index.astro` (line 63), `src/pages/publicacoes/[slug].astro` (line 35), `scripts/substack.mjs` (line 48)
- Trigger: Every current post. Cause: `scripts/substack.mjs` stores `i.description` unprocessed; Substack double-escapes entities so one decode pass still leaves `&#243;` behind.
- Workaround: None visible to users.
- Fix: In `scripts/substack.mjs`, run `description` through `sanitize(html, { allowedTags: [], allowedAttributes: {} })`-style stripping plus an entity decode (or `i.description.replace(/&#(\d+);/g, …)`) before storing; backfill the two existing entries in `src/data/substack.json`.

**Dateline edition number contradicts the archive:**
- Symptoms: The home dateline says "aurora · nº 007" while the newest archive entry is nº 002 (numbers are computed from feed length: 2 posts → 002, 001).
- Files: `src/pages/index.astro` (line 30), `src/layouts/Gazeta.astro` (line 199, client overwrite), `src/data/site.js` (line 150)
- Trigger: Always — the "007" is hardcoded in both the server render and the client script that replaces it.
- Workaround: None.
- Fix: Derive the number from the data: `posts.find(p => p.lead)?.numero` (or `posts[0].numero`) in both places, so the dateline tracks the feed automatically.

**Archive numbers shift on every new publication:**
- Symptoms: `numero` is positional (`substack.length - i`), so when post #3 arrives, the October post's displayed number changes from 002 to 003 and the September post from 001 to 002. URLs stay stable (id-based) but the printed archive numbers are not immutable.
- Files: `src/data/site.js` (line 150), `src/pages/publicacoes.astro` (line 39), `src/pages/publicacoes/[slug].astro` (lines 18, 30, 56, 68)
- Trigger: Any new Substack post.
- Workaround: None.
- Fix: Assign a stable `numero` once at ingest time in `scripts/substack.mjs` (max existing + 1) and store it in `src/data/substack.json`; stop computing it from array length in `src/data/site.js`.

## Security Considerations

**Stored-HTML rendering of feed content:**
- Risk: `src/pages/publicacoes/[slug].astro` (line 39) renders `p.html` with `set:html`. The HTML originates from `src/data/substack.json`, a file anyone with repo write access can hand-edit, bypassing the ingest sanitizer. There is also no Content-Security-Policy meta tag in `src/layouts/Gazeta.astro`.
- Files: `src/pages/publicacoes/[slug].astro`, `src/data/substack.json`, `scripts/substack.mjs` (lines 39–43), `src/layouts/Gazeta.astro`
- Current mitigation: Ingest-time sanitization with `sanitize-html` (tag/attribute allowlist; subscribe/share anchors stripped via `exclusiveFilter`).
- Recommendations: Re-sanitize at render time (defense in depth against hand-edited JSON), and add a restrictive CSP meta tag since GitHub Pages cannot set headers.

**CI bot pushes directly to `main`:**
- Risk: The deploy workflow commits `src/data/substack.json` and pushes with `contents: write`. If branch protection is ever enabled, bot pushes will be rejected and deploys will stall; conversely, while unprotected, the bot has write access to the default branch.
- Files: `.github/workflows/deploy.yml` (lines 11, 31–36)
- Current mitigation: Concurrency group `pages` with `cancel-in-progress: false` serializes runs.
- Recommendations: Keep the bot scoped to the data file only (already the case via `git add src/data/substack.json`); if protection is added, switch to a PR or use a deploy key.

**Secrets:**
- No secret-looking files exist in the repo (verified: no `.env*`, keys, credentials, or npmrc files). `.gitignore` (lines 17–19) covers `.env` patterns. `public/uploads/` contains public editorial images by design.

## Performance Bottlenecks

**Multi-megabyte hero images shipped unoptimized:**
- Problem: `src/assets/img/` totals ~11 MB. `rio-night.jpg` (3.6 MB) loads on contato, `metodo.jpg` (3.3 MB) on publicações, `press.jpg` (3.0 MB) as the home lead figure. Assets are imported raw — Astro copies them without resizing (no `astro:assets`/`@astrojs/image` in the project) — and the `<img>` tags carry neither `loading="lazy"` nor `width`/`height`.
- Files: `src/assets/img/rio-night.jpg`, `src/assets/img/metodo.jpg`, `src/assets/img/press.jpg`, `src/pages/contato.astro` (line 23), `src/pages/publicacoes.astro` (line 47), `src/pages/index.astro` (line 58)
- Cause: No build-time image pipeline; no lazy loading or intrinsic dimensions.
- Improvement path: Pre-resize heroes to ~1600px wide WebP/AVIF, or adopt `astro:assets` `<Image>`; at minimum add `loading="lazy"` (below the fold) and explicit dimensions to prevent CLS. PRODUCT.md states readers arrive from link shares on mobile — this is the first thing they'll feel.

**Full-content SVG displacement filters:**
- Problem: `.layer-wrap { filter: url(#print-fx); }` applies a two-stage feTurbulence + feDisplacementMap chain to the entire main content and footer on every page; `dither-3` is additionally chained onto plate, rotator, and lead images.
- Files: `src/layouts/Gazeta.astro` (lines 36–57), `src/styles/gazeta.css` (lines 84, 189, 300, 452)
- Cause: Per-paint filter evaluation over large areas; expensive on low-end mobile GPUs and during scroll.
- Improvement path: `prefers-reduced-motion` already disables the `.layer-wrap` filter (`src/styles/gazeta.css` line 86) but not the image dither. Measure on a real mid-tier phone; if jank appears, bake the texture into a static background image or restrict the filter to smaller elements.

## Fragile Areas

**Feed ingest has unguarded throw paths that block deploys:**
- Files: `scripts/substack.mjs` (lines 38, 49)
- Why fragile: `new URL(i.link)` throws on a missing/malformed link and `new Date(i.pubDate).toISOString()` throws a RangeError on an invalid date. Neither is caught per-item, so one bad feed entry fails the whole script → the CI step fails → no deploy at all, even though good posts exist.
- Safe modification: Wrap each item in try/catch and skip bad ones with a log line; guard `isNaN(date.getTime())`.
- Test coverage: None — the script has never been exercised against fixture feeds.

**CI bot commit/push without sync:**
- Files: `.github/workflows/deploy.yml` (lines 31–36)
- Why fragile: The bot checks out `main`, commits the data file, and runs a bare `git push`. If `main` moved between checkout and push (a human commit, or the previous scheduled run), the push is a non-fast-forward and the workflow fails, blocking deploy. The bot's own push also re-triggers the workflow (it terminates because the diff is then quiet, but it burns an extra run).
- Safe modification: `git pull --rebase` before push, or accept failure and rely on the next 6-hour cron.
- Test coverage: Not verifiable locally.

**Position-dependent post numbering:**
- Files: `src/data/site.js` (line 150), `src/pages/publicacoes/[slug].astro` (lines 5–13)
- Why fragile: `getStaticPaths` keys on stable `id` (good), but displayed `numero` and the `anterior`/`proxima` navigation depend on array position. Any change to ingest order renumbers the archive (see Known Bugs).
- Safe modification: Store `numero` in the data; derive neighbors from sorted data rather than index arithmetic if numbering becomes stored.
- Test coverage: None.

**Untyped single swap point:**
- Files: `src/data/site.js`, `tsconfig.json`
- Why fragile: The data module every page depends on is plain JS. `tsconfig.json` extends strict mode, but no `astro check` (or any typecheck) ever runs — not in `package.json` scripts, not in CI — so a shape change (renaming `resumo`, dropping `corpo`) breaks pages only at build time or, worse, at runtime in production.
- Safe modification: Convert `src/data/site.js` to TypeScript with an exported `Post` interface, and add `astro check` to the build gate (requires adding `@astrojs/check`).
- Test coverage: None.

## Scaling Limits

**`substack.json` grows unbounded with full HTML:**
- Current capacity: 2 posts, each storing complete sanitized article HTML.
- Limit: The ingest script appends every post ever fetched and never prunes (`scripts/substack.mjs` lines 55–56). At hundreds of posts, `getStaticPaths` generates hundreds of static pages (fine for GitHub Pages) but the JSON, repo history, and build time grow linearly with no archive boundary.
- Scaling path: Add an age/count-based prune step or a separate archive split when the feed passes ~100 posts; not urgent today.

**CMS media committed to git:**
- Current capacity: 4 images (~932 KB) in `public/uploads/`, referenced by `src/data/indicacoes.json`.
- Limit: Every CMS-era upload adds binary history permanently.
- Scaling path: Acceptable for a weekly picks list; if uploads grow, move to Git LFS or an external media host and keep only URLs in the JSON.

## Dependencies at Risk

**allorigins.win free proxy:**
- Risk: It is the only fallback when Substack 403s GitHub runners (`scripts/substack.mjs` line 9). A free third party with no SLA; if it dies or starts blocking, feed updates fail silently — the script exits 0 with a `::warning::` and the site keeps serving stale posts indefinitely with no user-visible signal.
- Impact: The archive quietly stops updating; readers never learn.
- Migration plan: Self-host a small proxy, or fetch via a different egress (e.g., a scheduled action with a real browser UA); add a staleness indicator (e.g., warn in the dateline when the newest post is >14 days old).

**Assumed Substack RSS shape:**
- Risk: The parser reads `i['content:encoded']`, `i.pubDate`, `i.link`, `i.title`, `i.description` with no schema validation (`scripts/substack.mjs` lines 37–52). A Substack feed-format change breaks ingest at the exact throw paths described in Fragile Areas.
- Impact: Deploy-blocking failures or silently empty posts.
- Migration plan: Validate each item's required fields and skip-and-log instead of throwing; pin `fast-xml-parser` behavior with a fixture.

## Missing Critical Features

**CMS is live for weekly picks only (Phase 4 repurposed, owner-gated):**
- Problem: `.pages.yml` is a **Pages CMS** config (hosted admin UI — no `/admin` route needed) that already manages `src/data/indicacoes.json` (weekly picks) + `public/uploads/` media; the owner edits via it (commits "via Pages CMS"). What's missing is extending Pages CMS beyond weekly picks to the full editorial surface (articles, site config, mortos). The former "build Sveltia at /admin" Phase 4 was **repurposed to Pages CMS** on 2026-12-12 and is owner-gated.
- Blocks: Non-programmer editing of anything beyond the weekly picks; the `.pages.yml` field schema is exercised for `indicacoes` only.
- Note: `src/data/indicacoes.json` is **not** hand-edited — it is CMS-managed.

**No social/SEO metadata:**
- Problem: No `og:`/`twitter:` meta tags, no canonical URLs, no `sitemap.xml`, no `robots.txt` (only `public/favicon.ico` and `public/favicon.svg` exist in `public/`).
- Blocks: Link-share previews — the primary acquisition channel described in `PRODUCT.md` (readers arriving from Instagram/Substack shares will see bare links).

**No issues/edições system:**
- Problem: Both home and publicações render a static "em breve" placeholder; there is no data model grouping posts into numbered themed issues.
- Blocks: The magazine's core editorial promise ("cada edição reúne os textos do turno em um tema").

**No real contact channel wiring:**
- Problem: `site.emailReal` (`src/data/site.js` line 22) is unused; `src/pages/contato.astro` hardcodes the gmail address.
- Blocks: Turning the sample contact identity into the real one without a code edit.

## Test Coverage Gaps

**No typecheck or lint gate anywhere:**
- What's not tested: `package.json` scripts are only `dev`, `build`, `preview`, `astro`. No `astro check` (and `@astrojs/check` isn't installed), no ESLint/Prettier/Biome config. CI runs `npm ci` → substack fetch → build → deploy, so type errors and lint regressions ship silently.
- Files: `package.json`, `.github/workflows/deploy.yml`, `tsconfig.json`
- Risk: A shape change in `src/data/site.js` or a bad prop in any `.astro` file passes CI and breaks the live site.
- Priority: High — add `astro check` + a `check` script to the build job; it's the cheapest gate for this stack.

**`scripts/substack.mjs` is entirely unverified:**
- What's not tested: XML parsing, sanitization, entity handling, date math, the allorigins fallback, and the merge/dedupe logic (`mapa` keyed by id). The resumo-entity bug above would have been caught by a single fixture test.
- Files: `scripts/substack.mjs`, `src/data/substack.json`
- Risk: A feed-format change or sanitizer regression corrupts published content or blocks deploys, discovered only in production.
- Priority: High — add a fixture-based test (sample RSS in, expected JSON out) runnable via `node --test`.

**No visual regression net beyond manual screenshots:**
- What's not tested: Layout, the SVG print/dither filters, responsive breakpoints (680px), and the mobile nav panel are verified only by eyeballing `shots/` (gitignored) and `.impeccable/review/` captures.
- Files: `src/styles/gazeta.css`, `src/layouts/Gazeta.astro`, `shots/`
- Risk: A CSS change that shifts the design system is caught only if someone happens to look.
- Priority: Medium — acceptable for a solo-owner site, but the filter/responsive rules are the most change-prone files in the repo.

---

*Concerns audit: 2026-12-12*
