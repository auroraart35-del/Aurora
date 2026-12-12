---
last_mapped_commit: 8b16181af8bbdb0c26cb530b9fa44f9b98efbb59
last_mapped_at: 2026-12-12
---
# Codebase Concerns

**Analysis Date:** 2026-12-12

## Tech Debt

**Issue number hardcoded in three places while the feed is data-driven:**
- Issue: "nº 007" literals in the dateline (`src/pages/index.astro:35`), the picks header (`src/pages/index.astro:123`), and the client-side dateline rewrite (`src/layouts/Gazeta.astro:203`)
- Files: `src/pages/index.astro`, `src/layouts/Gazeta.astro`
- Impact: when the lead post changes, the hero card updates but the dateline/picks header silently lie about the issue number
- Fix approach: derive from `posts.find(f => f.lead).numero` (pattern already used at `src/pages/index.astro:25`); the client script can read it from the rendered node or a data attribute

**Email value duplicated outside the swap point:**
- Issue: `src/pages/contato.astro:18` hardcodes `contato@auroracoletivo.com.br` instead of rendering `site.email` (`src/data/site.js:17`, which also carries the `emailReal` flag at `:18`)
- Files: `src/pages/contato.astro`, `src/data/site.js`
- Impact: flipping `emailReal` or updating the address won't reach the contact page — violates the module's own "UM PONTO DE TROCA" contract (`src/data/site.js:1-9`)
- Fix approach: import `site` in `contato.astro` frontmatter and render `{site.email}`

**Editorial content split between the content module and page frontmatter:**
- Issue: `mortos` (7 references) and `picks` (4 synthetic picks) are hardcoded arrays in `src/pages/index.astro:14-31`; the full manifesto text is inline paragraphs at `src/pages/index.astro:76-80` duplicating `docs/ensaio.md`
- Files: `src/pages/index.astro`, `docs/ensaio.md`, `src/data/site.js`
- Impact: content edits require touching page templates; the essay exists in two places that can drift
- Fix approach: move `mortos`/`picks` into `src/data/site.js` named exports; source the manifesto from one place

**Package name is the wrong project:**
- Issue: `package.json:2` says `"name": "aurora-nocturno"` — copied from the sibling variant repo; this repo is `aurora-violeta`
- Files: `package.json`
- Impact: cosmetic only (nothing consumes the name), but confusing in logs/tooling
- Fix approach: rename to `aurora-violeta`

## Known Bugs

**X social stamp links to Substack with an X label:**
- Symptoms: second social stamp shows the X logo with `aria-label="Aurora no X"` but `href` points to `https://orgaoaurora.substack.com/?utm_campaign=profile_chips`
- Files: `src/pages/index.astro:56-58`
- Trigger: screen-reader users (or sighted users trusting the label) expect an X profile
- Workaround: none in code; needs an owner decision — real X URL or remove the stamp

**Dead lead-card branch in the highlights feed:**
- Symptoms: `src/pages/index.astro:109-110` renders `f.lead ? ' lead' : ''` and a `lead-fig` for any post with `lead: true`, but the list is `feed.filter(f => f !== destaque)` (`:108`) and only one post has `lead: true` (`src/data/site.js:39`) — the branch is unreachable
- Files: `src/pages/index.astro`
- Trigger: never fires today; dead code that misleads future editors
- Workaround: delete the conditional, or drop `lead` from the data contract if only the hero uses it

## Security Considerations

**No secrets present:**
- Risk: none currently — no `.env`, no tokens, no API keys in the tree
- Files: not applicable
- Current mitigation: `.gitignore` covers `.env*`; the repo contains no credential-shaped files
- Recommendations: keep it that way when the real Substack/email land — still no client secrets needed for a static site

## Performance Bottlenecks

**None material.** Static HTML, 8 self-hosted woff2 fonts with `font-display: swap`, images are modest JPEG/WebP in `src/assets/img/`. Build is ~650ms for 11 pages.

## Fragile Areas

