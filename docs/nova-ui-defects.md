# Nova UI — preview audit & defect catalog

**Audited:** 2026-12-27 · preview https://retolc.github.io/ (snapshot branch `teste/novo-ui`) · engine = repo `main` build (`dist/`)
**Method:** browser_exec on the live preview (theme flow via real toggle + computed styles; layout via `Emulation.setDeviceMetricsOverride` at 320/390/430/500/618/768; functional probes per interactive route) cross-checked against the engine's `dist/` and `src/`.

Classification: `engine-already-fixes` = the snapshot's re-implementation gap dies in the port because the port keeps the engine code verbatim. `CSS/markup-work` = real work for the re-skin (tasks 3–9). `no-defect` = behaves correctly.

---

## Findings

### 1. Theme persistence (§3.1 "reverts to original mode") — NOT REPRODUCED → engine-already-fixes
- **Reported:** light/dark reverts to OS mode after changing page.
- **Observed:** does **not** reproduce. The snapshot's head inline script (`localStorage.aurora_tema` → `data-theme`) applies the saved theme on **every full page load**. Verified via attribute **and** computed `background-color`/`color`, both directions, across `/`, `/publicacoes/`, `/assine/`, and reload:
  - fresh (no stored, OS dark) → `dark`, bg `rgb(18,0,51)`
  - toggle click → `claro`/`light`, bg `rgb(255,248,247)`, btn "claro"
  - navigate `/publicacoes/` → stays `light` · reload home → stays `light`
  - toggle back → `escuro`/`dark` · navigate `/assine/` → stays `dark`
- **§3.1 nuance:** the `initTema` gap it describes (never sets `data-theme` when a value is stored) is real **as code**, but the head script masks it on load. The preview is a static multi-page site (full loads), so head-script-on-load is sufficient there.
- **Port safety:** the port keeps `Gazeta.astro`'s head script **and** its `astro:after-swap` re-application — a superset that also covers ClientRouter SPA swaps (which the preview never exercises). Theme persistence is guaranteed; the `initTema` bug class dies with the snapshot. **No port work beyond keeping the mechanism (task 4/10).**

### 2. Layout / horizontal overflow (320–768) — CLEAN → no-defect
- No horizontal overflow at any tested width: `scrollWidth == clientWidth` at 320/390/430/500/618/768; sheet (`.folha`) fits each viewport.
- The only elements extending past the viewport are the marquee/ticker tracks (`ticker-trilha`, `telemetria-faixa`) — intentional (animated strips inside `overflow:hidden` containers), not defects.
- **Port note:** the approved design has no catastrophic responsive defects. Task 11's mobile pass is **polish** (plumb lines, spacing rhythm, the new 64rem sheet width), not defect-repair.

### 3. Acervo items — snapshot gap → engine-already-fixes
- **Observed (snapshot):** `#acervo-lista` renders **0 items**, `#acervo-cont` empty.
- **Observed (engine `dist/acervo/`):** **5 items**, counter "1 semana arquivada" (matches `indicacoes_acervo.json`: 1 semana, 5 itens).
- **Cause:** snapshot re-implementation didn't wire the acervo data. **Port keeps `acervo.astro` + its filter/search script + `indicacoes_acervo.json`** → renders correctly. Task 8 keeps the five `#acervo-*` hooks verbatim.

### 4. Publicações sort — works → no-defect
- `#ordenar` ("ordem ↓") present; clicking it re-orders the ledger (first row "Todos os livros citados no Car…" → "O 11 de setembro mudou o indie"). 11 rows.
- **Port keeps `publicacoes.astro` + sort script + `#ordenar`** (task 8).

### 5. Assine pré-lista — snapshot gap → engine-already-fixes
- **Observed (snapshot):** `#prelista-form` present (6 inputs, submit) but **no `.prelista-hp` honeypot** and `#prelista-estado` **empty** (no honest empty-endpoint state).
- **Engine:** `assine.astro` renders from `PRELISTA` (CMS-managed) with the **honeypot field** and the **honest "em breve" state** when the endpoint is empty (`src/data/prelista.js`).
- **Port keeps `assine.astro` + `prelista.js`** → honeypot + empty state intact (task 8).

### 6. Reader (sidenotes / footnotes) — snapshot partial → engine-already-fixes
- **Observed (snapshot, `ernst-junger` 43-note article @1400px):** renders footnotes **inline** — 71 `data-footnote-ref`, 71 backrefs, `section[data-footnotes]` present — but **no `.sidenotes-rail`** (railNotes 0). Matches §4 "reader contract partial".
- **Engine:** static `dist` also shows no rail (expected — `LeitorTools.astro` **creates `.sidenotes-rail` at runtime**, idempotent, mounts ≥1100px, lifts notes from the footnote contract). Engine dist: 71 refs, `section[data-footnotes]`, `#leitor-artigo`, `.leitor-prosa`.
- **Port keeps `LeitorArtigo.astro` + `LeitorTools.astro` + `prosa.js` verbatim** → full reader contract (sidenote rail, refs/backrefs, figure portes, citation) intact. **Verified properly in task 9** (fixture + geometry probes: rail delta 0, `--prosa-medida` invariant, porte rendered geometry).

### 7. Telemetria fill (wide panes) — engine-already-fixes (kept)
- Snapshot ticker uses a simple `-50%` loop; the engine's `fillTrack` duplicates the track until it covers 2× the pane (owner comment, ~2592px panes exposed blank). Not a visible defect at tested widths, but the engine mechanism is the correct one.
- **Port keeps `fillTrack` + `.telemetria-track` + `transition:persist="telemetria"`** (task 4).

---

## Catalog summary

| # | route | width | symptom | class |
|---|---|---|---|---|
| 1 | all | all | theme "reverts" (reported) — **not reproduced**; head script applies saved theme on load | engine-already-fixes |
| 2 | all | 320–768 | horizontal overflow — **none found** | no-defect |
| 3 | /acervo/ | all | snapshot renders 0 items / no counter (engine: 5 items) | engine-already-fixes |
| 4 | /publicacoes/ | all | sort — works | no-defect |
| 5 | /assine/ | all | snapshot missing honeypot + honest empty state | engine-already-fixes |
| 6 | /ensaios/* | ≥1100 | snapshot reader inline-only, no sidenote rail (partial) | engine-already-fixes |
| 7 | all | ≥~2000 | telemetria track fill on very wide panes | engine-already-fixes |

**Net:** the preview has **no `CSS/markup-work` defects** — every gap is a snapshot re-implementation bug that the port eliminates by keeping the engine. The re-skin work (tasks 3–9) is **design adoption**, not defect repair. Task 11 (mobile pass) is polish + the new 64rem sheet-width re-check.
