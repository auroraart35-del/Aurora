---
last_mapped_commit: 3af28a7349d33f2f08688bc94f7d07385615dabc
last_mapped_at: 2026-12-14
---
<!-- refreshed: 2026-12-13 -->
---
last_mapped_commit: 3af28a7349d33f2f08688bc94f7d07385615dabc
last_mapped_at: 2026-12-13
---
# Coding Conventions

**Analysis Date:** 2026-12-13

Astro 7.5.0 static site (verified `require('astro/package.json').version`) for the Portuguese-language digital collective "Aurora" (`site: 'https://www.ligaurora.com.br'` in `astro.config.mjs`). Reality: 15 `.astro` files (layout 913 lines, 5 components, 9 pages + `src/pages/rss.xml.js`), 12 generated HTML pages + `dist/rss.xml`, 4 `.mjs` scripts, 1 stylesheet (767 lines). Conventions are informal — no linter, no formatter — but highly consistent. The rules below are prescriptive: new code continues them.

## Naming Patterns

**Files:**
- Components: PascalCase `.astro` — `src/components/Amanhecer.astro` (205 lines), `AustroBoros.astro` (4), `Anos2000.astro` (39), `Cursor.astro` (58), `LeitorTools.astro` (317). Layout: PascalCase — `src/layouts/Gazeta.astro` (913 lines; the only layout, every page wraps in it).
- Pages: lowercase Portuguese route slugs → directory-style HTML — `src/pages/index.astro` (164), `acervo.astro` (177), `edicoes.astro` (63), `contato.astro` (36), `publicacoes.astro` (60), `404.astro` (20). Dynamic routes in brackets: `src/pages/publicacoes/[slug].astro` (99), `src/pages/edicoes/[slug].astro` (51), `src/pages/ensaios/[...slug].astro` (101).
- RSS endpoint: `src/pages/rss.xml.js` (26) — endpoint naming `<name>.xml.js`.
- Data: Portuguese nouns in `src/data/` — `site.json` + `site.js` (site identity store), `radio.json` (1010), `edicoes.json`, `edicoes_lista.json`, `datelines.json`, `faixa.json`, `muertos.json`, `indicacoes.json`, `indicacoes_acervo.json`, `substack.json`, `contato.json`, `sobre.json`, `ensaios.js` (131). JSON keys are Portuguese: `titulo`, `autor`, `semana`, `rodape_fino`, `pagina`.
- Scripts: `.mjs` (ESM), Portuguese-verb names — `scripts/arquivar-indicacoes.mjs` (111), `scripts/substack.mjs` (57), `scripts/md-img-lazy.mjs` (53), `scripts/optimize-images.mjs` (41). `.gitignore` excludes `scripts/*.ps1` and `scripts/*.cjs` — local-only tooling stays out of git.
- Styles: one kebab-case sheet named after the layout — `src/styles/gazeta.css`; fonts in `src/styles/fonts/*.woff2`.
- Images: lowercase descriptive — `src/assets/img/press.jpg`, `rio-night.jpg`, `metodo.jpg`. (The old `camoes.jpg` is gone.)

**Functions:**
- camelCase with Portuguese verbs where semantic: `slugifyEdicao()`, `getCatalogoEnsaios()`, `getEdicoes()` (`src/data/ensaios.js`), `criarFilaAleatoria()`, `avancar()`, `relogio()`, `aplicar()` (`src/layouts/Gazeta.astro`), `baixar()` (`scripts/substack.mjs:11`), `extrairAutor()`, `parseDataPt()` (`src/data/site.js`, `src/data/ensaios.js`).
- Client bootstrap functions are `initX()` closures — `initChrome()`, `initRadio()`, `initRot()`, `initHoje()`, `initForm()`, `initRadioPersistence()`, `initRotatorPause()`, `initSessaoRecibo()` (`src/layouts/Gazeta.astro`). New interactivity follows this shape.
- Framework lifecycle names are kept: `export async function getStaticPaths()` (`src/pages/ensaios/[...slug].astro:8`), `export async function GET(context)` (`src/pages/rss.xml.js:5`).

