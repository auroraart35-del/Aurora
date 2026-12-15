---
gsd_state_version: "1.0"
current_phase: 03
current_phase_name: 3 Production gate & re-map
status: re-synced; re-map done; visual gate pending owner review
stopped_at: "2026-12-14: Re-intel sequence complete through docs — codebase map, graph, 7 project docs regenerated @ 457ca1c; STATE/ROADMAP re-baselined. Next: Phase 3 visual gate (1440x900 + 390x844) + Phase 1 residuals. Build green (12 HTML + rss.xml, 1.9s)."
last_updated: "2026-12-14T02:32:47.783Z"
last_activity: 2026-12-14
state_head: 457ca1cd6e789db0f8697f54e480e2af15b26d14
progress:
  total_phases: 3
  completed_phases: 2
  total_plans: 2
  completed_plans: 2
  percent: 33
---

# Project State

Re-baselined 2026-12-14 from the code at HEAD `457ca1c` (76 commits since the previous baseline `a439090`).

**Delta folded 2026-12-14 (owner wave `0f8b154..07786d5`, 7 commits):** retro SFX module `src/scripts/retro-audio.js` (75 lines, Web Audio) + floating SFX button removed; og/twitter preview meta with `public/og-aurora.png` default cover; authorship set (Aurora Coletivo / Anônimo); real indicacoes authors; **Pages CMS first save `8f17601` rewrote `.pages.yml` and deleted the un-modeled `actions:` block — the zerar-contador CMS button is gone, the workflow is now dispatched manually** (the seed-keys risk, realized). Gazeta.astro 913→925 lines; 21 doc patches re-measured to the new line map; build re-verified green (12 pages, 1.80s).

**Delta 2 (ensaios wave `831b6ba..457ca1c`):** +3 ensaios (Wagner/feiticeiro, egregora, indesejaveis) → 7 entradas; +6 imagens → uploads 52 files/10.3 MB; build 15 pages (14 rotas + 404), dist ~97 MB; docs re-measured (21 patches).
All counts below were measured on disk, not inherited from the previous STATE.md.

## Project Reference

See: .planning/PROJECT.md (re-baselined 2026-12-13; drift sweep pending)

**Core value:** A publication-as-institution façade populated with real Substack content and a real
contact channel, without changing its design, layout, or reading experience.
**Current focus:** Phase 3 visual gate (owner review) + Phase 1 residuals. The re-map half of Phase 3
is complete.

## Measured Baseline (2026-12-14)

| Metric | Value |
|---|---|
| HEAD | `457ca1c` (main == origin/main) |
| Commits since previous baseline `a439090` | 76 |
| Build | `npm run build` green — 12 HTML + `dist/rss.xml`, 1.9 s |
| `dist/` size | ~98 MB (`_astro/` 11 files, ~930 KB) |
| Routes | 9 `.astro` pages + `rss.xml.js` endpoint |
| Data layer | 12 JSON stores + `site.js` + `ensaios.js` |
| Ensaios | 4 `.md` in `src/content/ensaios` (Zod schema, `body` rich-text) |
| Radio | 144 tracks = 23 local MP3 (`public/audio/`, 85 MB) + 121 R2 URLs |
| Uploads | 46 files (`public/uploads`, 9.6 MB) |
| Shell / styles | `Gazeta.astro` 913 lines; `gazeta.css` 767 lines |
| CMS | `.pages.yml` 277 lines, 10 collections (`body` type `rich-text` — `markdown` does not exist) |
| Workflows | 3 (`deploy.yml` cron `17 */6 * * *`, `arquivar-indicacoes.yml` cron `0 8 * * 1`, `zerar-contador.yml` dispatch-only) |
| Hosts | Vercel primary `https://www.ligaurora.com.br` (base `/`) + GitHub Pages via `public/CNAME` (same root, no `/Aurora/` prefix — deleted in `2ff2087`) |
| Codebase map | `.planning/codebase/` 7 docs, stamped `3af28a7` (2026-12-14) |
| Knowledge graph | `.planning/graphs/graph.json` — 615 nodes / 693 edges / 45 communities (created 2026-12-14, `auto_update: false`) |
| Project docs | 7 files regenerated 2026-12-14 (README, ARCHITECTURE, CONFIGURATION, DEPLOYMENT, DEVELOPMENT, GETTING-STARTED, TESTING) |

## Current Position

Phase: 03 (Production gate & re-map) — re-map half DONE; gate half: build + link crawl + deploy
verification DONE (measured, recorded in docs/TESTING.md); visual review (1440×900 and 390×844)
pending owner pass.
Status: Phase 1 open (residuals), Phase 2 done by owner out-of-GSD, Phase 3 in progress.
Last activity: 2026-12-14
Next action: owner visual pass over every route including radio and footer surfaces, then Phase 1
residuals (tag/kws/dest on the amostras fallback in `src/data/site.js`).

Progress: [███░░░░░░░] 33% (Phases 2, 3 re-map done; Phases 1, 3-gate open)

## Performance Metrics

