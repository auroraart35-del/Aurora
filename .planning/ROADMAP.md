# Roadmap: Aurora

## Overview

**Re-baseline #2 (2026-12-13).** The tree moved twice since the 2026-12-12 re-baseline. First, the
alignment PRs (merged #1, #2) kept the owner's newer src versions — the local Phase 1 hygiene edits
to `site.js` / `Gazeta.astro` / `index` / `contato` / `publicacoes` were superseded and NOT re-applied.
Second, an out-of-GSD feature wave landed on main without planning records (commits by "Claude"/
"Aurora"): Radio Aurora, the Anos2000 footer, the ring cursor, and the Amazon authors band. The old
Phase 4 (editorial CMS, Sveltia) is **dropped by owner decision** — Pages CMS stays live for weekly
picks only; no editorial-CMS build is planned and its planning directory has been deleted. This
roadmap is verified against HEAD `a439090` (origin/main); `npm run build` green (6 pages).

**Re-sync #3 (2026-12-14).** The out-of-GSD window closed at 128 commits / 190 files; baseline moved
to HEAD `37ffb1b` (76 commits past `a439090`). The re-intel pass regenerated every derived artifact:
`.planning/codebase/` re-mapped (stamped `3af28a7`), knowledge graph created (`.planning/graphs/`,
615 nodes / 693 edges / 45 communities), all 7 project docs rewritten against HEAD, STATE.md and
state.json re-baselined. Base-path truth: `ASTRO_BASE=/Aurora/` was deleted in `2ff2087` — the Pages
artifact ships `public/CNAME` (`www.ligaurora.com.br`), so Pages serves the custom domain at the root
exactly like Vercel. Build is green at **12 HTML + rss.xml** (the "6 pages" line above is historical).
Phase 3's re-map half is now **complete**; its gate half: build, internal-link crawl and live-deploy
verification measured and recorded in docs/TESTING.md — visual review (1440×900 + 390×844) is the
open owner item.

## Reality check (what is shipped at a439090)

- **Real Substack feed:** `src/data/substack.json` (2 real posts; CI-ingested every 6 h by
  `scripts/substack.mjs` in `deploy.yml`); `substackReal` derives true; the 7 `amostras` in `site.js`
  are fallback-only when the feed is empty.
- **Radio Aurora:** persistent footer player in `Gazeta.astro` (`transition:persist`), 99 tracks in
  `src/data/radio.json` served from `public/audio/`, prev/next/volume controls, loops across page
  transitions.
- **Anos2000 footer:** `src/components/Anos2000.astro` — 88×31 button, visitor counter (third-party
  abacus endpoint, only counts on the custom-domain hostname), badges, "melhor visualizado em 125%".
- **Ring cursor:** `src/components/Cursor.astro` — hover labels (ouvir/abrir/ler), fine-pointer only,
  reduced-motion aware, persists across transitions.
- **Autores band:** `src/data/autores.json` — 29 authors with Amazon links on the home page.
- **Weekly picks via Pages CMS:** `.pages.yml` → `src/data/indicacoes.json` (semana 001 live) +
  `public/uploads` media; owner edits via the hosted admin. No `/admin` route, no Sveltia.
- **Real contact email:** hardcoded `orgaoaurora@gmail.com` in `contato.astro`; `site.js` still
  carries the dead placeholder address + `emailReal: false` that nothing consumes.
- **Derived issue numbers** (`nº {destaque.numero}` — no literals remain); tag system removed;
  reader countdown + closing line removed; dead images/fonts removed (carry `3013458`).
- **Design surface is owner-driven:** the retro-2000 footer, radio and cursor arrived out-of-GSD;
  GSD work still must not invent visual direction without owner go-ahead.

## Phases

- [ ] **Phase 1: Hygiene residuals (re-scoped)** — only what survived the carry: dead config in
  `site.js` (`emailReal`, `protocolo`, placeholder email, `tag`/`kws`/`dest` on the amostras
  fallback), hardcoded Substack URLs in `index.astro` (route through `site.substack`), and wiring
  `contato.astro` to `site.email`. Issue-number derivation and asset removal already landed.
  Zero visual change; small.
- [x] **Phase 2: Real channels & content** — **DONE by owner out-of-GSD** (real Substack feed + real
  email are live). Retained as a record; no execution needed.
- [ ] **Phase 3: Production gate & re-map** — **re-map DONE 2026-12-14** (map stamped `3af28a7`,
  graph created, 7 docs regenerated @ `37ffb1b`). Gate: build / internal-link crawl / live-deploy
  verification DONE (measured, recorded in docs/TESTING.md). Remaining: a11y + visual review
  (1440×900 + 390×844) on every route including the radio and footer surfaces — owner pass.

### Dropped (2026-12-13)

- **Editorial CMS (ex-Phase 4, Sveltia → Pages CMS repurpose):** phase directory
  `phases/04-4-editorial-cms-sveltia/` deleted; owner decision — Pages CMS stays for weekly picks
  only; no editorial-CMS build is planned. Sveltia/Keystatic/Decap are out of scope
  (see REQUIREMENTS.md → Out of Scope).

## Progress

**Execution Order:** 1 → 3. Phase 2 is done. Phase 4 dropped.

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Hygiene residuals (re-scoped) | 0/TBD | Open — carry superseded the original execution; residuals listed above | - |
| 2. Real channels & content | — | Done by owner (out-of-GSD) | 2026-12-12 |
| 3. Production gate & re-map | 0/1 | In progress — re-map DONE 2026-12-14; build/crawl/deploy checks measured; visual review open | - |