**The single inline client script:**
- Files: `src/layouts/Gazeta.astro:100-242`
- Why fragile: every widget (nav panel, marquee, sun, rotator, dateline, form, countdown) lives in one block coupled to DOM ids; a rename in a template silently disables a widget (guards are `if (el)` no-ops)
- Safe modification: touch one widget's section at a time; keep the `prefers-reduced-motion` guard pattern (`:101,146,196,239`)
- Test coverage: none automated; verify with the build + visual gate workflow (TESTING.md)

**Countdown schedule:**
- Files: `src/layouts/Gazeta.astro:221-240`
- Why fragile: "next Friday 08:00 UTC" is hardcoded in JS; the protocol line elsewhere says publicação 05:00 BRT (consistent today, but two representations of one schedule)
- Safe modification: if the schedule changes, update both this function and the `protocolo` string in `src/data/site.js:19`

## Scaling Limits

**Content module as the backend:**
- Current capacity: 7 posts, one array, manual edits
- Limit: fine for zine-sized output; the declared plan is to swap in a Substack feed (`src/data/site.js:4-8`) — beyond that, a git-based CMS was discussed with the owner (2026-12-12) but not decided
- Scaling path: real Substack endpoint first (flags already exist); git-based CMS only if owner wants in-repo editing

## Dependencies at Risk

**None.** Single dependency (`astro ^7.5.0`), actively maintained, static-output only — low migration risk.

## Missing Critical Features

**Real channels pending (all content is labeled sample):**
- Problem: no real Substack (`substackReal: false`, `src/data/site.js:15`), no real contact email (`emailReal: false`, `:18`), no published editions ("edições — em breve", `src/pages/index.astro:98-104`, `src/pages/publicacoes.astro:40-46`)
- Blocks: the site's stated success condition ("leaves knowing where to subscribe", `PRODUCT.md`) — subscription currently points at a sample endpoint

**No automated verification in CI:**
- Problem: `.github/workflows/deploy.yml` builds and deploys but runs no `astro check`, no tests, no link check
- Blocks: regressions in templates/CSS ship silently between owner review rounds

## Test Coverage Gaps

**All rendering paths:**
- What's not tested: any page render, the reader routing (`getStaticPaths`), feed splitting, countdown math, focus-trap behavior
- Files: everything (no test files exist)
- Risk: a template edit can break a route or a11y behavior unnoticed until an owner comment round
- Priority: Medium (site is small and visually reviewed, but owner rounds are the only regression net)

## Hygiene (minor)

- **Unused images:** `src/assets/img/cruzesousa.jpg`, `dawn.jpg`, `hilda.jpg` — zero references in `src/` (verified by grep)
- **Unused fonts:** Bebas Neue woff2s shipped in `src/styles/fonts/` and duplicated in root `assets/fonts/` (nothing imports either copy beyond the Arimo/Archivo Black `@font-face` rules in `src/styles/gazeta.css:8-36`); root `assets/fonts/` is fully orphaned
- **Build cache inside source tree:** `src/assets/img/node_modules/.astro/vite-sync/` — tooling artifact (gitignored, harmless, deletable)
- **README.md is the untouched Astro starter** — no project-specific info; `AGENTS.md` + `PRODUCT.md` carry the real context
- **Footer year is build-time:** `new Date().getFullYear()` at `src/layouts/Gazeta.astro:4,83` — goes stale across a year boundary until the next deploy

## Data Spot-Check (content files)

`src/data/site.js` reviewed 2026-12-12 for defects:
- Post numbering 007→001 contiguous, no gaps/duplicates ✓
- All post dates in the past relative to analysis date (latest 04 dez 2026) ✓
- No null/missing optional fields inconsistent with page usage (`lead` only on 007, `dest` on 007/006) ✓
- Sample labels present on every placeholder value (substack, email, picks, form) ✓
- One orphaned field: `dest` (`src/data/site.js:40,57`) — its UI (destaque chip) was removed in commit 8b16181; no page reads `dest` anymore (verified by grep). Keep or remove when the content model is revisited.

---

*Concerns audit: 2026-12-12*
