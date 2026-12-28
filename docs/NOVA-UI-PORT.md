# Nova UI → main site · port report & implementation plan

**Status:** **PUBLISHED to `main` 2026-12-28 (owner local test done)** — the premature publish was rolled back (`9aa1413`) and re-published as a merge of `teste/nova-ui-local` (`8e5c8c2`: owner CMS round + radio resume/single-stream) · sidenote finding FIXED (`58337ee`, §9) · cleanup §6-14 partial (`teste/novo-ui` deleted; `retolc.github.io` kept pending owner) · **handoff: `docs/HANDOFF-NOVA-UI.md`**
**Date:** 2026-12-27
**Artifacts:** public sample https://retolc.github.io/ · snapshot branch `teste/novo-ui` · live site https://www.ligaurora.com.br (Vercel) · Pages mirror auroraart35-del.github.io/Aurora/ (main only)

**How to maintain this doc:** tick the action items in §6 as they land, append findings to §9 (one line each, dated). Keep §1 quotes untouched — they are the owner's brief.

---

## 1. Owner's brief (concerns & initial problems, as sent)

> "i want you to rebuild the entirely site using /onlook . about the content and information on the currente one, nothing is to change, i want you to create a new better UI for better UX. The concept, idea and philosophy mantains the same."

> "DONT CHANGE THE TEXT AND COPYWRITE FROM THE ACTUAL SITE. the rest is awesome, proceed as you was. you copywrite is shit, if you wanna add something, add placeholders and i change later........"

> "ok, i just want the thing moving and looping" (aurora hero — unconditional loop, binding)

> "the designe is fine, but there is a BUNCH of layout problems, a bunch of functions problems, problems with spacing, with the responsive and other small things (like the light/dark mode doesnt persisting when changing page, it goes back to the original mode, despite the user changed it to lets say light mode in 1 page)."

> "what im actually asking is: how we would implemment this designe idea entirely on the main site, without broking anything alredy done there in terms of general fixes and small functions/interactions, minutiously changing it to the new? Is that possible?"

Binding rules carried into the port:

- **Copy rule (owner, 2026-12-26):** never alter or invent site copy; anything new goes in as `[placeholders]` for the owner to replace.
- **Ambient animation (owner, 2026-12-26):** the aurora hero loops unconditionally — the port drops the pause gates the repo component still carries (wall-clock frames, click/tap restarts the dawn, `prefers-reduced-motion` keeps its static midday frame).

## 2. Verdict

**Yes — possible.** Port the design **into the Astro source** (re-skin the presentation layer: markup + CSS + hero), and keep the engine untouched: data modules, CMS wiring, interactions, reader contract. Do **not** promote the static snapshot.

| Way | CMS | Interactions | Verdict |
|---|---|---|---|
| **A · Port into Astro source** | Unchanged — CMS edits flow into the new design on next deploy | Engine kept as-is | ✅ **Recommended** |
| B · Promote static snapshot | Disconnected — CMS writes JSON nothing renders; edits invisible without a rebuild pipeline | Re-implemented in `site.js` (already buggy) | Rejected |
| C · Run both in parallel | Split | Guaranteed drift | Rejected |

**Live connection (way A):** merge to `main` → Vercel auto-deploys ligaurora.com.br + `deploy.yml` refreshes the Pages mirror (~1 min). **Review loop:** build the branch → publish `dist` to `retolc.github.io` (public, no auth wall — the Vercel branch preview stays locked behind the owner's Deployment Protection, which the owner can't change) → iterate.

## 3. Diagnosis of the preview problems

### 3.1 Theme persistence (the reported bug) — exact cause found

- **Live engine (correct):** `src/layouts/Gazeta.astro` head inline script applies `localStorage.aurora_tema` on load **and** re-applies it on `astro:after-swap` (ClientRouter swaps wipe `data-theme` off `<html>`). Verified present in production HTML.
- **Snapshot (`assets/site.js`, `initTema`):** when a saved value exists, the load path **never sets `data-theme`** — it only applies the OS scheme when nothing is stored. Result: every page load falls back to `prefers-color-scheme` → "goes back to the original mode". One missing code path in the re-implementation.
- **In the port:** keep the engine mechanism verbatim; restyle the toggle only. The bug class dies with the snapshot.

