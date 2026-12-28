# Pre-merge audit — Nova UI (`revisao/nova-ui`) → `main`

**Purpose:** feeds the agent that will confirm cleanliness, merge to `main`, and launch. Audited 2026-12-27 against `origin/main` (fork point `54b2652`). Companion to `docs/HANDOFF-NOVA-UI.md` (state + constraints) and `docs/NOVA-UI-PORT.md` (checklist + log).

## Verdict

**Clean to merge — no rebase needed, frozen layer intact, build green, hero/theme/content verified — with ONE architectural decision for the owner (ClientRouter removal) and a short dead-file cleanup list.** The live site (ligaurora.com.br) still serves the OLD UI until this branch merges to `main`; merging is the launch.

- **Connected (Pages CMS):** ✅ — `.pages.yml`, all of `src/data/*` (incl. `radio.json`, `site.json`, `prelista.json`, `prosa.js`, `ensaios.js`), and `src/utils/base.js` are **byte-identical to main**. The CMS writes the same collections the branch pages read; the data contract did not move.
- **Up to date:** ✅ — `origin/main` has **0 commits** the branch lacks (`git rev-list --count revisao/nova-ui..origin/main` = 0). The merge is a **fast-forward**; no rebase, no conflict surface. (Re-check after any CMS save before merging.)
- **Clean:** ⚠️ — build is green and content is fixed, but there are **5 orphaned/dead files** to remove and **1 architecture decision** (§3.1) plus **1 known open finding** (§3.4).

---

## 1. What the branch built (28 commits, 23 files, +3865 / −1791)

