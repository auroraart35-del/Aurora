---
last_mapped_commit: e069483584f592342395b207bb30cb3047cc7864
last_mapped_at: 2026-12-12
---
# Coding Conventions

**Analysis Date:** 2026-12-12

## Naming Patterns

**Files:**
- Pages: lowercase, no separators — `src/pages/index.astro`, `src/pages/contato.astro`, `src/pages/publicacoes.astro`; the error page uses the Astro-reserved name `src/pages/404.astro`.
- Dynamic routes: bracketed slug — `src/pages/publicacoes/[slug].astro`.
- Layouts: PascalCase — `src/layouts/Gazeta.astro` (the only layout).
- Data: lowercase singular — `src/data/site.js` (the only data module).
- Styles: one global stylesheet per design system — `src/styles/gazeta.css`; fonts co-located in `src/styles/fonts/` named `<family>-<weight>-<subset>.woff2` (e.g. `archivo-black-400-latin.woff2`, `arimo-700-latin-ext.woff2`).
- Images: lowercase, descriptive, `.jpg`/`.webp` only — `src/assets/img/rio-night.jpg`, `src/assets/img/deleuze.webp`.
- Post `id`s are kebab-case slugs because they become URL paths (`forma-energetica-do-mundo`, `cartas-dos-navegadores`).

**Functions:**
- The only named function export in the codebase is `getStaticPaths` in `src/pages/publicacoes/[slug].astro` (`export function getStaticPaths()`).
- Client JS uses arrow functions assigned to `const` inside the single inline `<script>` of `src/layouts/Gazeta.astro` (`const setPanel = (open, origin) => {...}`, `const tick = () => {...}`, `const nextEdition = () => {...}`).
- There is no `src/components/` directory. Do not create component files: every page composes directly from `src/layouts/Gazeta.astro` + `src/styles/gazeta.css`. Extract a component only if markup is genuinely reused across pages.

**Variables:**
- camelCase in all JS: `gazetaLines`, `lastFocus`, `nextEdition`, `destaque`, `mortos`, `feed`, `picks`.
- Data keys are single Portuguese words, unaccented: `id`, `numero`, `tag`, `data`, `meta`, `titulo`, `resumo`, `tempo`, `kws`, `lead`, `dest`, `corpo` (see `src/data/site.js`).
- Display numbers are zero-padded strings (`numero: '007'`); dates are pre-formatted pt-BR strings (`data: '04 dez 2026'`, `meta: 'turno 03:00 · 04.12.'`). Dates are never computed at build time for display — the "hoje" dateline is rendered client-side (`src/layouts/Gazeta.astro`, "dateline date" block) so a static deploy never lies about today.
- CSS custom properties live on `:root` in `src/styles/gazeta.css` as `--<role>`: `--canvas`, `--canvas-deep`, `--ink`, `--paper`, `--ink-dim`, `--hot`, `--band`, `--band-deep`, `--sol`, `--coral`, `--folha`, `--dither-mid`, `--focus`, `--crest-turn`. Owner-pinned tokens: cream paper `#fff8f7`, single ink `#200069`, amber `#ffb703` (highlight fills only), coral `#ff6b4a` + green `#2fbf71` as micro-accents. Never introduce a new hex value outside `:root`.

**Types:**
- No `.ts` files and no type annotations anywhere. `tsconfig.json` extends `astro/tsconfigs/strict` and `astro.config.mjs` opens with `// @ts-check` — editor-time checking only, no build-time type gate.
- If TypeScript is ever added, install `@astrojs/check` and `typescript` as devDependencies first; until then JSDoc-style block comments are the type documentation (see `src/data/site.js`).

## Code Style

**Formatting:**
- No formatter is configured: no `.prettierrc*`, no `eslint.config.*`/`.eslintrc*`, no `biome.json`, no `.editorconfig` (verified 2026-12-12). Match the surrounding file.
- Observed baseline: 2-space indent; single quotes in JS and `.astro` frontmatter; double quotes in HTML attributes; semicolons in JS; trailing commas in multi-line arrays/objects (`src/data/site.js`).
- Line endings are mixed (CRLF in `src/layouts/Gazeta.astro`, `src/pages/index.astro`, `src/styles/gazeta.css`; LF elsewhere; `git config core.autocrlf=true`). Do not normalize line endings inside unrelated edits — it produces whole-file diffs.
- `.astro` file structure: frontmatter `---` block first (imports → constants → `Astro.props` destructuring), then markup.
- Every page and the layout resolve `const base = import.meta.env.BASE_URL;` and prefix every internal link with it (`` href={`${base}publicacoes/`} ``). Never hardcode `/Aurora/` or `/` in an href — the base is env-driven via `ASTRO_BASE` (`astro.config.mjs`, set in `.github/workflows/deploy.yml`).
- Internal directory links carry trailing slashes (`` `${base}publicacoes/` ``) — the site builds with trailing slashes.