**Variables:**
- `const` everywhere, camelCase; domain names in Portuguese (`amostras`, `reais`, `temSubstack`, `catalogo`, `destaque`, `mortos`, `playList`, `qState`); DOM bindings are short English nouns (`burger`, `panel`, `marquee`, `rot`, `box`, `aud`).
- Module/config constants in UPPER_SNAKE: `MESES_PT` (`src/data/ensaios.js:23`), `MAX` (`src/layouts/Gazeta.astro:363`), `FEED`, `OUT`, `fontes` (`scripts/substack.mjs:6-9`), `INDICACOES_REL`, `ACERVO_REL` (`scripts/arquivar-indicacoes.mjs:8-9`), `Q` (`scripts/optimize-images.mjs:8`).
- Browser state keys are `aurora_`-prefixed storage names: `localStorage` `aurora_tema`, `aurora_radio_canal`, `aurora_radio_vol`; `sessionStorage` `aurora_radio_q_<canal>`, `aurora_radio_pos`, `aurora_radio_state`, `aurora_sessao_inicio` (`src/layouts/Gazeta.astro`).
- `data-*` attributes carry Portuguese names: `data-canal`, `data-cursor-label`, `data-prefixo`, `data-titulo`, `data-autor`, `data-items`, `data-list` (`src/layouts/Gazeta.astro`, `src/pages/index.astro:27,67`, `src/pages/ensaios/[...slug].astro:44`).
- Every file that builds links binds `const base = import.meta.env.BASE_URL;` in frontmatter (`src/pages/index.astro:11`, `src/pages/publicacoes/[slug].astro:12`, `src/pages/rss.xml.js:6`, `src/layouts/Gazeta.astro:9`).

**Types:**
- No `.ts` source files. TS appears only in `src/content.config.ts` (Zod schema) and TS-flavored lines inside `.astro` scripts (`const clamp1 = (v: number) => ...`, `const a = anchor as HTMLElement;` — `src/layouts/Gazeta.astro:364,224`). Put new pure-TS in `src/` (typed under `tsconfig.json` → `astro/tsconfigs/strict`); the Astro build type-checks it.

## Code Style

**Formatting:**
- No formatter: no `.prettierrc*`, no `eslint.config.*`, no `biome.json`, no `.editorconfig` (all verified absent). De facto style, enforced by hand:
  - 2-space indentation in `.astro` / `.mjs` / `.json`
  - Single quotes in JavaScript, double quotes in HTML/JSX attributes
  - Semicolons on every statement; trailing commas in multi-line literals
  - Compact CSS one-liners are normal (`src/styles/gazeta.css:78`); 12px typographic baseline reset (`gazeta.css:58-59`)
- Line endings: repository stores LF; working tree checks out CRLF (`core.autocrlf=true`), no `.gitattributes` — never commit intentional CRLF churn.
- Frontmatter order: imports → `const` bindings → `getStaticPaths` when present (`src/pages/ensaios/[...slug].astro:1-17`).

**Linting:**
- Not detected — zero lint configs, no lint script in `package.json`, no lint step in any workflow. The de facto gate is `npm run build` (Astro build compiles every `.astro` via `@astrojs/compiler`, runs Vite, and validates content schemas).

## Import Organization

**Order:**
1. Layout first in pages: `import Gazeta from '../layouts/Gazeta.astro';` (`src/pages/index.astro:2`)
2. Data modules and JSON: `import { site, posts } from '../data/site.js';`, `import indicacoes from '../data/indicacoes.json';` (`src/pages/index.astro:3-9`)
3. Asset imports, one descriptive binding each: `import imgPress from '../assets/img/press.jpg';` (`src/pages/index.astro:10`)
4. Frontmatter logic (`base` first, then derived data)
5. Components — imported mid-frontmatter where used, accepted practice: `import Amanhecer from '../components/Amanhecer.astro';` (`src/pages/index.astro:23`), `import AustroBoros ...` (`src/pages/publicacoes/[slug].astro:20`, `src/pages/ensaios/[...slug].astro:30`)
- In the layout, the stylesheet import leads: `import '../styles/gazeta.css';` (`src/layouts/Gazeta.astro:3`), after the `ClientRouter` import.

**Path Aliases:**
- None. `tsconfig.json` defines no `paths`; `astro.config.mjs` defines no Vite alias. Use relative imports (`../../layouts/Gazeta.astro`). All URLs are built from `base` (`import.meta.env.BASE_URL`).

## Error Handling

