---
last_mapped_commit: f0d2c5f27964a96f4cd3c0f6c5f42586c8190586
last_mapped_at: 2026-12-12
---
# Coding Conventions

**Analysis Date:** 2026-12-12

Small, hand-maintained Astro static site (~840 lines of source across 6 `.astro` files, 1 data module, 1 CI script, 1 stylesheet). Conventions are informal but consistent. No linter, formatter, or type-checked source files exist — the conventions below are what the code actually does and what new code should continue to do.

## Naming Patterns

**Files:**
- Astro pages: lowercase Portuguese route names — `src/pages/index.astro`, `src/pages/contato.astro`, `src/pages/publicacoes.astro`, `src/pages/404.astro`; dynamic route uses bracket syntax — `src/pages/publicacoes/[slug].astro`
- Layouts: PascalCase — `src/layouts/Gazeta.astro` (one layout only; every page wraps in it)
- Data modules: lowercase — `src/data/site.js` (ESM, named exports), `src/data/indicacoes.json`, `src/data/substack.json` (plain JSON, default-imported)
- CI/tooling scripts: `.mjs` extension, lowercase — `scripts/substack.mjs`
- Images: lowercase, descriptive — `src/assets/img/camoes.jpg`, `src/assets/img/rio-night.jpg`
- Stylesheet: single file, kebab-case matching the layout name — `src/styles/gazeta.css`

**Functions:**
- Use Portuguese verbs for domain logic in data/CI code: `baixar()` in `scripts/substack.mjs:11`, `fmt()` in `src/data/site.js:146`
- Use short arrow-function consts for helpers: `const capa = (c) => ...` (`src/pages/index.astro:26`), `const setPanel = (open, origin) => ...` (`src/layouts/Gazeta.astro:108`)
- Astro lifecycle functions keep their framework names: `export function getStaticPaths()` (`src/pages/publicacoes/[slug].astro:5`)

**Variables:**
- camelCase everywhere. Domain variables are Portuguese: `amostras`, `reais`, `temSubstack` (`src/data/site.js`), `destaque`, `picks`, `mortos` (`src/pages/index.astro`), `antigos`, `mapa`, `todos` (`scripts/substack.mjs`)
- Client-side DOM variables are short English nouns: `burger`, `panel`, `marquee`, `rot`, `cd`, `form` (`src/layouts/Gazeta.astro:100-236`)
- Loop/short-lived bindings are single letters: `p`, `f`, `i`, `l`, `n` in `.map()` callbacks
- The base path is always bound to `const base = import.meta.env.BASE_URL;` at the top of frontmatter in every page that builds links (`src/pages/index.astro:12`, `src/pages/publicacoes/[slug].astro:10`, `src/layouts/Gazeta.astro:17`)

**Types:**
- No TypeScript source files. `tsconfig.json` extends `astro/tsconfigs/strict` for editor IntelliSense only; all frontmatter is plain JavaScript (`---` with no `lang` attribute)
- Data shapes are documented by JSDoc-style block comments at the top of `src/data/site.js`, not by type definitions

## Code Style

**Formatting:**
- No formatter configured (no `.prettierrc`, `biome.json`, or `.editorconfig`). De facto style, enforced by hand:
  - 2-space indentation (all files)
  - Single quotes in JavaScript (`import { site } from '../data/site.js';`)
  - Double quotes for HTML attributes (`<html lang="pt-BR">`) and for string values inside CSS (`url("./fonts/arimo-latin.woff2")`)
  - Semicolons on every JavaScript statement
  - Trailing commas in multi-line object/array literals (`src/data/site.js:44`)
- Line endings: repository stores LF; working tree checks out CRLF because `git config core.autocrlf=true`. There is no `.gitattributes` — do not commit intentional CRLF changes
- Astro frontmatter pattern: imports first, then `const` bindings, then exported `getStaticPaths` if present (`src/pages/publicacoes/[slug].astro:1-14`)

**Linting:**
- Not detected. No ESLint, Biome, or Astro-specific lint config; no lint script in `package.json`; no lint step in `.github/workflows/deploy.yml`
- TypeScript checking: `astro check` is NOT set up — `@astrojs/check` is not a dependency and no `check` script exists. Do not claim type-safety; `tsconfig.json` strictness only affects editors

## Import Organization

**Order:**
1. Stylesheet import first in the layout: `import '../styles/gazeta.css';` (`src/layouts/Gazeta.astro:2`)
2. Layout/component import: `import Gazeta from '../layouts/Gazeta.astro';` (`src/pages/index.astro:2`)
3. Data module: `import { site, posts } from '../data/site.js';` (`src/pages/index.astro:3`)
4. JSON data: `import indicacoes from '../data/indicacoes.json';` (`src/pages/index.astro:4`)
5. Asset imports (images), one per line with a descriptive binding: `import imgCamoes from '../assets/img/camoes.jpg';` (`src/pages/index.astro:5-11`)

**Path Aliases:**
- None. `astro.config.mjs` defines no `resolve.alias` and `tsconfig.json` defines no `paths`. Always use relative imports (`../../layouts/Gazeta.astro` from `src/pages/publicacoes/`)

## Error Handling

**Patterns:**
- Frontmatter/page code never throws — it degrades with nullish fallbacks and ternaries:
  - `const picks = indicacoes.itens ?? [];` (`src/pages/index.astro:25`)
  - `{p.html ? <Fragment set:html={p.html} /> : p.corpo.map(...)}` (`src/pages/publicacoes/[slug].astro:39`) — Substack HTML wins, sample `corpo` array is the fallback
  - Optional chaining and nullish coalescing for possibly-missing fields: `p.link || undefined` (`src/pages/index.astro:121`), `i['content:encoded'] ?? ''` (`scripts/substack.mjs:39`)
  - `.filter(Boolean)` before iterating DOM lookups (`src/layouts/Gazeta.astro:106`)