**Linting:**
- Not detected. No linter runs locally or in CI.
- The only automated gate is `npm run build` in `.github/workflows/deploy.yml` (Build step, `ASTRO_BASE: /Aurora/`, then Pages deploy). A failed build is the only machine-checked convention violation.
- If linting is added, wire it as a CI step next to Build — a check that only runs on one machine is not a convention.

**Component & frontmatter conventions (Astro-specific):**
- Pages are thin: frontmatter (imports, `base`, data slicing) + `<Gazeta title=... desc=...>` wrapper + sections. All chrome — header, footer, marquee, SVG print filters, the client `<script>` — lives in `src/layouts/Gazeta.astro`; never duplicate it in a page.
- Pass both `title` and `desc` to every `<Gazeta>` usage; `desc` becomes `<meta name="description">`.
- Client interactivity is one inline `<script>` at the bottom of `src/layouts/Gazeta.astro`, guarded by element existence (`if (sun)`, `if (form)`, `if (cd)`). Add new interactive features there, not as per-page scripts.
- Accessibility is a convention, not an option: interactive elements carry ARIA state (`aria-expanded`, `aria-pressed`, `aria-current`, `aria-live`, `aria-label`, `role="status"`); every auto-motion piece has a visible pause control (marquee `#mpause`, rotator `#rpause`); `prefers-reduced-motion` is honored in JS (`const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches`) and in CSS (`@media (prefers-reduced-motion: reduce)` blocks in `src/styles/gazeta.css`); tap targets ≥44px via `::before` hit areas; `.sr-only` utility for screen-reader text.
- CSS class naming: flat kebab-case, descendant-prefixed by component (`.leitor`, `.leitor-nav`, `.leitor-prosa`, `.navpanel`, `.ledger.feed`). Section banners use `/* ---------- name ---------- */`. Responsive boundary is one breakpoint: `@media (max-width: 680px)`.
- Copy is pt-BR only (`<html lang="pt-BR">` in `src/layouts/Gazeta.astro`). Voice rules are binding (`PRODUCT.md`): cold, digital, technical; never corporate, never sales copy; banned words: "prancha", "gazeta" (print framing), "cavaleiros do sol". Times always carry BRT. Sample content is labeled `[amostra]` in the UI.

## Import Organization

**Order:**
1. Layout (first import in every page): `import Gazeta from '../layouts/Gazeta.astro';`
2. Data module: `import { site } from '../data/site.js';` / `import { posts } from '../data/site.js';`
3. Images, one import per file, named `img<Subject>`: `import imgRio from '../assets/img/rio-night.jpg';`
4. Then frontmatter constants: `const base = import.meta.env.BASE_URL;` and data slicing.
   In the layout itself the order is: stylesheet first (`import '../styles/gazeta.css';`), then data (`import { site } from '../data/site.js';`).
   Reference: `src/pages/contato.astro`, `src/pages/index.astro`, `src/pages/publicacoes/[slug].astro`.

**Path Aliases:**
- None. All imports are relative (`../layouts/`, `../data/site.js`, `../assets/img/`, `../../layouts/` from `src/pages/publicacoes/`). Do not add alias configuration; keep relative paths.
- Images go through Astro's asset pipeline: use the imported object's `.src` (`<img src={imgRio.src} alt="..." />`), never a string path to a file under `src/`.

## Error Handling

**Patterns:**
- No `try`/`catch` and no `throw` anywhere in authored `src/` code (verified 2026-12-12; the only grep hits are the untracked Vite cache under `src/assets/img/node_modules/`, scheduled for removal by HYG-04). The site is fully static; there is no runtime error surface to handle.
- Guard DOM lookups before wiring: `const sun = document.getElementById('sun'); if (sun) { ... }` (`src/layouts/Gazeta.astro`).
- Optional chaining for possibly-missing nodes: `panel.querySelector('a')?.focus()`, `document.getElementById('ler-manifesto')?.addEventListener(...)`.
- Filter defensively when collecting elements: `[...].filter(Boolean)` for the inert backdrop list in the focus-trap code.
- Templates render explicit empty states instead of broken links: `anterior ? (<a ...>) : (<span class="vazio">...)` in `src/pages/publicacoes/[slug].astro` (prev/next reader nav).
- The error page is designed copy, not a stack trace: `src/pages/404.astro` ("404 · sem registro"). Keep error states in the site's voice and give them recovery links (`.go` buttons).

## Logging

**Framework:** None. No `console.*` calls exist in authored source (`src/pages/`, `src/layouts/`, `src/data/`, `astro.config.mjs`).

**Patterns:**
- Do not add logging to shipped code. The build output (`astro build`) and the CI deploy log (`.github/workflows/deploy.yml`) are the only logs this project produces.
- For debugging, use the dev server per `AGENTS.md`: `astro dev --background`, then `astro dev status` / `astro dev logs` / `astro dev stop`. A dev server is already running on :4324 — do not start a second one.

