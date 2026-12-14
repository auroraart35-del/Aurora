# Aurora — window report for the documentation / re-map agent

**Window:** 2026-12-12 06:00 → 2026-12-13 · **HEAD `d432a9a`** (main == origin/main, working tree clean)
**Volume:** 128 commits, 190 unique files touched. Per-commit file tables: `.planning/aurora_window_2026-12-13.json`
**Produced by:** Hermes (orchestrator + read-only report subagent), 2026-12-13 23:10. No repo file was modified by this report.

## 0. Facts to trust (independently verified)

- `data/`, `.obsidian/`, `.chrome-cdp-profile/`, **`.codebase/` do not exist** in this repo. `.codebase/` has **never** been tracked (`git log --all -- .codebase` = empty) and no `graph.json` exists anywhere in the tree.
- `STATE.md`'s line "Graphify: `.codebase/graphify-out/graph.json` (467 nodes, 1,267 edges, 274 communities, 240 files, 130GB)" **does not describe Aurora** — it came in with the re-baseline/alignment import. Aurora has **no code graph**; treat "re-map" as *create*, not *update*.
- Build: `npm run build` → **12 pages**, green (STATE.md says "6 pages" — stale).
- Live site: https://www.ligaurora.com.br (Vercel base `/`) + GH Pages mirror `/Aurora/`, deployed by `.github/workflows/deploy.yml` on push to main (runs `node scripts/substack.mjs`, cron `17 */6 * * *`). No `gh-pages` branch exists — Pages deploys via `actions/deploy-pages`.
- `public/` 95 MB (audio 85 MB, uploads 9.6 MB) · `src/` 1.2 MB · `.planning/` 286 KB · `docs/` 60 KB.

## 1. Change log by feature area (128 commits)

| Area | Commits | +/- | Planning artifact? |
|---|---|---|---|
| Alignment / planning / docs meta | 9 (`f121daa` `127d9c9` `990496c` `3013458` `e2d84fa` `8ed41d0` `74a7705` `1945308` `d432a9a`) | +6,291 | yes (self) |
| CMS + Substack base | 11 (`ee7912f`, bot `dfe387a` `7f418ad`, CMS content `f50bb4b` `b57be38` `9f44710` `4bce10e` `71f882f` `a840209` `71bf9e7` `83c852d`) | +412 | **no** |
| Owner copy wave (Dec 12 evening) | 25 (`a3b84c2` `c82e4b1` `2c932ea` `65d0b11` `6c87bdc` `f8a4b2a` `a3844d3` `1549684` `6bf3356` `d7ebda2` `d7b7989` `8ce236b` `a897eef` `d968d72` `2215007` `f41caad` `59aa633` `f0d2c5f` `325e1a6` `3f1f5b0` `add5b8f` `da44423` …) | +389/−26 | **no** |
| Radio Aurora (player, 23 MP3, R2 65 tracks, persistence, channel selector) | 25 (`db023d6` `8adac50` `59bc0e1` `ceed5c5` `9fdac59` `b80be91` `0150dce` `9c26833` `4c7326c` `d8a752f` `a618f7c` `abf9824` `ba9bf28` `58e142a` `df55340` `9f56d07` `3b68768` `4150e66` `c05c368` `6f5d8f8` `042ea82` `ad0815f` `5cfa04a` `49427d0` `bb3c580`) | +4,644 | **no** |
| Anos2000 identity (88×31 buttons, Trebuchet/Verdana, ring cursor, autores band, counter key saga) | 16 (`ec897d8` `18e0fbe` `cd869ce` `54868dd` `49c1e3d` `234f074` `a439090` `879e583` `769f8c3` `4b63b8f` `1cd0493` `81d233b` `e2ff50a` `f087ff7` `f3f36f9` `a370b33`) | +649/−19 | **no** |
| Pages CMS full editing (quick `261213-60f`) | 13 (`98356d7` `e0a9a20` `ead1413` documented; `48790cc` `24cb62f` `7924021` `db81e99` `9bba506` `21c1747` `ff5f629` `04eef6e` `8ac6fe4` **`e7b2ce0`** undocumented) | +881/−15 | partial |
| Dark mode (quick `261213-8je`) | 4 (`3893890` `45b1135` documented; **`cb6b174`** toggle drops `auto` → claro/escuro cycle, **`b417922`** footer stack undocumented) | +121 | partial |
| Edições / reader / RSS (`LeitorTools.astro` 317 lines, `rss.xml.js`, acervo filters, dossiês→edicoes, prev/next) | 7 (`ed9e36e` `5d8efa1` `4dcf2a0` `2ff2087` `7a53e22` `bd4ba9f` `2acb7f7`) | +1,609/−144 | **no** |
| Ensaios content (4 posts + covers/body images) | 6 (`bf55cdf` `3db7c91` `fc172fc` `8457c3f` `dd2d1e4` `f8012d7`) | +424, 30 files | **no** |
| Home emblems / canvas (Amanhecer, AustroBoros, dateline→manifesto) | 10 (`3454f97` `6fbd162` `81319fb` `98ceb21` `69e1d1d` `e166821` `d41e225` `722f82a` `6cf14ba` `3a4c5f9`) | +390 | **no** |
| **Mobile-first render fix** | `fdb41dd` + `d432a9a` (22 files) | +148/−34 | yes (`.planning/debug/resolved/mobile-safari-blank-render.md`) |

**Coverage:** only **17 of 128** commits are mentioned in `.planning/` (9 planning self-commits + 8 with hash mentions). **111 have no planning artifact.**

