# Nova UI port — pre-merge report

Branch `revisao/nova-ui`, audited 2026-12-27 against `origin/main` (fork point `54b2652`). Findings: what the branch built, what was verified compatible, and the concerns/incompatibilities found. Companion docs: `docs/HANDOFF-NOVA-UI.md` (state/constraints), `docs/NOVA-UI-PORT.md` (checklist/log).

## What the branch built

28 commits · 23 files · +3865 / −1791.

**New runtime**
- `public/assets/site.js` (1001 lines, new) — unified chrome + reader engine: theme, radio, rotator, nav panel, telemetria, ticker, hero loop, sidenote rail, cursor, citation float. Replaces Gazeta.astro's inline scripts + `LeitorTools` + `retro-audio`.
- `src/styles/nova.css` (1600 lines, new) — the only stylesheet `Gazeta.astro` imports; 16px root (`--folha: 64rem` = 1024px).
- `public/assets/fonts/arimo-latin.woff2` + `arimo-700-latin.woff2` (new) — body font subsets.
- `public/assets/data.js` (new) — a duplicate radio playlist (see concern 2).

**Layout & pages**
- `src/layouts/Gazeta.astro` (−1000 lines) — chrome re-skin; inline scripts extracted to `site.js`; **ClientRouter/ViewTransitions removed**; GTM, theme head script, inline `AURORA_RADIO` (from `radio.json`), `nova.css` + `site.js` imports kept; new `bodyClass` prop.
- Pages re-skinned: `index` (hero is an inline `<canvas id="amanhecer">`, not the `Amanhecer.astro` component), `publicacoes`, `acervo`, `assine`, `contato`, `edicoes`, `404`.
- Reader: `LeitorArtigo.astro` (`.folha` wrapper, `Logo` emblema, static cite button; `LeitorTools`/`AustroBoros` imports removed), `ensaios/[...slug].astro` (+`bodyClass="page-leitura"`).
- `Logo.astro` (+4) — emblema, used across pages + reader.

**Content & docs**
- `src/content/ensaios/ernst-junger-…md` — `[^11]` escape fixed.
- `docs/`: `HANDOFF-NOVA-UI.md`, `NOVA-UI-PORT.md`, `nova-ui-defects.md`, `superpowers/plans/…`.

## Compatibility findings (verified)

- `origin/main` has **0 commits** the branch lacks → the merge is a fast-forward; no rebase, no conflict surface. (Branch tip `f0aba25`→`01de190`; fork `54b2652` = current `origin/main`.)
- **Frozen layer byte-identical to main** (absent from the branch diff): `.pages.yml`, all of `src/data/*` (`radio.json`, `site.json`, `prelista.json`, `prosa.js`, `ensaios.js`, `indicacoes.json`), `src/utils/base.js`, `astro.config.mjs`, `package.json`, `.github/`, `scripts/`, `public/audio/`, `public/uploads/`. The Pages CMS connection and data contract did not move.
- Build green: plain `npm run build` (18 pages) and mirror `--base /Aurora` (0 glued paths).
- Content: `[^11]` fixed — 72 footnote refs / 0 literal `[^`; swept all articles, no other escaped refs. Redirect stubs `/publicacoes/<slug>/` restored (commit `a4734f6`).
- Hero loops unconditionally — `site.js:512` `setInterval(desenhar,110)` "sempre ligado, para sempre", wall-clock frames `(Date.now()-inicio)/1000`, reduced-motion static midday frame, click-restart; no pause gate. The owner's binding "moving and looping" requirement is met.
- Theme persists — head script applies `aurora_tema` (claro/escuro) on every load; survives navigation.
- Radio playlist source `src/data/radio.json` frozen; inlined into the layout at build.
- Cursor is inline (Gazeta.astro + site.js).

## Concerns & incompatibilities found

1. **ClientRouter / ViewTransitions removed — the site is now full-page-load (MPA).** `main` ran Astro ClientRouter + ViewTransitions (SPA: instant swaps, `transition:persist` ×4, `astro:page-load` ×6). The branch has none of them, and `site.js` has no page-load/after-swap handlers. Consequences: radio audio does **not** continue across page navigation (the player is recreated each full load; canal/vol are remembered via localStorage); the telemetria ticker restarts per page; theme is unaffected; the iOS WebKit view-transition blank-render bug class (withastro #15727/#16058) disappears. This is an architectural departure from the live engine. Whether cross-page radio continuity is required is an **open question for the owner** — it was not exercised during review.

2. **Five orphaned / dead files** — nothing imports or loads them; dead weight against a "clean" merge:
   - `src/components/Amanhecer.astro` (hero is now the inline canvas + site.js loop; the component's 105 changed lines are wasted on a dead file)
   - `src/components/LeitorTools.astro` (site.js took over the rail; only referenced in `prosa.js` comments, lines 18/80/81)
   - `src/components/Cursor.astro` (cursor is inline via Gazeta.astro + site.js)
   - `public/assets/data.js` (a duplicate `window.AURORA_RADIO`; the real playlist is `src/data/radio.json`, inlined by `Gazeta.astro:147`; no src file references `data.js`)
   - `src/styles/gazeta.css` (referenced only in comments — Amanhecer.astro:9, prosa.js:7; `nova.css` is the only imported sheet)

3. **Sidenote alignment regresses on dense articles.** On the densest ensaio (72 refs) the ported `site.js` rail renders ~64 notes pushed **up** above their refs (maxDelta 7816px) — notes positioned against a collapsed layout (lazy figures unspaced) and never re-rendered. The live `LeitorTools.astro` engine aligns correctly (0 pushed-up, 538px). Not owner-reported; not a merge blocker. Locus: `site.js` `renderSidenotes` re-render timing. Full repro in `docs/HANDOFF-NOVA-UI.md`.

4. **`LeitorArtigo.astro` changed despite being scope-frozen** (port doc §5 listed it out-of-scope). The diff is presentation-only — `.folha` wrapper, `AustroBoros` → `Logo` emblema, static `#citar-trecho` button, dead component imports removed. The prosa hooks are intact (`#leitor-artigo` `[data-titulo]` `[data-autor]`, `.leitor-prosa`); comments updated to say `site.js` reads them. (The file now also lacks a trailing newline.)

5. **Minor.** `retolc.github.io` preview is 1 commit stale (missing the `[^11]` fix); it is a throwaway surface. `site.js:71` `idleIO` IntersectionObserver is an idle-throttle for a non-hero element — the hero is unaffected.