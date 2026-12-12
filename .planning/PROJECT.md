# Aurora Coletivo — aurora-violeta

## What This Is

The institutional site of Aurora Coletivo — an anonymous, digital-first experimentalist, arqueo-futurist art collective (no physical identity, no "sede"). Exactly three pages: home (manifesto/identity surface), publicações (in-site reading of the group's writing, Substack as subscription channel), contato (email only). Readers are Brazilian art/literature people arriving from links; success = a visitor understands the collective's temperament in under a minute and leaves knowing where to subscribe.

## Core Value

A publication-as-institution façade that can be populated with real Substack content and a real contact channel **without changing its design, layout, or reading experience** — print discipline (one ink on cream paper), cold/technical/cryptic voice, zero marketing.

## Requirements

### Validated

<!-- Shipped and confirmed valuable — inferred from the codebase map (2026-12-12). -->

- ✓ 3-page static site live on GitHub Pages at base `/aurora-violeta/` (Astro 7, single dependency) — existing
- ✓ In-site reader: one route per post via `getStaticPaths`, prev/next navigation, honest amostra disclaimers (`src/pages/publicacoes/[slug].astro`) — existing
- ✓ Single swap-point content module: all sample values in `src/data/site.js` with `substackReal`/`emailReal` flags and `[amostra]` labels — existing
- ✓ Locked print-discipline design system: single ink `#200069` on cream `#fff8f7`, amber-only highlights, SVG print-fx filters, token-driven (`src/styles/gazeta.css`) — existing
- ✓ Accessibility pass: `prefers-reduced-motion` guards, focus-trapped mobile nav, marquee/rotator pause controls, aria-live form notes, AA contrast — existing
- ✓ Build + deploy pipeline: `astro build` → `.github/workflows/deploy.yml` → GitHub Pages — existing

### Active

<!-- Current scope. Building toward these. -->

- [ ] Replace sample channel values with the real Substack endpoint and real contact email (owner-supplied), flipping the existing flags — the site's stated swap path
- [ ] Replace sample posts with real published writing (or a build-time Substack feed) without touching the design
- [ ] Fix the consistency defects in the codebase map (hardcoded issue numbers, duplicated email, mismatched X stamp, dead assets/code) so the data model tells one true story
- [ ] Pass a production gate (build, crawl, a11y, visual review at 1440×900 + 390×844) and re-map the codebase after out-of-GSD edits

### Out of Scope

- CMS / editorial backend — owner raised a git-based CMS (Keystatic/Decap/Sveltia) on 2026-12-12 but made no decision; constraints recorded (GitHub + free + no DB); revisit via Key Decisions before any build
- Magazine editions — "edições" section stays an explicit coming-soon state until the digital magazine exists (`src/pages/index.astro:98-104`)
- Backend / database / server — static-only is an owner constraint ("maintain everything simple"); any dynamic feature needs an explicit owner decision
- i18n / language switcher — Portuguese (BR) only
- Marketing, analytics, trackers, corporate framing — "we are not selling anything… 0 marketing"; portfolio/startup-landing patterns violate the positioning

## Context

- **Codebase state (map 2026-12-12):** ~1,000 lines across 5 routes + 1 layout + 1 data module + 1 stylesheet. No tests, no CI checks beyond the deploy build. Full picture in `.planning/codebase/` (STACK, INTEGRATIONS, ARCHITECTURE, STRUCTURE, CONVENTIONS, TESTING, CONCERNS).
- **Everything user-facing is sample:** Substack URL, email, 7 posts, picks, references — all labeled AMOSTRA and swapped via `src/data/site.js` (`docs/ensaio.md` holds the owner's real essay, the editorial voice source).
- **Owner-bound brand rules (PRODUCT.md, 2026-12-11 round):** anonymous + digital-first, no "sede", no print-gazette props; banned words "prancha", "gazeta", "cavaleiros do sol"; voice cold/digital/technical/cryptic; times always BRT (turno 03:00 / publicação 05:00).
- **Owner iterates outside GSD:** UI changes arrive via in-app browser comment rounds and direct edits; a codebase re-map is expected after those rounds (recorded as a roadmap phase).
- **Siblings:** `website aurora` (onboarded separately, own roadmap), `test`/aurora-nocturno and `test3`/aurora-categoria are published style variants — this repo is the live aurora-violeta.
- **Known defects:** catalogued with file:line in `.planning/codebase/CONCERNS.md` (hardcoded "nº 007" ×3, email duplication, X-stamp mismatch, dead images/fonts, orphaned `dest` field, starter README).

## Constraints

- **Tech stack**: Astro 7 static output only, zero client framework — owner simplicity constraint + GitHub Pages hosting
- **Platform**: GitHub Pages project site, base path `/aurora-violeta/` hardcoded in `astro.config.mjs`; owner mentioned GitHub + Vercel as the CMS-era infra (2026-12-12) — current deploy stays Pages
- **Brand**: owner round 2026-12-11 is binding (see Context); design system is locked — work is data/wiring/verification, never new visual direction
- **Language**: pt-BR only
- **Content**: no real Substack/email/editions exist yet — all such content ships as labeled sample until the owner provides real values
- **Budget**: free infrastructure only (no paid hosting, no DB)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Single swap-point content module (`src/data/site.js`) with real-flags | Owner's "backend principle": pages never change when content goes real | ✓ Good |
| Design system locked to owner world model (single ink, amber-only highlights, print-fx) | Binding owner round 2026-12-11 | ✓ Good |
| Samples labeled `[amostra]` and disclaimed in-page instead of faking real channels | Honest states; no tracker, no fake success | ✓ Good |
| CMS choice (git-based Keystatic/Decap/Sveltia vs headless WordPress) | Constraints: GitHub + totally free + no DB + minimum infrastructure; owner asked 2026-12-12, no decision yet | — Pending |
| Hosting platform for the CMS era (Pages vs Vercel) | Owner mentioned "github, and vercel for publication" 2026-12-12; current site deploys to Pages | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-12-12 after initialization*