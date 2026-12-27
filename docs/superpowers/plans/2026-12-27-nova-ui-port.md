# Nova UI Port — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Re-skin the entire Aurora site (layout chrome + 9 routes + reader + hero) with the approved Nova UI design, inside the Astro source, keeping the engine (data, CMS wiring, interactions, reader contract) byte-identical.

**Architecture:** Way A of `docs/NOVA-UI-PORT.md`. The approved static snapshot (branch `teste/novo-ui`, folder `novo-ui/`) is **design reference only** — read it with `git show teste/novo-ui:novo-ui/assets/site.css` / `:site.js` / `:index.html`. Every re-skin lands in `src/`: markup restructured where the design demands, CSS rewritten in `src/styles/gazeta.css`, hero ported in `src/components/Amanhecer.astro`. All engine scripts, data queries, CMS wiring and the reader contract stay verbatim.

**Tech Stack:** Astro 7 (static, ClientRouter), single CSS sheet `src/styles/gazeta.css`, vanilla `is:inline` scripts, no new dependencies, Node ≥ 22.23.4.

**Spec:** `docs/NOVA-UI-PORT.md` — owner's brief §1, verdict §2, diagnosis §3, scope §5, action items §6, validation §7. This plan maps §6 items 1–14 onto tasks 1–16.

## Global Constraints

- **Copy rule (binding, owner 2026-12-26):** never alter or invent site copy. Every visible string verbatim from the live site / data JSONs / meta strings; anything genuinely new goes in as `[placeholder]`. The snapshot's HTML is design reference — its hardcoded strings are NOT copied into pages; pages keep their data bindings.
- **Engine frozen (not one byte):** `src/data/*`, `.pages.yml`, `src/data/prosa.js`, `src/components/LeitorArtigo.astro`, `LeitorTools.astro`, `AustroBoros.astro`, `Anos2000.astro` (frontmatter + script), `src/scripts/retro-audio.js`, every `<script>` block in `Gazeta.astro` (GTM head+noscript, theme head script, iOS guard, panel/rotator/marquee/pill/session module, radio block, radio-persistence block, retro-audio tag), `src/pages/rss.xml.js`, CI workflows/scripts, `public/publicacoes/<slug>/` redirect stubs.
- **Hook inventory (frozen contract — survives the re-skin; scripts query these by name):**
  - IDs: `telemetria pill burger navpanel closepanel marquee mpause radio-box radio-tempo radio-now radio-prog radio-prog-bar radio-prev radio-btn radio-next radio-vol radio-audio rot rpause hoje manifesto abrir-manifesto sun tema-toggle contador anel amanhecer leitor-artigo copiar-citacao citar-trecho citacao-estado ordenar acervo-busca acervo-cont acervo-filtros acervo-lista acervo-vazio prelista-form prelista-estado sessao-tempo sessao-agora`
  - Classes/selectors queried: `.telemetria-track` `.telemetria-faixa` `.amp-canais button` `.ledger` `.leitor-prosa` `.line` `.years` `a.jump` `footer.foot` `main.layer-wrap` `#radio-box audio` `:scope > .sidenotes-rail` `section[data-footnotes]` `sup a[data-footnote-ref]` `a[data-footnote-backref]` `.row` `.track` `#navpanel a` `.meio`
  - Data attributes: `data-list` `data-items` `data-prefixo` `data-canal` `data-footnotes` `data-titulo` `data-autor` `data-cursor-label` `data-paused`
  - `transition:persist` values: `telemetria` `radio-aurora` `foot-recibo` `marquee` `anel`