## Comments

**When to Comment:**
- Requirement-marker comments tie code to planning docs and must survive edits: `// nav panel: focus trap + focus return (F2)`, `// sample form: no backend — honest states, result announced, value kept (F1)`, `/* ---------- mobile tap targets (F8: ≥44px hit areas) ---------- */` (markers in `src/layouts/Gazeta.astro` and `src/styles/gazeta.css`; the F-numbering traces to the owner review rounds recorded in git history).
- Swap-point documentation is mandatory in `src/data/site.js`: every sample field carries an `AMOSTRA —` comment saying what replaces it (`substackReal`, `emailReal`, the whole `posts` array). Preserve these when editing the data module.
- Owner decisions are recorded with date and rationale: `owner world model (2026-12-11): ...` header in `src/styles/gazeta.css`; `// entrances removed: page is static (owner directive: keep it simple)` in `src/layouts/Gazeta.astro`. Record owner-driven changes the same way (what/why/source) — never silently.
- Comment language follows the block: content and owner rationale in Portuguese (`src/data/site.js`); technical and requirement markers in English (`src/layouts/Gazeta.astro`, `src/styles/gazeta.css`).

**JSDoc/TSDoc:**
- Block comments at the top of data modules state the module contract: the `src/data/site.js` header documents the "UM PONTO DE TROCA" (single swap point) principle — the index (`src/pages/publicacoes.astro`) and the reader (`src/pages/publicacoes/[slug].astro`) read this same module; when the Substack feed exists, swap the data and the pages do not change. Keep this header accurate whenever the data layer changes.
- No inline `@param`/`@returns` JSDoc; functions are small and self-documenting.

## Function Design

**Size:**
- Client functions are one-screen arrows inside the layout script (`setPanel`, `tick`, `render`, `nextEdition` in `src/layouts/Gazeta.astro`). Keep each under ~20 lines; split into a new `const` arrow when it grows.
- Frontmatter logic is limited to data slicing: `feed.find(f => f.lead)`, `posts.findIndex((x) => x.id === p.id)`, `posts.map(...)` (`src/pages/index.astro`, `src/pages/publicacoes/[slug].astro`). No loops with side effects in frontmatter.

**Parameters:**
- Destructure Astro props at the top of frontmatter: `const { title, desc } = Astro.props;` (`src/layouts/Gazeta.astro`), `const { p } = Astro.props;` (`src/pages/publicacoes/[slug].astro`).
- `getStaticPaths` returns `{ params: { slug: p.id }, props: { p } }` — pass the whole post object as `p`, not individual fields.

**Return Values:**
- Template conditionals render both branches — an `<a>` when data exists, a `<span class="vazio">` placeholder when it does not (leitor prev/next nav in `src/pages/publicacoes/[slug].astro`).
- Client functions mutate the DOM and return nothing; state lives in closure variables (`let idx = 0, pinned = false;` in the rotator block).

## Module Design

**Exports:**
- `src/data/site.js` is the only data module with named exports: `site` (channel config — `nome`, `substack`, `substackReal`, `email`, `emailReal`, `protocolo`) and `posts` (array, most recent first). The home feed (`src/pages/index.astro`), the index (`src/pages/publicacoes.astro`) and the reader (`src/pages/publicacoes/[slug].astro`) all import from it — never fork post data into a page.
- `src/layouts/Gazeta.astro` is the only layout; pages import it as the default component.
- `src/styles/gazeta.css` is imported exactly once (in the layout). Pages add no `<style>` blocks; one-off spacing uses inline `style="..."` attributes (existing pattern, e.g. `style="margin-top: 22px;"` in `src/pages/404.astro`).

**Barrel Files:**
- None — do not add any. With one layout, one data module and one stylesheet, an index file is pure overhead.
- New pages go in `src/pages/` (placement rules: `.planning/codebase/STRUCTURE.md`); new shared data goes into `src/data/site.js` until a second data domain appears, then one module per domain in `src/data/`, same named-export style.

**Known hygiene items — do not propagate:**
- `package.json` still carries the starter name `aurora-nocturno` and `README.md` is Astro boilerplate; both are tracked for correction by HYG-06 in `.planning/REQUIREMENTS.md`.
- Unused assets exist and must not be imported or referenced: `src/assets/img/cruzesousa.jpg`, `src/assets/img/dawn.jpg`, `src/assets/img/hilda.jpg`, the orphaned root `assets/fonts/`, and the `src/assets/img/node_modules/` Vite cache — all scheduled for removal by HYG-04.
- The X social stamp in `src/pages/index.astro` is labeled "Aurora no X" but links to Substack (HYG-05); when fixing it, change label and href together — do not copy the mismatched pattern.

---

*Convention analysis: 2026-12-12*
