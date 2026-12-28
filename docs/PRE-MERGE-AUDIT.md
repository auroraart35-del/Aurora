# AGENT BRIEF — Launch the Aurora Nova UI (`revisao/nova-ui` → `main`)

**You are the agent executing the launch.** The Nova UI port is complete on branch `revisao/nova-ui`, owner-approved, and fully audited. This brief is self-contained — everything you need to confirm it is clean, make the one open call, merge, and verify the live deploy is here. Deep dives if needed: `docs/HANDOFF-NOVA-UI.md` (state/constraints), `docs/NOVA-UI-PORT.md` (checklist/log), skill `aurora-reader-pipeline`.

**Mission:** (1) re-verify the branch is clean and the frozen layer is intact; (2) surface the one owner decision (§3) — never merge past it silently; (3) merge to `main` → triggers Vercel + Pages mirror; (4) verify live with content markers + a CMS round-trip; (5) optional cleanup.

---

## 1. State (verified 2026-12-27 — re-check, do not trust)

- Branch `revisao/nova-ui`, tip **`f0aba25`**, pushed to `origin` = `auroraart35-del/Aurora`.
- Fork point `54b2652` **is** the current `origin/main` tip. `git rev-list --count revisao/nova-ui..origin/main` = **0** → the merge is a **fast-forward: no rebase, no conflicts.** Re-run this check after any Pages CMS save (CMS commits land on `main`).
- 28 commits · 23 files · +3865 / −1791. Build **green**: plain `npm run build` (18 pages) and mirror `--base /Aurora` (0 glued paths).
- **The live site is still the OLD UI.** `ligaurora.com.br` builds from `main`. Merging this branch *is* the launch.

## 2. What the port built (orientation)

- **New engine:** `public/assets/site.js` (1001 lines) — theme, radio, rotator, nav panel, telemetria, ticker, hero loop, sidenote rail, cursor, citation float. Replaces Gazeta.astro's inline scripts + `LeitorTools` + `retro-audio`.
- **New sheet:** `src/styles/nova.css` (1600 lines) — the ONLY imported stylesheet; 16px root (`--folha: 64rem` = 1024px).
- **Layout:** `Gazeta.astro` re-skinned (−1000 lines); keeps GTM + theme head script; **ClientRouter/ViewTransitions removed** (§3).
- **Pages** re-skinned (index/publicacoes/acervo/assine/contato/edicoes/404). The hero is an **inline `<canvas id="amanhecer">`** in `index.astro` (not the `Amanhecer.astro` component).
- **Reader:** `LeitorArtigo.astro` (`.folha` wrapper, `Logo` emblema, cite button), `ensaios/[...slug].astro` (+`bodyClass="page-leitura"`).
- **Content:** `[^11]` escape fixed (72 refs / 0 literal `[^`); redirect stubs restored.

## 3. ⚠ DECISION REQUIRED before merge — ClientRouter removed (site is now MPA)

`main` ran Astro **ClientRouter + ViewTransitions** (SPA: instant swaps, `transition:persist`). The branch has **none of them** — every internal link is now a **full page load**.

- **Impact:** radio audio does **NOT** continue across pages (the user hits play again on each page; canal/vol are remembered via localStorage); the telemetria ticker restarts per page; theme is fine (head script runs every load); the iOS WebKit view-transition blank-render bug **disappears** (a plus).
- **Your move — ask the owner which they want, then proceed:**
  - **(a) Accept MPA** — ship as-is; radio/ticker reset per page. (This is what the branch does today.)
  - **(b) Restore SPA** — re-add `<ViewTransitions />` to `Gazeta.astro` AND add `astro:page-load` handlers to `site.js` so every chrome module re-initializes after each swap (site.js currently assumes a full load; without handlers the chrome breaks on navigation). Re-test the iOS path.
- **Do not merge silently assuming one.** This is the only launch gate.

## 4. Frozen layer — confirmed intact (re-verify before merge)

These are byte-identical to `main` (absent from the branch diff). Confirm:

```
git diff --stat origin/main..revisao/nova-ui -- .pages.yml src/data src/utils/base.js astro.config.mjs package.json .github scripts public/audio public/uploads
```