- **Snapshot `site.js` is never ported.** Its `initTema` bug (§3.1 — saved theme never applied on load) dies with it; the engine's head script (apply on load **and** re-apply on `astro:after-swap`) is the only theme mechanism.
- **Base URLs:** every URL through `base()` from `src/utils/base.js`; never read `import.meta.env.BASE_URL` directly; no root-absolute asset paths (the snapshot's `/assets/fonts/...` URLs are a known mirror-breaker — keep the engine's relative `./fonts/` `@font-face`).
- **No new dependencies, no new font files** (snapshot's Arimo/Trebuchet stacks map onto fonts already in `src/styles/fonts/`).
- **Dark theme:** the two dark blocks in `gazeta.css` (`@media (prefers-color-scheme: dark)` + `:root[data-theme="dark"]`) stay in sync; `data-theme` values are `light`/`dark` only (`claro`/`escuro` silently fall back to OS).
- **Hero loop (binding, owner):** amanhecer runs unconditionally — wall-clock frames `(Date.now() - start) / 1000`, plain `setInterval(desenhar, 110)`, click/tap restarts the dawn (touch-drag guard kept), `prefers-reduced-motion` keeps the static midday frame (`inicio = Date.now() - 16000`). No `visibilitychange` / IntersectionObserver / `document.hidden` pause gates in the port.
- **Reader contract:** `--prosa-medida` (30rem) identical with and without notes; rail 12rem at `right: 1.5rem`; rail creation idempotent; porte sizes verified by rendered `getBoundingClientRect`, never markup diff.
- **Mobile-first:** verify at 320/390/430 + 500/618/768 with two plumb lines; ≥44px tap targets; no numbering ("nº 00X"); `font-variant-emoji: text` stays; U+FE0E glyphs stay as `&#xFE0E;` entities.
- **Git:** local `main` is behind origin (CMS/CI commits) — sync before branching; never force-push over CMS commits; push via `gh auth switch --user auroraart35-del`, then back to `Retolc`; after any rebase re-check CMS-owned frontmatter (`destaque`) and rebuild before verifying what the site shows.
- **Verification idiom:** `npm run build` + `dist/` grep probes + browser geometry checks (browser_exec helpers are module-level: `new_tab`, `js`, `cdp`). Content markers, not status codes.

## Review Focus

Failure modes the spec implies that no single task's build check catches — each pinned to a task:

1. **Script hook renamed/dropped during re-skin** → radio/panel/rotator/theme die silently. Pinned by: hook-inventory grep after every markup task (4, 6, 8) + function checklist (12).
2. **Theme reverts on navigation** (the snapshot's bug class) → engine head script verbatim + internal-link click-through with `h !== '/'` (10).
3. **Copy drift** (invented/reworded strings, double-escaped entities) → text-node diff audit vs live dist (6, 8).
4. **Mirror breakage under `/Aurora`** (root-absolute paths, `BASE_URL + rota` gluing) → dual build + base() audit (13).
5. **Hero pause gates creep back** → unconditional-loop probe: no `visibilitychange` in the hero script; frames advance with the tab hidden (5).
6. **Reader measure/rail/sidenote regressions** → fixture + geometry probes (9).

## File Structure

| File | Role in the port |
|---|---|
| `src/styles/gazeta.css` | Token map + every re-skin (chrome, pages, reader). The only CSS file. |
| `src/layouts/Gazeta.astro` | Chrome markup re-skin (header/nav/ticker/radio/y2k/footer/marquee/cursor). Scripts verbatim. |
| `src/components/Amanhecer.astro` | Hero: full-bleed re-skin + unconditional-loop script (pause gates dropped). |
| `src/pages/index.astro` | Home re-skin (dateline/bandas/lead/manifesto/rotator/picks/assine/social). Queries untouched. |
| `src/pages/{publicacoes,edicoes,acervo,assine,contato,404}.astro`, `edicoes/[slug].astro` | Page re-skins; page scripts + IDs untouched. |
| `src/components/{LeitorArtigo,LeitorTools,AustroBoros,Anos2000,Cursor}.astro` | **Untouched** (Cursor's `<style>` may be re-skinned if the snapshot's ring differs — hooks `#anel`/`.meio` survive). |
| `docs/nova-ui-defects.md` | Defect catalog (task 2) + checklist results (task 12). |
| `docs/NOVA-UI-PORT.md` | Ticked §6 + §9 log lines as tasks land (task 16 + ongoing). |

## Token decisions (locked — task 3 implements this table)

Rule: **engine token names are canonical** (292 `var()` uses + reader contract reference them). Snapshot-only concepts get new tokens. Where the approved design changed a value, the snapshot value wins under the engine name.

| concept | engine token | light | dark | decision |
|---|---|---|---|---|
| ground | `--canvas` | `#fff8f7` | `#120033` | unchanged (snapshot `--paper` = same) |
| ink | `--ink` | `#200069` | `#edebe7` | unchanged |
| ink dim | `--ink-dim` | `rgba(32,0,105,.66)` | `rgba(237,235,231,.66)` | unchanged |
| ink faint | **new** `--ink-faint` | `rgba(32,0,105,.46)` | `rgba(237,235,231,.5)` | add |
| hairline | **new** `--hair` | `rgba(32,0,105,.24)` | `rgba(237,235,231,.2)` | add (keep `--regra`) |
| hairline strong | **new** `--hair-strong` | `rgba(32,0,105,.42)` | `rgba(237,235,231,.4)` | add |
| cell stock | `--celula` | `#fff` → `rgba(32,0,105,.035)` | `#120033` → `rgba(237,235,231,.05)` | adopt snapshot |
| band fill | `--band` | `#200069` → `rgba(32,0,105,.92)` | fills not re-declared | adopt snapshot (light) |
| amber | `--sol` | `#ffb703` | `#ffb703` | unchanged (snapshot `--amber` = same) |
| sun core | **new** `--sol-nucleo` | `#ffd54a` | `#ffd54a` | add (logo core, snapshot `--sol`) |
| coral / green | `--coral` / `--folha` | `#ff6b4a` / `#2fbf71` | — | unchanged |
| night | **new** `--noite` | `#0d0028` | `#0d0028` | add (hero ground) |
| focus | `--focus` | `#200069` → `#ffb703` | `#edebe7` → `#ffb703` | adopt snapshot (both themes) |
| reading measure | `--medida-leitor` | `30rem` | — | unchanged (snapshot `--medida`) |
| sheet | **new** `--largura-folha` | `64rem` | — | add (`.layer-wrap` width; engine `--folha` stays the green protocol dot — do not reuse) |
| rail | **new** `--rail` / `--gap-rail` | `12rem` / `3rem` | — | add (reader geometry) |
| fonts | **new** `--disp` / `--corpo` / `--mono` | Trebuchet stack / Arimo stack / ui-monospace stack | — | add; `--prosa` remaps to existing `--prosa-font` |
| kept as-is | `--canvas-deep` `--band-deep` `--hot` `--dither-mid` `--on-sol` `--tinta-fraca` `--regra` `--crest-turn` `--coluna-leitor` `--prosa-*` | | | reader contract + existing rules reference them |

---

### Task 1: Sync main, cut branch, commit spec + plan

**Files:**
- Create: `docs/superpowers/plans/2026-12-27-nova-ui-port.md` (this file)
- Commit: `docs/NOVA-UI-PORT.md` (currently untracked)

**Interfaces:** Produces the branch `revisao/nova-ui` that every later task commits to.

- [ ] **Step 1: Sync main.** `git fetch origin && git pull --ff-only origin main` (local is 7 behind; CMS/CI commits land on main — if not fast-forwardable, `git pull --rebase`, never force).
- [ ] **Step 2: Baseline build.** Run `npm run build`. Expected: green (establishes the starting point).
- [ ] **Step 3: Cut branch.** `git checkout -b revisao/nova-ui`.
- [ ] **Step 4: Commit docs.** `git add docs/NOVA-UI-PORT.md docs/superpowers/plans/2026-12-27-nova-ui-port.md && git commit -m "docs: port report + plano de implementação da nova UI"`.
- [ ] **Step 5: Verify.** `git log --oneline -1 origin/main` equals the merge-base; `git status` clean.

### Task 2: Audit preview → defect catalog (§6.2)

**Files:**
- Create: `docs/nova-ui-defects.md`

- [ ] **Step 1: Reproduce the theme bug.** browser_exec on `https://retolc.github.io/`: set light via the toggle, click an internal link whose `href !== '/'` (not the logo), observe the revert; record the exact mechanism (matches §3.1: snapshot `initTema` never sets `data-theme` when a value is stored).
- [ ] **Step 2: Walk the function checklist at widths.** At 320/390/430 + 500/618/768: radio (canal/vol/progress), acervo filter+search, publicações sort, rotator (3s, hover pause, rpause), nav panel (focus trap), reader (sidenotes, citation, footnotes), marquee pause, theme toggle.
- [ ] **Step 3: Catalog.** One line per defect: route · width · symptom · class (`engine-already-fixes` | `CSS/markup-work`). Cross-check each `engine-already-fixes` row against the engine code that fixes it.
- [ ] **Step 4: Commit.** `git add docs/nova-ui-defects.md && git commit -m "docs: catálogo de defeitos do preview (auditação)"`. Append a dated line to `docs/NOVA-UI-PORT.md` §9.

### Task 3: Token map into gazeta.css (§6.3)

**Files:**
- Modify: `src/styles/gazeta.css` (`:root` block + both dark blocks)

**Interfaces:** Produces the token vocabulary consumed by tasks 4–11.

- [ ] **Step 1: Add new tokens** per the locked table: `--ink-faint` `--hair` `--hair-strong` `--sol-nucleo` `--noite` `--largura-folha` `--rail` `--gap-rail` `--disp` `--corpo` `--mono` in `:root`; dark counterparts in **both** dark blocks (keep them in sync).
- [ ] **Step 2: Adopt design-changed values** under engine names: `--celula`, `--band` (light), `--focus` (both themes). Leave `--canvas` `--ink` `--ink-dim` `--sol` `--coral` `--folha`(green) `--medida-leitor` and all `--prosa-*` unchanged.
- [ ] **Step 3: Remap snapshot rules later** — this task only defines tokens; no rule rewrites yet.
- [ ] **Step 4: Audit defined-vs-used.** Run:
  ```bash
  comm -13 <(grep -oE '^\s*(--[-\w]+)\s*:' src/styles/gazeta.css | grep -oE -- '--[-\w]+' | sort -u) <(grep -oE 'var\((--[-\w]+)' src/styles/gazeta.css | grep -oE -- '--[-\w]+' | sort -u)
  ```
  Expected: only runtime-set vars (`--tilt-x` `--tilt-y`) and `--crest-turn` (defined). No undefined `var()` may remain.
- [ ] **Step 5: Build + commit.** `npm run build` green; `git commit -m "feat(ui): token map da nova UI em gazeta.css"`.

### Task 4: Re-skin layout chrome (§6.4)

**Files:**
- Modify: `src/layouts/Gazeta.astro` (markup only)
- Modify: `src/styles/gazeta.css` (header/nav/telemetria/radio/y2k/footer/marquee/cursor sections)

**Interfaces:** Consumes task-3 tokens. Produces the chrome every page inherits.

- [ ] **Step 1: Brand SVG.** Replace the brand inline SVG with the snapshot's approved variant (`git show teste/novo-ui:novo-ui/index.html`, the `.marca` svg — same hexes plus the `#ffd54a` sun-core circle). Extend the existing `svg [stroke/fill="#..."]` token-override rules if the new hex needs them.
- [ ] **Step 2: Header/nav.** Re-skin `header.pill#pill`, `.topnav`, `.quiet`, `.burger`, `.navpanel#navpanel` to the snapshot's `.cabeca`/`.painel` look. Keep: every ID; `#navpanel a` links; the panel footer row is allowed **only** as existing data strings (`{site.email}` · `{site.rodape_fino}` = "contato@ligaurora.com.br · arquivo em canal aberto" — both exist in `site.json`). Nav link set stays as the engine's (parity assumption §8.2); visual re-skin only.
- [ ] **Step 3: Ticker.** Re-skin `#telemetria`/`.telemetria-track`/`.telemetria-faixa` to the snapshot ticker look (mono 10px, hairline border, hover-pause allowed as CSS). Keep the two-copy markup, the fillTrack-compatible class, `transition:persist="telemetria"`.
- [ ] **Step 4: Radio box.** Re-skin `#radio-box` + `.amp-*` internals to the snapshot radio look. **Keep the engine's class names** (`.amp-canais button` is queried by the radio script) and every ID; `data-list`, `transition:persist="radio-aurora"`, `data-cursor-label` stay.
- [ ] **Step 5: Footer + marquee + y2k + cursor.** Re-skin `footer.foot` (keep `.foot-recibo`, `#sessao-*`, persist), `#marquee` (keep `#mpause`, `.track`, persist), `.y2k` (component markup untouched; CSS only), `#anel` (Cursor `<style>` re-skin if the snapshot ring differs; `#anel`/`.meio`/persist survive).
- [ ] **Step 6: Scripts verbatim.** Every `<script>` block, the `stamp-fx` SVG filter, GTM head+noscript, iOS guard, `<ClientRouter fallback="swap" />`, retro-audio tag: byte-identical. Verify with `git diff -U0 src/layouts/Gazeta.astro` — no hunks inside script regions.
- [ ] **Step 7: Verify hooks.** `npm run build`; then:
  ```bash
  for id in telemetria pill burger navpanel closepanel marquee mpause radio-box radio-tempo radio-now radio-prog radio-prog-bar radio-prev radio-btn radio-next radio-vol radio-audio tema-toggle contador anel sessao-tempo sessao-agora; do grep -q "id=\"$id\"" dist/index.html || echo "MISSING $id"; done
  grep -c 'transition:persist' dist/index.html   # expect 5
  ```
  Expected: no MISSING lines; count = 5.
- [ ] **Step 8: Commit.** `git commit -m "feat(ui): re-skin do chrome do layout (ganchos intactos)"`.

### Task 5: Port Amanhecer hero (§6.5)

**Files:**
- Modify: `src/components/Amanhecer.astro` (markup + scoped style + script)
- Modify: `src/pages/index.astro` (hero overlay content)

**Interfaces:** Produces `section.hero` + `canvas#amanhecer` consumed by task 6 (home) and verified by task 12.

- [ ] **Step 1: Markup.** `Amanhecer.astro` renders `<section class="hero">` containing `canvas#amanhecer` (240×96, same attrs/aria-label) + `<slot />` for overlay content.
- [ ] **Step 2: Style.** Scoped `<style>` ← snapshot `.hero` rules (`site.css` lines 319–398): full-bleed via the `.bleed` technique, `border-top/bottom: 1px solid var(--hair-strong)`, `background: var(--noite)`, canvas `height: clamp(300px, 52vh, 520px); object-fit: cover; image-rendering: pixelated`, scanline + bottom-gradient `::after`, `.hero-conteudo` overlay (`max-width: var(--largura-folha)`, bottom-anchored). Drop the old bordered-figure rules.
- [ ] **Step 3: Script — unconditional loop.** Port the snapshot `initAmanhecer` loop semantics (`site.js` lines 438–522): wall-clock `quadro(img.data, (Date.now() - inicio) / 1000)`, `setInterval(desenhar, 110)` always on, click/tap restarts `inicio = Date.now()` (keep the touch-drag >10px guard), `prefers-reduced-motion` → `inicio = Date.now() - 16000; desenhar(); return;`. **Delete:** `podeRodar`, `pausadoEm`, `atualizarEstado`, `visibilitychange` listener, IntersectionObserver. Keep the `dataset.ativo` re-init guard + `astro:page-load`/`load` re-init.
- [ ] **Step 4: Overlay content (home).** In `index.astro`, pass the hero overlay through the slot: `h1` brand, desc, CTAs ("ver arquivo →" → `publicacoes/`, "assine" → `assine/`), protocolo row with `[turno]`/`[publicação]`/`[bsb]` placeholders (dot spans `.verde`/`.coral`). Every string verbatim from existing site copy or a bracketed placeholder (copy rule).
- [ ] **Step 5: Verify.** `npm run build`; `grep -q 'id="amanhecer"' dist/index.html`; `grep -c 'visibilitychange' dist/index.html` → the hero script must not contribute one (if other scripts still contain it, probe the hero block specifically). Browser: two screenshots ≥1s apart differ (loop running); click restarts the dawn; emulate `prefers-reduced-motion: reduce` → static midday frame.
- [ ] **Step 6: Commit.** `git commit -m "feat(ui): hero amanhecer full-bleed com loop incondicional"`.

### Task 6: Re-skin home (§6.6, part 1)

**Files:**
- Modify: `src/pages/index.astro`
- Modify: `src/styles/gazeta.css` (home sections: bandas/células/lead/manifesto/rotator/picks/subscribe/social — snapshot `site.css` 399–846)

- [ ] **Step 1: Structure.** Restructure to the snapshot home (dateline inside the sheet, `.banda`/`.celula` sections, `.lead` destaque card, manifesto `<details>`, rotator, edições block, destaques ledger, indicações picks, assine band, social row in the `antes-do-rodape` slot). **Keep untouched:** all data queries (`emDestaque`/`destaque`/`picks`/`mortos`/`datelines`/`sobreData`/`edicoes` — the lead and the panel query independently; do not merge them), `capa()` helper, `base()` URLs.
- [ ] **Step 2: Keep the hooks.** `#hoje` + `data-prefixo` + `initHoje` markup; `#manifesto` + `#abrir-manifesto` + the page's manifesto script verbatim; `#rot` + `data-items` + internal structure (`img`, `h3`, `.years`, `.line`, `a.jump`, `#rpause`) — restyle via CSS to the snapshot rotator look, do NOT rename the internals (initRot queries them); ledger rows keep class `.row`; social row stays in the slot.
- [ ] **Step 3: CSS.** Re-skin the home sections to the snapshot look under the engine's selectors (add snapshot classes only where markup gains them).
- [ ] **Step 4: Verify hooks.** `npm run build`; grep `dist/index.html` for `id="hoje"`, `id="manifesto"`, `id="rot"`, `id="rpause"`, `data-items=`, `class="row"`, `id="amanhecer"`; `data-items` count equals the mortos array length.
- [ ] **Step 5: Copy audit.** Extract text nodes from `dist/index.html` (whitespace-normalized, `html.unescape` once), diff against the current live home's text nodes; review **every** flag — invented buttons, wrong heading variants ("Assine" vs "Assinar"), double-escaped entities. Zero invented strings.
- [ ] **Step 6: Browser check.** 390px: home renders, rotator cycles, manifesto opens, lead card + panel show the CMS-marked articles.
- [ ] **Step 7: Commit.** `git commit -m "feat(ui): re-skin da home (consultas de dados intactas)"`.

### Task 7: Publish preview — checkpoint 1 (chrome + home) (§6.12, §8.1)

- [ ] **Step 1: Build.** `npm run build` (plain base — `retolc.github.io` serves from root, absolute paths work unmodified).
- [ ] **Step 2: Publish.** Clone/pull `Retolc/retolc.github.io` into scratch, copy `dist/*` to its root (keep the repo's `.git`), commit, push (default gh account is `Retolc` → works for this repo; no auth switch needed).
- [ ] **Step 3: Verify.** `https://retolc.github.io/` loads the new chrome + home; spot-check radio/rotator/panel/theme.
- [ ] **Step 4: Owner review.** Surface the URL for review; iterate fixes → rebuild → republish until accepted. (Recommendation §8.1: this is checkpoint 1 of 2.)

### Task 8: Re-skin remaining pages (§6.6, part 2)

**Files:**
- Modify: `src/pages/publicacoes.astro`, `edicoes.astro`, `edicoes/[slug].astro`, `acervo.astro`, `assine.astro`, `contato.astro`, `404.astro`
- Modify: `src/styles/gazeta.css` (snapshot sections: assine 719–800, plate 801–827, social 828–846, acervo filtros 1439–1469, banda sort 1470–1481, pré-lista 1482–1496, contato 1497–1508, secondary button 1497–1508)

- [ ] **Step 1: publicacoes.** Re-skin to the snapshot page; keep `#ordenar` + the sort script verbatim, `.ledger`/`.row` markup, dateline, `base()` URLs.
- [ ] **Step 2: edicoes + edicoes/[slug].** Re-skin; keep `.leitor-back`, ledger rows, datelines. (`edicoes_lista.json` is `[]` — dormant route stays dormant.)
- [ ] **Step 3: acervo.** Re-skin; keep all five `#acervo-*` IDs + the filter/search script verbatim; keep the week-block perf skips.
- [ ] **Step 4: assine.** Re-skin; keep `#prelista-form`/`#prelista-estado` + the form script, the honeypot field, and the honest empty-endpoint "em breve" state. All texts still render from `PRELISTA` (CMS-managed).
- [ ] **Step 5: contato + 404.** Re-skin; keep datelines, `site.json` strings, `.go` CTA.
- [ ] **Step 6: Verify hooks.** `npm run build`; per-route grep: `id="ordenar"` (publicacoes), `id="acervo-busca"` `id="acervo-filtros"` `id="acervo-lista"` `id="acervo-cont"` `id="acervo-vazio"` (acervo), `id="prelista-form"` `id="prelista-estado"` (assine).
- [ ] **Step 7: Copy audit.** Same text-node diff per route as task 6 step 5.
- [ ] **Step 8: Browser spot-check.** Acervo filter+search works; prelista shows the empty state; 404 renders.
- [ ] **Step 9: Commit.** `git commit -m "feat(ui): re-skin das páginas restantes (scripts de página intactos)"`.

### Task 9: Reader CSS re-skin (§6.7)

**Files:**
- Modify: `src/styles/gazeta.css` (`.leitor*` / `.prosa-*` sections ← snapshot `site.css` 1081–1417 + "chrome estreito" 1417–1419)

**Interfaces:** Consumes `--medida`→`--medida-leitor`, `--rail`, `--gap-rail`. The reader engine (`LeitorArtigo.astro`, `LeitorTools.astro`, `prosa.js`) stays untouched.

- [ ] **Step 1: Map geometry.** Snapshot `.leitor-folha` = `calc(--medida + --rail + --gap-rail)` → apply to the engine's `.leitor`/`.leitor-salida` column via `--coluna-leitor` (redefine as `calc(var(--medida-leitor) + var(--rail) + var(--gap-rail))`). Keep `--prosa-medida: var(--medida-leitor)` (30rem) — the measure must not change.
- [ ] **Step 2: Re-skin rules.** `.leitor-cabeca` (hairline-strong bottom, mono meta, clamp display h1, italic `--prosa` resumo), `.leitor-prosa` body (snapshot `--prosa` serif stack/sizes), `.prosa-*` hooks (citação filete, listas, tabela, divisor, figa portes **untouched**, legenda, notas), `.leitor-acoes`/`.leitor-citar`/`.leitor-fecho`/`.leitor-nav`/`.leitor-amostra`/`.leitor-back`/`.leitor-salida`. Keep the 1100px rail-mount + footnote-hide media queries and the ≤1099.98px single-column cascade.
- [ ] **Step 3: Engine untouched.** `git diff` shows zero changes in `LeitorArtigo.astro`, `LeitorTools.astro`, `prosa.js`, `ensaios/[...slug].astro`.
- [ ] **Step 4: Fixture verification.** Create a temporary ensaio exercising every writer construct (h2/h3, strong/em/code/link, nested ul+ol, blockquote signed `— Author`, GFM table, `[^1]` footnotes incl. one inside a list item, `---`, image with alt). `npm run build`; count canonical hooks in `dist/<route>/index.html`: `titulos`, `citacao`+`citacao-autor`, `listas`, `tabela`, `divisor`, `codigo`, `figa`+`legenda`, refs/backrefs, `prosa-notas-titulo`, and 0 literal `[^n]`. **Delete the fixture** (fake publication) and rebuild.
- [ ] **Step 5: Geometry probes.** Browser on a fixture article: sidenote alignment — `getBoundingClientRect().top + scrollY` delta 0 per note vs its rail note; `--prosa-medida` computed identical with and without notes; figure portes — rendered `getBoundingClientRect` matches the porte cap (force lazy images eager first), never a markup diff.
- [ ] **Step 6: Commit.** `git commit -m "feat(ui): re-skin do leitor (CSS only; motor intacto)"`.

### Task 10: Theme toggle + persistence (§6.8)

**Files:**
- Modify: `src/styles/gazeta.css` (`#tema-toggle` / `.y2k-modo` restyle only)

- [ ] **Step 1: Restyle.** Match the snapshot's y2k modo-button look. The engine's head script (apply + `astro:after-swap`) and `initChrome` toggle logic stay verbatim — no script edits.
- [ ] **Step 2: Persistence test.** Browser: toggle to light → click an internal link whose `href !== '/'` (the logo's self-nav is a weak test — use a real cross-page link) → theme stays light after the ClientRouter swap; fresh load → stays light; `document.documentElement.dataset.theme` reads `light`. Dark palette matches the snapshot dark tokens in both blocks.
- [ ] **Step 3: Commit.** `git commit -m "feat(ui): toggle de tema restilizado; persistência verificada"`.

### Task 11: Mobile pass (§6.9)

**Files:**
- Modify: `src/styles/gazeta.css` (responsive blocks: 700–746, 863–926 v3 overrides, 927–954, 1094–1115) + fixes from the task-2 catalog

- [ ] **Step 1: Measure.** At 320/390/430 + 500/618/768 with two plumb lines (text blocks on the reading measure, chrome boxes on the sheet width): home, publicacoes, acervo, assine, contato, 404, one ensaio.
- [ ] **Step 2: Fix cataloged defects.** Every `CSS/markup-work` row in `docs/nova-ui-defects.md` resolved or explicitly accepted.
- [ ] **Step 3: Check the new sheet width.** `.layer-wrap` is now 64rem (`--largura-folha`): re-check the ≤980px `#radio-box`/`.y2k`/`.foot` max-width rule (line ~927), the 552px chrome-escape gate, the pill guard, and the reading-page narrow chrome (snapshot 1417–1419) against the new width.
- [ ] **Step 4: A11y/mobile invariants.** ≥44px tap targets; no numbering; `font-variant-emoji: text` computed on glyph elements; dateline wrap; marquee quiet; U+FE0E glyphs render as text.
- [ ] **Step 5: Commit.** `git commit -m "fix(ui): passe mobile 320–768 (defeitos catalogados)"`.

### Task 12: Full function checklist (§6.10)

**Files:**
- Modify: `docs/nova-ui-defects.md` (record pass/fail)

- [ ] **Step 1: Walk the list in the browser:** radio canal+vol persistence (survive navigation and reload), rotator (3s cycle, hover/focus pause, rpause toggle), marquee pause, telemetria ticker (persist across swaps), acervo filter+search+count, publicações sort, prelista empty state + honeypot, GTM firing (network probe: `gtm.js?id=GTM-M8SSVM3Q`), RSS (`dist/rss.xml` present + valid), redirect stubs (`public/publicacoes/<slug>/`), dateline (client-side "hoje"), cursor ring + labels.
- [ ] **Step 2: Record.** Pass/fail per item in `docs/nova-ui-defects.md`; any fail → fix → re-run that item.
- [ ] **Step 3: Commit.** `git commit -m "docs: checklist de funções pós-port"`.

### Task 13: Dual build verification (§6.11)

- [ ] **Step 1: Plain build.** `npm run build`. Probe `dist/`: route counts (index, publicacoes, edicoes, acervo, assine, contato, 404, ensaios/*), new-design markers present, old chrome gone.
- [ ] **Step 2: Mirror build.** `npx astro build --base /Aurora`. Probe: no `/Aurora` + rota gluing (`/Auroraacervo/` style), all asset/og:image/RSS URLs under `/Aurora/`, `base()` normalization intact.
- [ ] **Step 3: Audit base reads.** `grep -rn 'import.meta.env.BASE_URL' src/` → only `src/utils/base.js`.
- [ ] **Step 4: Report.** Counts + markers into `docs/nova-ui-defects.md` (or §9 of the port report). No commit needed unless fixes landed.

### Task 14: Publish preview — checkpoint 2 (everything) (§6.12)

- [ ] **Step 1: Publish.** Plain `npm run build` → `Retolc/retolc.github.io` root (as task 7).
- [ ] **Step 2: Owner + reviewers check.** Surface the URL; iterate fixes → rebuild → republish until accepted. (Checkpoint 2 of 2 per §8.1 recommendation.)

### Task 15: Merge, deploy, live verify (§6.13)

- [ ] **Step 1: Rebase.** `git fetch origin && git rebase origin/main` (CMS commits — never force-push). After rebase: re-grep `src/content` for `destaque` flags, rebuild, re-verify the home lead/panel counts against the owner's list.
- [ ] **Step 2: Merge + push.** Merge `revisao/nova-ui` into `main` (repo convention: merge commit, e.g. `Merge branch 'revisao/nova-ui'`). `gh auth switch --user auroraart35-del` → push main → `gh auth switch --user Retolc`.
- [ ] **Step 3: Deploy.** Vercel auto-deploys ligaurora.com.br; `deploy.yml` refreshes the Pages mirror (~1 min) — `gh run watch <id> --exit-status`.
- [ ] **Step 4: Live verify with CONTENT MARKERS** (curl + grep, not status codes): new design present (hero/banda markers), old chrome gone, mirror serves under `/Aurora/` paths, retired URLs still serve redirect stubs, live `rss.xml` matches `dist/rss.xml`, theme persistence live (internal-link click-through), radio persistence live.
- [ ] **Step 5: CMS round-trip.** Owner makes one CMS edit → page updates on the next deploy (proves the connection is intact). Record in §9.

### Task 16: Cleanup + docs (§6.14)

- [ ] **Step 1: Preview repo.** Owner decides: delete `Retolc/retolc.github.io` preview or keep. (Record the decision.)
- [ ] **Step 2: Snapshot branch.** `git push origin --delete teste/novo-ui` + `git branch -D teste/novo-ui` (its content is design reference; the port supersedes it).
- [ ] **Step 3: Orphan repo.** `auroraart35-del/auroraart35-del.github.io` — owner deletes via web UI (the fine-grained token can't). Remind, don't stall.
- [ ] **Step 4: Port report.** Tick every §6 action item; append §9 log lines for tasks 1–15.
- [ ] **Step 5: Skill touch-ups.** Update `aurora-reader-pipeline` if anything changed: the `teste/novo-ui` preview pattern note becomes historical; the "Amanhecer still carries pause gates" note gains "ported unconditionally on main 2026-12-XX"; token names if the map shifted.
- [ ] **Step 6: Commit.** `git commit -m "docs: port da nova UI concluído — relatório atualizado"`.

---

## Open questions — ANSWERED (owner, 2026-12-27)

1. **Review cadence (§8.1):** ✅ **two checkpoints** (chrome+home, then everything) — recommendation confirmed.
2. **Parity (§8.2):** ✅ **everything currently on the site stays, re-skinned** (telemetria, y2k, radio, panels, nav link set) — confirmed.

## Execution handoff

Plan complete and saved to `docs/superpowers/plans/2026-12-27-nova-ui-port.md`. Per the standing rule (code work done directly by Hermes in the repo), the recommended execution method is **native** — I implement every task in-session, verification per task, no subagent delegation. Say go (plus any §8 answers) and I start at task 1.
