# Aurora

## What This Is

The institutional site of Aurora Coletivo — an anonymous, digital-first experimentalist, arqueo-futurist art collective (no physical identity, no "sede"). Exactly three pages: home (manifesto/identity surface), publicações (in-site reading of the group's writing, Substack as subscription channel), contato (email only). Readers are Brazilian art/literature people arriving from links; success = a visitor understands the collective's temperament in under a minute and leaves knowing where to subscribe.

## Core Value

A publication-as-institution façade that can be populated with real Substack content and a real contact channel **without changing its design, layout, or reading experience** — print discipline (one ink on cream paper), cold/technical/cryptic voice, zero marketing.

## Requirements

### Validated

<!-- Shipped and confirmed valuable — inferred from the codebase map (2026-12-12). -->

- ✓ 3-page static site live on GitHub Pages at base `/Aurora/` (Astro 7, single dependency) — existing
- ✓ In-site reader: one route per post via `getStaticPaths`, prev/next navigation, honest amostra disclaimers (`src/pages/publicacoes/[slug].astro`) — existing
- ✓ Single swap-point content module: all sample values in `src/data/site.js` with `substackReal`/`emailReal` flags and `[amostra]` labels — existing
- ✓ Locked print-discipline design system: single ink `#200069` on cream `#fff8f7`, amber-only highlights, SVG print-fx filters, token-driven (`src/styles/gazeta.css`) — existing
- ✓ Accessibility pass: `prefers-reduced-motion` guards, focus-trapped mobile nav, marquee/rotator pause controls, aria-live form notes, AA contrast — existing
- ✓ Build + deploy pipeline: `astro build` → `.github/workflows/deploy.yml` → GitHub Pages — existing

### Active

<!-- Current scope. Building toward these. -->

- [x] Replace sample channel values with the real Substack endpoint and real contact email — done by owner (real Substack feed + `orgaoaurora@gmail.com` live); residual dead config in `site.js` pending (Phase 1 re-scoped)
- [x] Replace sample posts with real published writing — done by owner (CI-ingested Substack feed replaces the sample `posts`)
- [ ] Fix the consistency defects in the codebase map so the data model tells one true story — partially landed: issue numbers derived, dead assets removed; the src-side hygiene was superseded by the owner's newer versions in the alignment carry (dead fields, hardcoded URLs, sample-form notes remain — Phase 1 re-scoped)
- [ ] Pass a production gate (build, crawl, a11y, visual review at 1440×900 + 390×844) — re-map stale again after the out-of-GSD feature wave; gate + re-map pending (Phase 3)

### Out of Scope

- Editorial CMS — dropped by owner 2026-12-13: Pages CMS is live for weekly picks only (`.pages.yml`); the Sveltia/Keystatic/Decap plans were nuked; no admin panel or editorial-CMS build is planned
- Magazine editions — "edições" section stays an explicit coming-soon state until the digital magazine exists (`src/pages/index.astro:98-104`)
- Backend / database / server — static-only is an owner constraint ("maintain everything simple"); any dynamic feature needs an explicit owner decision
- i18n / language switcher — Portuguese (BR) only
- Marketing, analytics, trackers, corporate framing — "we are not selling anything… 0 marketing"; portfolio/startup-landing patterns violate the positioning

## Context

- **Codebase state (2026-12-13):** 5 routes + 1 layout + 2 components (Anos2000 footer, Cursor ring) + 5 data modules (`site.js`, `substack.json`, `indicacoes.json`, `radio.json`, `autores.json`) + 1 stylesheet. Out-of-GSD feature wave: Radio Aurora (99 tracks, persistent footer player), Anos2000 footer (88×31 button, third-party visitor counter), ring cursor, Amazon authors band. No tests, no CI checks beyond the deploy build. `.planning/codebase/` predates this wave and needs a re-map (Phase 3).
- **Content is now real:** the Substack feed (CI-ingested to `src/data/substack.json`) drives the archive/reader, the contact email is real (`orgaoaurora@gmail.com`), and weekly picks are CMS-managed (`.pages.yml`). The 7 `amostras` in `src/data/site.js` remain only as a fallback for an empty feed. `docs/ensaio.md` holds the owner's real essay, the editorial voice source.
- **Owner-bound brand rules (PRODUCT.md, 2026-12-11 round):** anonymous + digital-first, no "sede", no print-gazette props; banned words "prancha", "gazeta", "cavaleiros do sol"; voice cold/digital/technical/cryptic; times always BRT (turno 03:00 / publicação 05:00).
- **Owner iterates outside GSD:** UI changes arrive via in-app browser comment rounds and direct edits; a codebase re-map is expected after those rounds (recorded as a roadmap phase). The 2026-12-12/13 feature wave (radio/Anos2000/cursor/autores) shipped without planning records — the re-map must catch up.
- **Siblings:** `website aurora` (onboarded separately, own roadmap), `test`/aurora-nocturno and `test3`/aurora-categoria are published style variants — this repo is the live Aurora.
- **Known defects:** catalogued with file:line in `.planning/codebase/CONCERNS.md` — but the map predates the feature wave; re-check at Phase 3 (issue numbers are now derived, dead assets removed; dead `site.js` config remains).

## Constraints

- **Tech stack**: Astro 7 static output only, zero client framework — owner simplicity constraint + GitHub Pages hosting
- **Platform**: GitHub Pages project site, base path `/Aurora/` (env-driven via `ASTRO_BASE`) in `astro.config.mjs`; owner mentioned GitHub + Vercel as the CMS-era infra (2026-12-12) — current deploy stays Pages
- **Brand**: owner round 2026-12-11 is binding (see Context); the design surface is owner-driven — GSD work is data/wiring/verification, never new visual direction without owner go-ahead
- **Language**: pt-BR only
- **Content**: real Substack feed + real contact email are live (owner-provided); the "edições" section stays a coming-soon state until the digital magazine exists
- **Budget**: free infrastructure only (no paid hosting, no DB)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Single swap-point content module (`src/data/site.js`) with real-flags | Owner's "backend principle": pages never change when content goes real | ✓ Good |
| Design system locked to owner world model (single ink, amber-only highlights, print-fx) | Binding owner round 2026-12-11 | ✓ Good |
| Samples labeled `[amostra]` and disclaimed in-page instead of faking real channels | Honest states; no tracker, no fake success | ✓ Good |
| CMS choice | Owner decision: **Pages CMS** live via `.pages.yml` for weekly picks only; the Sveltia editorial-CMS Phase 4 was dropped 2026-12-13 (nuked) — no editorial-CMS build planned | ✓ Good (scope: weekly picks) |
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
*Last updated: 2026-12-13 — re-baseline #2 (Phase 4 dropped; out-of-GSD feature wave documented)*