→ expect **empty**. That proves the Pages CMS connection, the data contract, base-URL handling, build config, CI, and media are untouched. (`.pages.yml` + `src/data/*` including `radio.json`/`site.json`/`prelista.json`/`prosa.js`/`ensaios.js` unchanged.)

## 5. Dead files (optional cleanup — owner's call; none affect function)

Nothing imports or loads these. Delete for a truly clean merge, then `npm run build` to confirm green:

- `src/components/Amanhecer.astro` — hero is now the inline canvas + site.js loop; the component's edits are wasted on a dead file.
- `src/components/LeitorTools.astro` — site.js took over the sidenote rail; only referenced in `prosa.js` **comments**.
- `src/components/Cursor.astro` — cursor is inline (Gazeta.astro + site.js).
- `public/assets/data.js` — a duplicate `window.AURORA_RADIO`; the real playlist is `src/data/radio.json`, inlined by `Gazeta.astro:147`. No src file references `data.js`.
- `src/styles/gazeta.css` — referenced only in **comments**; `nova.css` is the only imported sheet.

## 6. Merge + launch procedure

1. `gh auth switch --user auroraart35-del` (the default `Retolc` account gets 403 on this repo; switch back at the end).
2. `git fetch origin`; re-confirm §1's "0 ahead". If a CMS commit landed meanwhile: `git pull --rebase origin main` into the branch + rebuild (never force-push over CMS commits).
3. If the owner wants cleanup: delete the §5 files + `npm run build` (confirm green).
4. Resolve the §3 decision with the owner.
5. `git checkout main && git merge --ff-only revisao/nova-ui && git push origin main`.
6. `gh run watch <id> --exit-status` (Vercel + `deploy.yml` Pages mirror, ~1 min). Then `gh auth switch --user Retolc`.

## 7. Post-launch verification — content markers, NOT status codes

- [ ] `curl -s https://www.ligaurora.com.br/` contains nova.css markers + `<canvas id="amanhecer">` + `assets/site.js`; old gazeta.css chrome gone.
- [ ] Hero canvas animates (loops) on the live home.
- [ ] Theme toggle → reload + internal-link nav → stays (claro/escuro).
- [ ] Radio loads a track (playlist inlined from radio.json); continuity behavior per the §3 decision.
- [ ] Mirror `https://auroraart35-del.github.io/Aurora/` → assets resolve under `/Aurora/` (no glued `/Auroraacervo`-style paths).
- [ ] `rss.xml` parity: live feed `<link>` matches `dist/rss.xml`.
- [ ] Old URLs `/publicacoes/<slug>/` still serve redirect stubs (not 404).
- [ ] **CMS round-trip:** one Pages CMS edit (e.g. a `destaque` flag or text) → page updates on the next deploy → proves the connection end-to-end.

## 8. Known open items (non-blocking — flag to the owner)

- **Sidenote alignment (dense articles):** the ported `site.js` rail misplaces ~64 notes on the 72-ref ensaio (maxDelta 7816px); the live `LeitorTools.astro` engine aligns (538px, 0 pushed-up). Not owner-reported; not a merge blocker. Fix locus: `site.js` `renderSidenotes` re-render timing (add a re-render after layout settles). Full repro in `docs/HANDOFF-NOVA-UI.md`.
- **`retolc.github.io` preview** is 1 commit stale (missing the `[^11]` fix). It's a throwaway (§6-14 deletes it) — skip republishing.

## 9. Binding constraints (from skill `aurora-reader-pipeline`)

- Engine DATA layer is frozen (CMS wiring, `src/data/*`, `prosa.js`, GTM, `base.js`). `site.js` (chrome/reader) is editable, but diff against `main` before big changes.
- Copy rule: never alter or invent visible strings; anything new goes in as a `[bracketed placeholder]`.
- Articles are CMS-owned (Pages CMS writes `src/content/ensaios/*.md` on `main`).
- `/publicacoes/<slug>/` stubs are intentional old-URL redirects — never delete.
- The hero must loop unconditionally (no pause gates) — verified satisfied in `site.js` (`setInterval(desenhar,110)`, wall-clock frames).
- Verify with `npm run build` + dist probes (`grep -o 'pat' | wc -l`, not `grep -c`) + browser geometry at narrow (≤768) AND wide (≥1280). Theme value = `aurora_tema` = `claro`/`escuro`.