**Patterns:**
- Page/frontmatter code never throws — degrade with fallbacks: `indicacoes.itens ?? []` (`src/pages/index.astro:20`), `p.link || undefined` (`:110`), `Array.isArray(x) ? ... : 0` counters (`src/layouts/Gazeta.astro:17-21`), `{p.html ? <Fragment set:html={p.html} /> : p.corpo.map(...)}` (`src/pages/publicacoes/[slug].astro:52`).
- Scripts fail soft so the pipeline survives: `scripts/substack.mjs` tries the source list `fontes` (direct + allorigins.win relay), then on total failure emits `console.log('::warning::Não foi possível ler o feed do Substack. O site mantém os textos anteriores.')` and `process.exit(0)` (`:28-31`). `scripts/arquivar-indicacoes.mjs` uses `parseJsonSafe()` (`:18`) and exits 0 on invalid data.
- Client code swallows and degrades: `try { list = JSON.parse(...) } catch {}` (`src/layouts/Gazeta.astro:461`), `aud.play().catch(() => {...})` (`:561`), empty `catch {}` around Web Audio/storage calls.
- Only the verification step aborts: `.github/workflows/zerar-contador.yml:31-34` exits 1 with `::error::` when the counter is not 0.
- The sample/real data switch is flag-driven, not error-driven: `site.substackReal` (`src/data/site.js:19`) gates the "amostra" disclaimer (`src/pages/publicacoes/[slug].astro:94-99`). (`emailReal` no longer exists.)

## Logging

**Framework:** plain `console.log` — no logging library.

**Patterns:**
- Scripts log their effect for CI logs: `scripts/substack.mjs:57` (`${todos.length} textos no arquivo.`), `scripts/optimize-images.mjs:18` (per-file `KB -> KB (cap 400KB: OK|OVER)`), `scripts/md-img-lazy.mjs:52`.
- GitHub Actions annotations inside scripts/shells: `::warning::` (`scripts/substack.mjs:29`), `::error::` (`.github/workflows/zerar-contador.yml:33,43`).
- No logging in Astro frontmatter or client scripts — static site; failures degrade silently, the UI announces state via ARIA text (`#form-note`, `src/layouts/Gazeta.astro:348`).

## Comments

**When to Comment:**
- Comments and UI copy are in Brazilian Portuguese. Comment *why* and *who decided*, with references:
  - Owner directives: `// entrances removed: page is static (owner directive: keep it simple)` (`src/layouts/Gazeta.astro:287`)
  - Debug-session + upstream issue refs: the mobile guard block `mobile guard (debug mobile-safari-blank-render): iOS WebKit's startViewTransition swaps the DOM without compositing stylesheets (withastro/astro#15727, #16058) ... is:inline is mandatory: it must run before the module.` (`src/layouts/Gazeta.astro:52-57`)
  - Accessibility intent with round ids: `// nav panel: focus trap + focus return (F2)`, `// marquee pause: one-click toggle (WCAG 2.2.2)`, `// dateline date: client-side so a static deploy never lies about "hoje" (F4)` (`src/layouts/Gazeta.astro:181,228,329`)
  - Design-token provenance: `--ink: #200069; /* black purple — the single ink (owner-pinned) */` (`src/styles/gazeta.css:41`)
- Keep comments current or delete them; stale ones were pruned.

**JSDoc/TSDoc:**
- No annotations. File-top `/** ... */` mission blocks in data modules are the convention — `src/data/site.js:1-9` ("UM PONTO DE TROCA (princípio de backend)") and the `AMOSTRA` disclaimer (`:22-27`). Use this for any new data module.

## Function Design

**Size:** helpers are 1-15 lines (`fmt`, `capa`, `slugifyEdicao`, `fmtTempo`). Client features are `initX()` closures, each idempotent via a `dataset.ready === '1'` sentinel and re-run on `astro:page-load` (`src/layouts/Gazeta.astro:212-285,798-803`) — new client code matches this, never assuming a fresh document. The largest unit is the layout's inline script block (lines 178-911); that is the accepted shape, not a refactor target.

**Parameters:** minimal positional params + defaults — `getCatalogoEnsaios(base = import.meta.env.BASE_URL)` (`src/data/ensaios.js:36`), `criarFilaAleatoria(items, evitarArtista = '')` (`src/layouts/Gazeta.astro:491`), `encode(src, out, { width, quality = Q } = {})` (`scripts/optimize-images.mjs:10`). Pages receive data via `Astro.props` destructuring (`const { p } = Astro.props;` — `src/pages/publicacoes/[slug].astro:11`).