### Mobile fix (verified live, byte-level)
WebKit `startViewTransition` guard in `Gazeta.astro` head (`is:inline`, before the router module) + `<ClientRouter fallback="swap" />`; `.layer-wrap` `print-fx` filter disabled under `(pointer: coarse), (max-width: 680px)`; footer inline filter removed; 400 KB per-image cap via `scripts/optimize-images.mjs` + `scripts/md-img-lazy.mjs`; lazy/decoding/width/height on heroes, covers and all markdown body images.
Verified on production: 12/12 pages ship the guard before the router chunk with `fallback="swap"`; all 4 articles server-render prose (98/28/11/14 `<p>`); 32 unique `/uploads` refs → 0 non-200; served heroes byte-match dist (`metodo` 259,495 · `press` 234,768 · `rio-night` 332,492). Per-page image payload: index 5,096→927 KB · publicacoes 3,227→255 KB · contato 3,594→326 KB · china article 4,095→1,937 KB. `_astro` JS+CSS 9,830→929 KB.

## 2. Refs, stash, untracked

- `backup/pre-align-20261212` — 14 commits ahead; diff vs main 158 files +3,707/−7,089; holds Phase-1 execution (`91fcd7b`) and the deliberately-deleted Phase-4 Sveltia plans. Superseded → deletable after owner confirmation.
- `backup/pre-align-20261213` — 2 commits ahead (`7405307` `2e6d3d6`), pre-rebase twins of `127d9c9`/`990496c`, content on main → deletable.
- `fix/pages-cms-ensaios-body-type` (`244653a`, upstream gone) — patch-id identical to `e7b2ce0`, already in main → deletable.
- `stash@{0}` "pre-align worktree 20261213" — inspect before dropping.
- `.gitignore` covers: `dist`, `.astro`, `node_modules`, logs, `.env`, `shots/`, `.wrangler/`, `.planning/tmp`, `.planning/research/.cache`, `audios_temp/`, `scripts/*.ps1|*.cjs`. Nothing untracked today.

## 3. Staleness inventory

| Artifact | Last content | What it no longer matches | Severity |
|---|---|---|---|
| `.planning/STATE.md` | 2026-12-13 06:36, head `45b1135` | 46 commits newer; "6 pages" vs 12; missing edicoes/RSS/LeitorTools, ensaios, Amanhecer, AustroBoros, `cb6b174`, `e7b2ce0`, mobile rules; bogus graphify line | **stale** |
| `.planning/ROADMAP.md` | verified vs `a439090` (Dec 13 02:23) | 73 commits newer; Phase 03 status unverified against them | **stale** |
| `.planning/REQUIREMENTS.md` | 2026-12-12 re-baseline | no reqs for edicoes, RSS, acervo, ensaios collection, mobile perf/image cap | partially stale |
| `.planning/PROJECT.md` | `3013458` | canvas/emblems/ensaios surfaces absent | partially stale |
| `.planning/codebase/*` (7 files, Dec 13 01:39–04:11) | map vs `a439090` | zero mentions of Amanhecer, AustroBoros, LeitorTools, Cursor, Anos2000, edicoes, ensaios, acervo, `aurora_tema`, `#120033`, rich-text CMS rule, new `scripts/`; lists removed `Issues.astro`, `Subscribe.astro`, root `assets/fonts/`, arimo/bebas woff2, `cruzesousa/dawn/hilda.jpg` | **stale** |
| `docs/ARCHITECTURE, CONFIGURATION, DEPLOYMENT, DEVELOPMENT, GETTING-STARTED, TESTING` | `3013458` (79 commits ago) | same omissions; references `__tests__/`, `tests/`, `critique/`, `live/`, `.impeccable/live/` and ~19 paths that no longer exist | **stale** |
| `docs/ensaio.md` | `6e9638f` (Dec 11) | editorial text, current | current |
| `.codebase/graphify-out/graph.json` | — | never existed | **missing** |

Verified: 453 file/dir references in `docs/` + `.planning/codebase/` checked against disk → **19 point at paths that no longer exist**.

## 4. Gap list for the next agent (priority order)

**(a) `.planning/`** — regenerate `STATE.md` (head `d432a9a`, 12 pages, 46 commits since its head; delete the inherited graphify line); ROADMAP reality-check past `a439090` (73 commits); REQUIREMENTS coverage for ensaios collection + RSS + edicoes + acervo + mobile perf cap; SUMMARY addenda for quick `261213-60f` (7 undocumented CMS commits incl. the **rich-text** rule `e7b2ce0`) and quick `261213-8je` (`cb6b174`, `b417922`).
**(b) `docs/`** — regenerate the 7-doc set against HEAD; add theme tokens + toggle + `aurora_tema`, the 5 interactive components, edicoes/ensaios collections, RSS route, Pages CMS collections + rich-text field rule, the 400 KB image-cap scripts, CNAME/domain facts, backup-branch/stash hygiene.
**(c) code map** — create the graphify map (none exists) and refresh `.planning/codebase/` (15 `.astro` files, 4 scripts, 13 data files, 4 ensaios posts).
**(d) skills** — Pages CMS field-type pitfall (`markdown` invalid → whole-config validation failure), WebKit `startViewTransition` guard pattern, abacus counter key saga.

## 5. Suggested GSD sequence for the remap

A `/gsd-map-codebase` → `/gsd-graphify` (create) → `/gsd-docs-update` → `/gsd-health` → `/gsd-extract-learnings` → `/gsd-progress` (recompute) → `/gsd-audit-milestone`
B `/gsd-discuss-phase` → `/gsd-plan-phase` (Phase 03: production gate & re-map) → `/gsd-execute-phase` → `/gsd-verify-work`
C `/gsd-complete-milestone` → `/gsd-milestone-summary` → `/gsd-cleanup` (phase dirs + the 3 deletable refs)
Skip `/gsd-new-project`, `/gsd-new-milestone` — re-sync, not a fresh start.