**New runtime (the port's engine):**
- `public/assets/site.js` (**1001 lines, NEW**) — single unified chrome+reader engine: theme, radio player, Anos2000 rotator, nav panel, telemetria, marquee/ticker, **hero amanhecer loop**, sidenote rail, cursor, citation float. Replaces Gazeta.astro's inline scripts + `LeitorTools` + `retro-audio`.
- `src/styles/nova.css` (**1600 lines, NEW**) — the ONLY stylesheet `Gazeta.astro` imports. 16px root (`--folha: 64rem` = 1024px).
- `public/assets/fonts/arimo-latin.woff2` + `arimo-700-latin.woff2` (NEW) — body font subsets.
- `public/assets/data.js` (NEW) — **ORPHANED**, see §3.2.

**Layout & pages (re-skin):**
- `src/layouts/Gazeta.astro` (**−1000 lines**) — chrome re-skin; all inline scripts extracted to `site.js`; **ClientRouter/ViewTransitions removed** (§3.1); keeps GTM (2 refs), theme head script (`aurora_tema`, line 72), inline `AURORA_RADIO` from `radio.json` (line 147), `site.js` load (line 148); imports `nova.css`; new `bodyClass` prop.
- Pages re-skinned: `index.astro` (hero is an **inline `<canvas id="amanhecer">`**, line 29 — not the `Amanhecer.astro` component), `publicacoes`, `acervo`, `assine`, `contato`, `edicoes`, `404`.
- Reader: `LeitorArtigo.astro` (added `.folha` wrapper, `Logo` emblema rotator, static `#citar-trecho` button; removed `LeitorTools`/`AustroBoros` imports — see §3.3), `ensaios/[...slug].astro` (+`bodyClass="page-leitura"`).
- `Logo.astro` (+4) — emblema, used across pages + reader.

**Content & docs:**
- `src/content/ensaios/ernst-junger-…md` — `[^11]` escape fix (see §2).
- `docs/`: `HANDOFF-NOVA-UI.md`, `NOVA-UI-PORT.md`, `nova-ui-defects.md`, `superpowers/plans/…`.

---

## 2. Compatibility — verified CLEAN

| Check | Result |
|---|---|
| Rebase needed? | **No** — `origin/main` 0 ahead of branch; fast-forward merge |
| `.pages.yml` (CMS schema) | **unchanged** — CMS collections/fields identical |
| `src/data/*` (radio.json, site.json, prelista.json, prosa.js, ensaios.js, indicacoes.json…) | **unchanged** — data contract intact |
| `src/utils/base.js`, `astro.config.mjs`, `package.json`, `.github/`, `scripts/` | **unchanged** — base URL, build config, CI, scripts frozen |
| `public/audio/`, `public/uploads/` | **unchanged** — media untouched |
| Build (plain `npm run build`) | **green** — 18 pages |
| Build (mirror `--base /Aurora`) | **green** — 0 glued paths, `/Aurora/`-prefixed assets |
| Content `[^11]` leak | **fixed** — 72 footnote refs / 0 literal `[^`; swept all articles, no other escaped refs |
| Redirect stubs `/publicacoes/<slug>/` | **restored** (commit `a4734f6`) — old-URL redirects intact |
| Hero "moving and looping" (owner binding) | **satisfied** — `site.js:512` `setInterval(desenhar,110)` "sempre ligado, para sempre", wall-clock frames `(Date.now()-inicio)/1000`, reduced-motion static midday frame, click-restart; **no pause gate** on the hero |
| Theme persistence | **works** — head script applies `aurora_tema` (claro/escuro) on every load; survives navigation (MPA) |
| Radio playlist source | `src/data/radio.json` frozen; inlined into layout at build |
| Cursor feature | inline (Gazeta.astro + site.js) — works; `Cursor.astro` component is dead |

---

## 3. Concerns & decisions (for the owner + executing agent)

### 3.1 ⚠️⚠️ ClientRouter / ViewTransitions removed → site is now MPA (THE decision)
`main`'s layout ran Astro **ClientRouter + ViewTransitions** (ClientRouter ×3, `astro:after-swap` ×3, `astro:page-load` ×6, `transition:persist` ×4). The branch has **zero of all of them**, and `site.js` has no page-load/after-swap handlers. Every internal link is now a **full page load** instead of an instant client-side swap.

Consequences:
- **Radio audio does NOT continue across page navigation.** The player is recreated on each full load; the user must hit play again on every page. (Canal/vol ARE remembered — localStorage.) On `main`, `transition:persist` kept the audio running across pages.
- **Telemetria ticker restarts** its animation on every page load (was continuous via persist). Cosmetic.
- **Theme is fine** (head script runs on every load — no swap to re-apply after).
- **Plus:** the iPhone/iOS WebKit view-transition blank-render bug class (withastro #15727/#16058, the engine's iOS guard) **disappears entirely** — no view transitions, no bug.

**Decision for the owner:**
- **(a) Accept MPA** — simplest, most robust, kills the iOS bug; cost = radio/ticker reset per page. (This is what the branch does today; the owner reviewed the preview but the cross-page radio-continuity loss was likely never exercised.)
- **(b) Restore SPA** — re-add `<ViewTransitions />` to `Gazeta.astro` AND add `astro:page-load` handlers to `site.js` so every chrome module re-initializes after each swap (site.js currently assumes a full load; without handlers the chrome would break on navigation). Real work + re-test of the iOS path.

Do **not** merge silently assuming one — surface the choice. (Recommendation: confirm with the owner whether cross-page radio continuity matters to them before launch.)

### 3.2 ⚠️ Orphaned / dead files (cleanup for "clean")
Nothing imports or loads these — safe to delete (none affect function):
- `src/components/Amanhecer.astro` — hero is now the inline canvas in `index.astro` + the `site.js` loop. The component's 105 changed lines are **wasted on a dead file**.
- `src/components/LeitorTools.astro` — `site.js` took over the sidenote rail; only referenced in `prosa.js` **comments** (lines 18/80/81).
- `src/components/Cursor.astro` — cursor is inline (Gazeta.astro + site.js); nobody imports the component.
- `public/assets/data.js` — a duplicate `window.AURORA_RADIO` playlist; the real one is `src/data/radio.json` inlined by `Gazeta.astro:147`. **No src file references `data.js`.**
- `src/styles/gazeta.css` — referenced only in **comments** (Amanhecer.astro:9, prosa.js:7); `nova.css` is the only imported sheet.

Recommendation: delete all five (or keep `LeitorTools.astro` as the rail-contract reference — owner's call). Verify with a rebuild after deletion (build is green now; deleting unimported files cannot break it, but re-run to confirm).

### 3.3 ⚠️ `LeitorArtigo.astro` changed despite being scope-frozen
§5 of the port doc listed `LeitorArtigo.astro` as out-of-scope/frozen, but it changed (17 lines). The diff is **presentation-only**: added the `.folha` wrapper, swapped `AustroBoros` → `Logo` emblema rotator, added the static `#citar-trecho` button, removed the dead `LeitorTools`/`AustroBoros` imports. **The prosa hooks are intact** (`#leitor-artigo` `[data-titulo]` `[data-autor]`, `.leitor-prosa`) — comments updated to say `site.js` reads them. Not incompatible; just be aware the "frozen" file moved. (Also: the file now lacks a trailing newline.)

### 3.4 ⚠️ Known open finding — sidenote alignment on dense articles
From `HANDOFF-NOVA-UI.md`: on the densest ensaio (72 refs) the ported `site.js` rail renders **64 notes pushed UP** above their refs (maxDelta 7816px) — notes positioned against a collapsed layout (lazy figures unspaced) and never re-rendered. The live `LeitorTools.astro` engine aligns correctly (0 pushed-up, 538px). **Not owner-reported; not a merge blocker** (the owner approved the port as-is). Flag to the owner: post-merge, deep sidenotes on dense articles would render misaligned where today they align. Fix locus = `site.js` `renderSidenotes` timing (add a re-render after layout settles). Full repro in HANDOFF.

### 3.5 ℹ️ Minor
- `retolc.github.io` preview is **1 commit stale** (missing the `[^11]` fix + docs). It's a throwaway (§6-14 deletes it) — skip republishing.
- `site.js:71` `idleIO` IntersectionObserver is an idle-throttle for a non-hero element; the hero is unaffected (unconditional `setInterval`). No action.

---

## 4. Merge + launch procedure (executing agent — owner go + §3.1 decision required first)

1. `gh auth switch --user auroraart35-del` (Retolc gets 403 on this repo; switch back to Retolc at the end).
2. `git fetch origin` — re-confirm `git rev-list --count revisao/nova-ui..origin/main` is still **0**. If a Pages CMS commit landed meanwhile, `git pull --rebase origin main` into the branch first (never force-push over CMS commits) and re-run the build.
3. Apply the §3.2 cleanup if the owner wants it (delete the 5 dead files) + `npm run build` to confirm green.
4. Merge: `git checkout main && git merge --ff-only revisao/nova-ui` (fast-forward; if not ff, `git merge revisao/nova-ui`).
5. `git push origin main` → triggers **Vercel** (ligaurora.com.br) + **deploy.yml** (Pages mirror, ~1 min). `gh run watch <id> --exit-status`.
6. `gh auth switch --user Retolc`.
7. Verify with **content markers, not status codes** (§5).
8. §6-14 cleanup: delete `retolc.github.io` preview repo + `teste/novo-ui` branch; orphan repo `auroraart35-del/auroraart35-del.github.io` needs the owner (web UI only).

## 5. Post-launch verification checklist (content markers)

- [ ] `curl -s https://www.ligaurora.com.br/` contains nova.css markers + `<canvas id="amanhecer">` + `assets/site.js`; old gazeta.css chrome gone.
- [ ] Hero canvas animates (loops) on the live home.
- [ ] Theme toggle → reload + internal-link nav → stays (claro/escuro).
- [ ] Radio loads a track (playlist inlined from radio.json); **note §3.1 behavior** (continuity across pages per the owner's decision).
- [ ] Mirror: `https://auroraart35-del.github.io/Aurora/` assets resolve under `/Aurora/` (no glued `/Auroraacervo`-style paths).
- [ ] `rss.xml` parity: live feed `<link>` matches `dist/rss.xml`.
- [ ] Old URLs `/publicacoes/<slug>/` still serve redirect stubs (not 404).
- [ ] Reader: a dense ensaio's sidenotes — confirm whether §3.4 misalignment is acceptable live or queued for a fix.
- [ ] **CMS round-trip:** one Pages CMS edit (e.g. a `destaque` flag or text) → page updates on the next deploy → proves the CMS connection is intact end-to-end.