- CI script (`scripts/substack.mjs`) uses try/catch per feed source with fallback sources (`fontes` array, lines 9-24), then fails soft: emits a GitHub Actions annotation `::warning::` and `process.exit(0)` so the site keeps its previous `src/data/substack.json` instead of breaking the deploy (lines 28-31)
- The sample/real data swap is flag-driven, not error-driven: `site.substackReal` / `site.emailReal` booleans in `src/data/site.js:15-24` gate the "[amostra]" disclaimer UI (`src/pages/publicacoes/[slug].astro:79-84`)

## Logging

**Framework:** plain `console.log` — no logging library

**Patterns:**
- Logging exists only in the CI script `scripts/substack.mjs`: per-source failure lines (20, 22), one GitHub-Actions-formatted warning `::warning::...` (29), and a final count (57)
- No logging in Astro frontmatter or client scripts — the site is static; failures are handled by fallbacks, not logs

## Comments

**When to Comment:**
- Portuguese comments record *why* and *who decided*, not *what*. Examples:
  - Owner directives: `// entrances removed: page is static (owner directive: keep it simple)` (`src/layouts/Gazeta.astro:159`)
  - Data-swap principle: `// feed = backend: mesmo módulo que alimentam índice e leitor (src/data/site.js)` (`src/pages/index.astro:22`)
  - Accessibility intent with feedback-round IDs: `// nav panel: focus trap + focus return (F2)`, `// marquee pause: one-click toggle (WCAG 2.2.2)` (`src/layouts/Gazeta.astro:103,128`)
  - CSS design tokens carry owner-pinned provenance: `--ink: #200069; /* black purple — the single ink (owner-pinned) */` (`src/styles/gazeta.css:29`)
- Follow this: comment decisions and constraints in Portuguese; keep comments current or delete them (stale comments were pruned, e.g. "ledger details remain")

**JSDoc/TSDoc:**
- Block comments at the top of data modules only, describing the module contract: `src/data/site.js:1-9` ("UM PONTO DE TROCA" — single swap point) and `src/data/site.js:26-31` (sample-data disclaimer). Use this pattern for any new data module; no inline JSDoc elsewhere

## Function Design

**Size:** small — helpers are 1-10 lines (`fmt`, `capa`, `nextEdition`); the largest unit is the client `<script>` block in `src/layouts/Gazeta.astro:100-237`, which is a flat sequence of guarded feature blocks, not functions

**Parameters:** arrow consts with minimal params (`(c)`, `(iso, o)`, `(open, origin)`); Astro pages receive props via `Astro.props` destructuring (`const { title, desc } = Astro.props;` — `src/layouts/Gazeta.astro:23`, `const { p } = Astro.props;` — `[slug].astro:9`)

**Return Values:** helpers return values directly; frontmatter bindings are `const` (no reassignment); client script blocks return nothing and mutate the DOM

## Module Design

**Exports:**
- `src/data/site.js` uses named exports only: `export const site = {...}` (line 15) and `export const posts = temSubstack ? reais : amostras;` (line 159). Import with braces everywhere
- JSON files (`src/data/indicacoes.json`, `src/data/substack.json`) are default-imported
- Astro pages export `getStaticPaths` when dynamic (`src/pages/publicacoes/[slug].astro:5`); layouts export nothing

**Barrel Files:** none. Do not add `index.js` barrels — imports go straight to the module file

**Data-shape conventions for new content:**
- Post objects follow the shape in `src/data/site.js:33-50`: `id` (slug, URL-safe), `numero` (zero-padded 3-digit), `data`, `meta`, `titulo`, `resumo`, `tempo`, `corpo` (array of paragraphs), optional `html` (Substack posts only), `lead` (boolean, marks the home-page destaque — consumed at `src/pages/index.astro:24`)
- Legacy unused fields: `tag`, `kws`, and `dest` still exist on sample posts in `src/data/site.js` but **no template reads them** (the tag system was removed site-wide; `kws`/`dest` are dead data). Do not build UI on them; strip them when touching the data
- CSS classes: kebab-case, semantic (`leitor-prosa`, `stamp-row`, `navpanel`); design tokens are `--kebab-case` custom properties in `:root` (`src/styles/gazeta.css:26-45`) — add new colors/spacing as tokens, never raw hex outside `:root`
- Stylesheet sections use banner comments: `/* ---------- section name ---------- */` (e.g. `src/styles/gazeta.css:141`)

## Client Script Conventions

Follow the block pattern in `src/layouts/Gazeta.astro:100-237` for any new interactivity (vanilla JS inside a single `<script>` in the layout, no framework):
- Guard every DOM lookup: `const rot = document.getElementById('rot'); if (rot) { ... }`
- Respect `prefers-reduced-motion`: one `const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;` at the top, checked before intervals/auto-animations
- Every interactive control gets ARIA state kept in sync (`aria-expanded`, `aria-pressed`, `aria-current`, `sr-only` fallbacks for animated content)
- External links always carry `target="_blank" rel="noopener noreferrer"`; internal links never open `_blank`

## Git Commit Style

- Mixed and unenforced: conventional prefixes (`docs:`, `chore:`, `content:`) on planning/agent commits, lowercase English imperative for owner-comment rounds ("remove tag system site-wide (owner: it was only gone from home)"), and Portuguese sentences for content commits ("Atualiza imagens editoriais..."). Keep messages short, lowercase, and say *what changed and why*

---

*Convention analysis: 2026-12-12*