**Return Values:** pure transforms return new arrays/objects (catalog built by `.map().sort()` chains, `src/data/ensaios.js:86-91`); frontmatter bindings are `const`; client blocks return nothing and mutate the DOM; scripts signal partial failure via `process.exitCode = 1` (`scripts/optimize-images.mjs:39`).

## Module Design

**Exports:**
- Named exports only in data modules: `export const site` / `export const posts` (`src/data/site.js:17,194`); `export function slugifyEdicao`, `export async function getCatalogoEnsaios`, `export async function getEdicoes` (`src/data/ensaios.js`). Import with braces.
- JSON files are default-imported (`import radioList from '../data/radio.json';`).
- Dynamic pages export `getStaticPaths()` returning `{ params, props }` — data arrives through props, not refetched (`src/pages/publicacoes/[slug].astro:7-9`).
- `.mjs` scripts are top-level main programs (no exports), run via `node scripts/<name>.mjs` in CI or by hand.

**Barrel Files:** none, and not wanted — imports go straight to the module file. Do not add `index.js` re-exports.

**Data-shape conventions for new content:**
- Post objects follow `src/data/site.js:29-46`: `id` (URL-safe slug), `numero` (`'007'`, renumbered at catalog build), `tag`, `data` (`'04 dez 2026'`), `meta`, `titulo`, `resumo`, `tempo` (`'6 min'`), `kws`, `corpo` (paragraph array), optional `html` (Substack bodies), `lead` (home destaque flag — consumed at `src/pages/index.astro:19`).
- `kws` and `dest` are dead data — verified: no template reads them. `tag` is only set, never rendered. Do not build UI on them; strip when touching the data.
- Ensaios frontmatter follows the Zod schema in `src/content.config.ts` (`titulo`, `resumo?`, `autor` default `'Aurora Coletivo'`, `data` coerced date, `edicao?`, `dossie?`, `tag?`, `destaque?`) — example `src/content/ensaios/china-schmitt-punicao.md`.

## Client Script Conventions

Vanilla JS inside `<script>` blocks in `src/layouts/Gazeta.astro` and components — no framework, no separate JS modules:
- Guard every DOM lookup (`if (!panel || !burger) return;`), make init idempotent with `dataset.ready`/`dataset.bound`/`dataset.scrubBound` sentinels, re-bind on `document.addEventListener('astro:page-load', initX)`.
- Respect `prefers-reduced-motion`: `const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;` (`src/layouts/Gazeta.astro:179`), checked before intervals, spins, and cursor effects.
- Keep ARIA state in sync on every control (`aria-expanded`, `aria-pressed`, `aria-current`, `aria-valuetext`); pause-on-hover/focus for auto-rotating content (WCAG 2.2.2, `Gazeta.astro:289-325`); external links always `target="_blank" rel="noopener noreferrer"`, internal links never.
- Persist chrome across view transitions with `transition:persist` (`#telemetria`, `#radio-box`, `.foot-recibo` in `src/layouts/Gazeta.astro:93,126,153`; `#anel` in `src/components/Cursor.astro:1`) and save/restore media state on `astro:before-swap`/`astro:after-swap` (`Gazeta.astro:813-844`).

## Theme Token Pattern

All color/spacing goes through CSS custom properties in `src/styles/gazeta.css`; never hardcode hex outside the token blocks (the sole accepted exception: inline emblem SVG literals `#200069`/`#ffb703`/`#fff8f7` in `src/layouts/Gazeta.astro:105` and `src/components/AustroBoros.astro`).
- Light set on `:root` (`gazeta.css:39-56`): `--canvas: #fff8f7` (paper), `--ink: #200069`, `--paper: #fff8f7`, `--band: #200069`, `--sol: #ffb703` (amber = highlight fills only), `--coral: #ff6b4a`, `--folha: #2fbf71`.
- Dark set duplicated in two blocks that stay in sync (`gazeta.css:655-680`): the auto block `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {...} }` and the forced block `:root[data-theme="dark"] {...}` — `--canvas: #120033`, `--ink: #edebe7`, `color-scheme: dark`. `data-theme` semantics: absent = auto, `light` = forced day, `dark` = forced night. Add any new token to **both** dark blocks.
- No-flash bootstrap + toggle: `is:inline` head script reads `localStorage.getItem('aurora_tema')` and sets `data-theme` before render (`src/layouts/Gazeta.astro:41-48`); the toggle writes `aurora_tema` with `claro`/`escuro` mapped to `light`/`dark` (`:263-284`). Theme state = attribute + localStorage key `aurora_tema`, nothing else.
- CSS classes: kebab-case, semantic (`leitor-prosa`, `stamp-row`, `navpanel`, `amp-barra`); sheet sections use banner comments `/* ---------- name ---------- */`.