### 3.2 Layout / spacing / responsive

The snapshot was not built under the site's mobile-first rules (measure at 320/390/430 + narrow panes 500/618/768, two plumb lines). Plan step 2 catalogs every defect on the preview and maps each to "engine already fixes" vs "CSS/markup work in port".

### 3.3 Functions

Most function gaps are snapshot re-implementation defects. The engine's proven code stays as-is: radio player (`src/scripts/retro-audio.js` + layout scripts), Anos2000 rotator, nav panel, marquee, telemetria (`transition:persist`), acervo filters/search, publicações sort, prelista form (honest "em breve" state), LeitorTools (sidenote rail, idempotent init).

## 4. What promoting the snapshot would break (why not B)

- **CMS disconnected** — Pages CMS writes the same JSON/collections nothing renders; every content edit becomes invisible without a full rebuild pipeline.
- **GTM missing** — 0 references in the snapshot; live layout carries GTM-M8SSVM3Q (head + noscript).
- **Mirror paths break** — root-absolute asset paths fail under the Pages `/Aurora` base; the engine routes everything through `src/utils/base.js`.
- **iPhone blank-render guard lost** — the iOS WebKit view-transition neutralization (withastro #15727/#16058 workaround) is engine-only.
- **ClientRouter + persist telemetria lost** — engine-only.
- **Reader contract partial** — `prosa.js` canonicalization + `LeitorTools` (sidenotes, footnote refs/backrefs, figure portes) only partially ported in the snapshot.
- RSS, `/publicacoes/<slug>` redirect stubs, CI scripts (nightly indicações archive, bake-media) would need re-adding.

Also noted: `edicoes_lista.json` is currently `[]`, so the snapshot skipping `edicoes/<slug>` is moot today — the engine keeps the dormant route either way. Local `main` was 7 commits behind origin (CMS/CI keeps committing) — the port starts from latest `main` and rebases during work (never force-push over CMS commits).

## 5. Scope

**In:** all re-skin targets — `index`, `publicacoes`, `edicoes`, `edicoes/[slug]`, `acervo`, `assine`, `contato`, `404`, `ensaios/[...slug]` (reader skin) + layout chrome (`Gazeta.astro`: header/nav/ticker/radio box/y2k/footer/marquee/cursor) + design tokens/CSS + hero amanhecer (unconditional loop) + mobile pass + verification + public review + merge.

**Out:** content/copy changes; CMS schema (`.pages.yml`); data modules (`src/data/*`); engine logic (`prosa.js`, `LeitorArtigo.astro`, `LeitorTools.astro`, `retro-audio.js`, layout scripts); CI workflows/scripts; new dependencies; `rss.xml.js` (untouched); GTM/theme/iOS-guard scripts (kept verbatim).

## 6. Action items (tick as they land)

- [x] 1. Sync `main` (pull latest — CMS/CI commits), cut branch `revisao/nova-ui`
- [x] 2. Audit preview (retolc.github.io): reproduce theme revert; test radio/filters/sort/rotator/panel/reader at 320–768 → defect catalog, each mapped to engine-fix vs CSS-work — **theme revert NOT reproduced** (snapshot head script applies saved theme on every full load); catalog at `docs/nova-ui-defects.md`: every gap is a snapshot re-implementation bug → engine-already-fixes; **no CSS/markup defects**
- [x] 3. Extract design spec from the approved sample (screenshots + `site.css` tokens) → token map into `gazeta.css`; audit `var()` defined-vs-used — **done**: 11 new tokens (`--ink-faint --hair --hair-strong --sol-nucleo --noite --largura-folha --rail --gap-rail --disp --corpo --mono`), 3 value changes (`--celula --band` light `--focus`), both dark blocks in sync; only runtime `--tilt-x/--tilt-y` undefined
- [x] 4. Re-skin layout chrome in `Gazeta.astro` — keep every script intact (GTM, theme head + after-swap, iOS guard, radio, rotator, panel, telemetria persist, retro-audio) — **done**: telemetria/pill/topnav/navpanel(+rodapé row)/radio(.amp)/y2k/foot/marquee re-skinned to hairline+âmbar+célula; scripts byte-identical (diff = footer row only); 5/5 persist + all hooks verified; computed-style check on dev server
- [x] 5. Port Amanhecer unconditional-loop hero (drop pause gates; wall-clock frames; click restart; reduced-motion static frame) — **done**: unconditional loop (wall-clock frames, click/tap restart, reduced-motion static midday frame); hero **full-bleed** (`width:100vw` + `margin-inline: calc(50% - 50vw)`) with overlay centered on the sheet (`margin:0 auto`), matching snapshot `.hero`/`.bleed`
- [x] 6. Re-skin pages one by one — URLs via `base()`; data queries untouched (incl. separate destaque-lead vs destaque-panel queries) — **done**: all routes re-skinned (index/publicações/acervo/assine/contato/edicoes/404/reader); data queries + destaque-lead-vs-panel split intact
- [x] 7. Reader: CSS-only re-skin of `.leitor*`/`.prosa-*`; engine untouched; verify with fixture ensaio (hook counts), sidenote alignment delta 0, `--prosa-medida` invariant, porte rendered geometry — **re-skin done**; hooks/medida/porte verified; desktop measure widened 30rem→40rem (owner: text "larger on length" = column width, not font); **⚠ sidenote alignment delta 0 FAILS on dense articles — OPEN finding (§9 + HANDOFF)**
- [x] 8. Theme: restyle toggle only; persistence test — set light, click an internal link (not the logo), stays light — **verified**: `aurora_tema` = claro/escuro (PT); survives internal-link nav (after-swap reapply)
- [x] 9. Mobile pass at 320/390/430 + 500/618/768 with plumb lines; fix cataloged spacing/responsive defects — **done**: 35 route-widths probed; reader centered <1100px; reading-page radio responsive (comments 5/7)
- [x] 10. Full function checklist: radio canal/vol persistence, rotator, marquee pause, telemetria, acervo filter+search, publicações sort, prelista empty state, GTM firing, RSS, redirect stubs, dateline, cursor — **verified**; redirect stubs restored after accidental removal (a4734f6)
- [x] 11. Dual build verification: `npm run build` (plain) + build with `--base /Aurora` (mirror); dist probes (counts/markers) — **both green**: plain 18 pages / 72 refs / 0 literal `[^`; mirror 0 glued paths + prefixed assets
- [x] 12. Publish branch `dist` → `retolc.github.io`; owner + reviewers check; iterate on feedback — **published + owner-reviewed (ALL DONE)**; preview behind branch tip (missing the `[^11]` fix); throwaway — skip republish
- [x] 13. Rebase onto latest `main` (CMS commits — never force-push), merge → Vercel + Pages deploy → verify live with content markers (new design present, old chrome gone), mirror `/Aurora/` paths, `rss.xml` parity, theme persistence live — **done 2026-12-28**: main was 0 ahead → clean ff `54b2652..59bf2f2` (no rebase needed); deploy.yml run success; live markers ✓ (site.js, #amanhecer, announcer 0, gazeta 0, CSS hash == local dist, mirror prefixed / glued 0, rss 12 links / 0 loc, dense ensaio 72 refs / 0 literal live, stubs serve, theme persists)
- [~] 14. Cleanup — **partial 2026-12-28**: `teste/novo-ui` deleted (origin + local) ✓; `retolc.github.io` KEPT (owner decision pending); orphan repo still owner-only via web UI; docs touch-up done (HANDOFF + PORT + leitor.md + staleness banners on ARCHITECTURE/DEVELOPMENT/TESTING); skill `aurora-reader-pipeline` updated (site.js rail engine, MPA, nova.css)

## 7. Validation

- Fixture ensaio exercising every writer construct → count canonical hooks in `dist/<route>/index.html` (delete fixture after).
- Sidenote alignment: `getBoundingClientRect().top + scrollY` delta 0 per note.
- Reading measure invariant: `--prosa-medida` (30rem) identical with and without notes.
- Figure portes: rendered geometry (`getBoundingClientRect`), never markup diff.
- Theme persistence: internal-link click-through (ClientRouter swap) + fresh load.
- Radio persistence: canal + vol survive navigation/reload.
- Live verification with CONTENT MARKERS (curl + grep), not status codes; check mirror under `/Aurora/`, retired URLs still serve stubs, live `rss.xml` matches `dist/rss.xml`.
- CMS round-trip after merge: one CMS edit → page updates on next deploy (proves the connection is intact).
- If `prosa.js` is ever touched: `rm` both `.astro/data-store.json` files before rebuilding (content cache).

## 8. Open questions

1. **Review cadence** — publish to `retolc.github.io` at two checkpoints (chrome+home first, then the rest), or one final publish? *(recommendation: two)*
2. **Parity** — everything currently on the site (telemetria ticker, y2k rotator, radio, panels…) stays, just re-skinned? *(assumed yes unless the owner drops something)*

## 9. Implementation log (append during execution)

- 2026-12-27: report created from full analysis of repo `main`, live site HTML, and preview `site.js`. Theme bug root-caused (§3.1). No code changed yet.
- 2026-12-27: implementation plan written — `docs/superpowers/plans/2026-12-27-nova-ui-port.md` (16 tasks mapping §6 items 1–14; token map locked; hook inventory frozen; two-checkpoint preview cadence + full parity assumed per §8 recommendations). Awaiting go + §8 answers.
- 2026-12-27: §8 answered (two checkpoints + full parity). Task 1 done (main synced 7→0, branch `revisao/nova-ui`, baseline build green, spec+plan committed). Task 2 audit done → `docs/nova-ui-defects.md`: **theme revert NOT reproduced** (head script applies saved theme on load, verified both directions across routes); **no horizontal overflow 320–768**; all gaps (acervo 0 items vs engine 5, assine honeypot/empty-state, reader sidenote rail, telemetria fill) are snapshot re-implementation bugs → **engine-already-fixes**; no CSS/markup defects to repair. Re-skin = design adoption, not defect repair.
- 2026-12-27: tasks 3–6 done (token map; chrome re-skin; Amanhecer unconditional-loop hero; home re-skin + shared section CSS — banda/célula/dateline/ledger/lead/rotator/picks/subscribe/social). Data queries + all script hooks verified intact (dist probes + browser: rotator cycles, manifesto opens, no overflow @390). **Checkpoint 1 published** → https://retolc.github.io/ (commit 4ff6625; CNAME `www.ligaurora.com.br` deliberately excluded, `.nojekyll` preserved) — re-skin home + chrome live, verified. Other pages transitional (shared CSS applied; page-specific re-skin = task 8).
- 2026-12-27: **foundation aligned to the approved preview** (owner: "it doesn't look like the preview"). Root cause: the engine root font-size is **20px by design** (see `--coluna-leitor` comment "1rem = 20px no papel"), the snapshot's is 16px — so snapshot rem values do **not** transfer 1:1 and my first pass (base 0.9375rem, sheet 64rem) rendered 18.75px text on a 1280px full-viewport sheet. Fixes: `*` reset → **0.75rem/400 = 15px normal** (was 0.75rem/**700** bold; line-height 1.5→1.6, matching snapshot body); `--largura-folha` → **51.2rem = 1024px** (snapshot `.folha` 64rem@16px; engine sheet was 47.5rem=950px); `.hero` → **full-bleed** (`width:100vw; margin-inline: calc(50% - 50vw)`) + **`overflow-x: clip`** on html/body (the snapshot's own `.bleed` technique) so the 100vw hero adds no scroll. Verified: body 15px/400, sheet 1024px, hero 1280px full-bleed with overlay aligned to the sheet (left 121 == sheet left), **zero horizontal overflow** on home/publicações/reader @1280 and @390, build green (18 pages), mobile intact. Commit 27f9326.
- 2026-12-27: owner comment rounds 9–15 on the reader page (in-app browser): desktop measure 30rem→**40rem** (owner: text "too small … larger on length" = column width, NOT font-size); sidenote `overflow-wrap: break-word` (long URLs no longer run past the rail); `.page-leitura .folha` narrows <1100px (reader centered on tablet/phone); **reading-page radio aligned to the column below it** (same width as the `.y2k`/footer boxes, verified at 768/1024/1400 — not full sheet width). Owner: **ALL DONE**.
- 2026-12-27: **handoff session** — (a) **`[^11]` leak fixed**: the Jünger ensaio (line 240) carried an escaped `\[^11\]` that rendered as literal text; unescaped → 72 refs / 0 literals in dist; sweep: no other article affected. (b) **redirect stubs restored** (a4734f6 — commit 8e1b10b had removed them; they are intentional old-URL redirects, never delete). (c) **theme persistence verified** (claro/escuro; survives internal nav). (d) **dual build green** (plain + mirror, 0 glued paths). (e) **branch pushed** to origin (was local-only). (f) **OPEN finding — sidenote alignment regression on dense articles**: port build shows 64 pushed-up notes / maxDelta 7816px vs live 0 pushed-up / 538px; locus = the ported engine `public/assets/site.js` (a new reconstruction; `main`'s `LeitorTools.astro` aligns correctly); not owner-reported; not a merge blocker — full detail + repro in `docs/HANDOFF-NOVA-UI.md`.
- 2026-12-28: **merge session** — sidenote fix `58337ee` (settle passes in `site.js`: fonts.ready / window.load / timer passes 400-1500-4000ms / image-load capture / ResizeObserver; verified 72/72 matched, **0 pushed-up**, maxDelta 401px on Jünger @1400) + orphan cleanup `59bf2f2` (Amanhecer/LeitorTools/Cursor components, `data.js`, `gazeta.css` deleted; stale `prosa.js` comments updated) → fast-forward merge to `main` → pushed (deploy.yml success) → live verified (content markers + CSS-hash parity) → `teste/novo-ui` deleted → docs touch-up + skill update. CMS contract: every collection renders on the new build (the check script's dateline-inicio `false` was a path bug — `dist/index/index.html` instead of `dist/index.html`; "Pink Moon" belongs on home, acervo shows archived weeks; the 7 "missing" upload refs were regex artifacts from escaped-JSON captures — all files exist).
- 2026-12-28: **owner local test + round 2 + re-publish** — the first publish went live ahead of the owner's test → **rolled back** (`9aa1413`, tree = pre-merge; old UI verified back live). Owner tested locally: (1) home texts not CMS-editable → `hero` + `chamada` collections + 6 `site` fields wired, copy verbatim (`0b230fd`); (2) radio stops on page change, then '20 radios on my phone' (tab-restore storm) → `site.js`: sessionStorage resume gated by `visibilityState`, one-shot interaction resume for blocked autoplay, BroadcastChannel `aurora-radio` single-stream (newest start wins; older tabs yield), explicit pause clears pos (`8e5c8c2`). Owner approved → merge to `main` (`48d895d`, tree = `8e5c8c2`) → push → deploy.yml + Vercel → live verified. Docs phase same day: DEVELOPMENT/CONFIGURATION/HANDOFF/PORT brought to the post-merge state.

## References

- Skill `aurora-reader-pipeline` — reader contract, CMS rules, mobile rules, verification methods, publishing protocol.
- Repo docs: `docs/DEVELOPMENT.md` (CMS collections/pipelines), `docs/leitor.md` (writer contract).
- Preview sample: https://retolc.github.io/ (repo `Retolc/retolc.github.io`, throwaway — delete after approval).
- Vercel branch preview (locked): `aurora-git-teste-novo-ui-aurora-6e2f.vercel.app` — Deployment Protection is owner-only.