**Velocity:**
- This run: re-intel only — no `src/` changes; map (4 mapper passes), graph, 7 docs (6 writers + verifier),
  planning files re-baselined. Build re-verified green at `457ca1c`.

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1. Data & coherence hygiene (01-01, 01-02) | 2 | 2 | done 2026-12-12 (carry superseded; residuals re-scoped) |
| 2. Real channels & content | — | done by owner | - |
| 3. Production gate & re-map | 0 | re-map DONE 2026-12-14; gate partial | - |

## Accumulated Context

### Decisions

- **Re-intel order after out-of-band work (2026-12-13, owner):** map → graph → docs → health →
  learnings → progress, unattended, one writer per turn on the local model.
- **Base-path ground truth (commit `2ff2087`):** `ASTRO_BASE=/Aurora/` was deleted; `astro.config.mjs`
  sets only `site: https://www.ligaurora.com.br`; the Pages artifact ships `public/CNAME`, so Pages
  serves the custom domain at the root like Vercel. All docs corrected to this; any surviving
  `/Aurora/` claim in older artifacts is obsolete.
- **Phase 4 dropped (owner, 2026-12-13):** Sveltia-era editorial CMS nuked; Pages CMS stays for site
  editing; articles remain Substack + CI RSS-pulled.
- **Full editing capacity via Pages CMS (owner, 2026-12-13, quick 261213-60f):** site config,
  sobre+manifesto, muertos, autores, contato editable via `type: file` collections; `radio.json`
  editing deferred pending form-UX decision.
- **Pages CMS has no `markdown` body type (commit `e7b2ce0`):** ensaios `body` must be `rich-text`;
  declaring `markdown` collapses the whole `.pages.yml` config.
- **Owner's newer src versions win (alignment PR #2, 2026-12-13):** Phase 1 hygiene edits to
  site.js/Gazeta.astro/index/contato/publicacoes superseded, not re-applied; Phase 1 re-scoped to
  residuals.
- **Dark mode = OS-driven default + footer toggle (owner, 2026-12-13, quick 261213-8je):** ground
  `#120033`, ink `#edebe7`; three-state auto/claro/escuro cycle persisted in `localStorage.aurora_tema`;
  head bootstrap, no flash; light invariant.
- **The design surface is owner-driven;** GSD work is data/wiring/verification, never new visual
  direction.

### Pending Todos

- Phase 3: visual gate 1440×900 + 390×844 on every route incl. radio/footer (build, crawl, deploy
  checks already measured and recorded in docs/TESTING.md).
- Phase 1 residuals: `tag`/`kws`/`dest` keys on the amostras fallback in `src/data/site.js`.
- `radio.json` (144 entries) not CMS-editable yet — owner decision on form UX + R2 upload workflow.
- Knowledge graph snapshot is 2 commits behind HEAD (`auto_update: false`) — refresh before next phase.

### Blockers/Concerns

None open. (No automated test suite — build + content-schema gates + manual visual review remain the
verification net, recorded in docs/TESTING.md.)

### Quick Tasks Completed

| # | Description | Date | Commit | Directory |
|---|-------------|------|--------|-----------|
| 261213-60f | Full CMS editing capacity: site config, sobre+manifesto, muertos, autores, contato editable via Pages CMS; articles stay Substack+CI; `rich-text` body rule (`e7b2ce0`) | 2026-12-13 | ead1413 | [261213-60f-the-pages-cms-doesnt-have-all-we-need-i-](./quick/261213-60f-the-pages-cms-doesnt-have-all-we-need-i-/) |
| 261213-8je | Dark mode noturno via prefers-color-scheme (#120033/#edebe7, light invariante) + toggle manual no rodapé (auto/claro/escuro, localStorage, no-flash); LIVE GH Pages + Vercel; follow-ups `cb6b174` (drop auto → claro/escuro cycle) + `b417922` (footer stack) | 2026-12-13 | 45b1135 | [261213-8je-make-a-dark-mode-for-the-website-use-imp](./quick/261213-8je-make-a-dark-mode-for-the-website-use-imp/) |

## Deferred Items

| Category | Item | Status | Deferred At | Milestone |
|----------|------|--------|-------------|-----------|
| CMS | Editorial CMS (Sveltia / Pages extension) | Sveltia phase dropped 2026-12-13; Pages CMS extended to full site editing same day (quick 261213-60f); radio.json editing deferred | 2026-12-13 | — |
| Editions | magazine editions section content | Coming-soon state (`edicoes_lista.json` = `[]`) | 2026-12-12 | v2 |
| Subscribe | real form/embed backend | Substack link is the real channel now | 2026-12-12 | v2 |
| Theme | dark favicon/botao-aurora variants (night tab bar) | manual toggle SHIPPED; favicon variants remain — external SVGs, need `<link media>` | 2026-12-13 | — |

## Session Continuity

Last session: 2026-12-14T02:20:00Z
Stopped at: Re-intel complete through docs + planning re-baseline; next is the Phase 3 visual gate + Phase 1 residuals.
Resume file: .planning/ROADMAP.md