## Astro Idioms

- **`is:inline` for pre-router scripts** — scripts that must run before the router module: the WebKit `startViewTransition` guard (`if (appleWebKit) document.startViewTransition = undefined;` — `src/layouts/Gazeta.astro:52-65`), theme bootstrap, radio/session scripts. 7 `is:inline` blocks exist (`Gazeta.astro` ×5, `src/pages/index.astro:143`, `src/components/Amanhecer.astro`).
- **`<ClientRouter fallback="swap" />`** (`src/layouts/Gazeta.astro:66`) — load-bearing for iOS WebKit (commit `fdb41dd`); never remove the fallback.
- **`set:html` for rich-text CMS bodies**: `{p.html ? <Fragment set:html={p.html} /> : p.corpo.map((par) => <p>{par}</p>)}` (`src/pages/publicacoes/[slug].astro:52`); HTML reaching the page is sanitized upstream by sanitize-html in `scripts/substack.mjs:39-43`. Never `set:html` untrusted strings.
- **Images**: static-import the asset and render `<img>` with intrinsic `width`/`height` + `loading="lazy"` + `decoding="async"` (`src/pages/publicacoes.astro:53`, `src/pages/contato.astro:29`); heroes use `fetchpriority="high"` and stay eager (`src/pages/index.astro:49`). Markdown article images get the same attrs via `scripts/md-img-lazy.mjs`. The `<Image />` component of `astro:assets` is **not** used (verified zero occurrences) — keep the explicit-attrs pattern.
- **Content/media sources**: `glob()` loader + Zod schema (`src/content.config.ts`), `getCollection('ensaios')` behind `getCatalogoEnsaios`, RSS endpoint `rss.xml.js`.
- **Accessibility is a convention, not a phase**: `aria-*` on every control, `sr-only` headings (`src/pages/acervo.astro:15`), focus trap + `inert` backdrop (`src/layouts/Gazeta.astro:185-206`), keyboard scrubbing on the radio progress slider (`:629-640`).

## File-Size Conventions (as-is)

`src/layouts/Gazeta.astro` is a deliberate 913-line single file (chrome, radio, session, audio FX inline); `src/styles/gazeta.css` is a single 767-line sheet; `src/data/radio.json` is 1010 lines of data. New global chrome behavior goes inside `Gazeta.astro`'s script blocks following the `initX()` idiom. Do not prescribe extracting or splitting these files; components stay small and single-purpose (4-317 lines).

## Git Commit Style

- Conventional Commits with scopes, message bodies in Brazilian Portuguese: `fix(mobile): guardar startViewTransition no WebKit (iOS) e usar fallback swap; desligar filtro print-fx em telas (pointer:coarse); cap de 400KB por imagem com lazy + width/height (mobile first)`, `feat(ensaios): publicar tres textos`, `fix(cms): 'body' dos ensaios passa a ser rich-text — o tipo 'markdown' não existe no Pages CMS e derruba o config inteiro (#3)`, `chore(planning): file the 2026-12-13 window report + enable graphify for the re-map`.
- Types in use: `feat`, `fix`, `perf`, `chore`, `docs`, `diag` (temporary probes). Scopes in use: `(cms)`, `(mobile)`, `(radio)`, `(home)`, `(pages)`, `(leitor)`, `(ensaios)`, `(indicacoes)`, `(layout)`, `(ci)`, `(contador)`, `(planning)`, `(graph)`, `(amanhecer)`. Issue refs as `(#3)` suffix.
- Bot/content commits use their own prefixes: `substack: textos novos` (deploy workflow), `acervo: arquiva semana anterior das indicações` (`scripts/arquivar-indicacoes.mjs`), Pages CMS commits (`Update src/data/indicacoes.json (via Pages CMS)`).
- Keep messages short, imperative, and say what changed and why.

---

*Convention analysis: 2026-12-13*
