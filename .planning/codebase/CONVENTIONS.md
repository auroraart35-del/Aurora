---
last_mapped_commit: 8b16181af8bbdb0c26cb530b9fa44f9b98efbb59
last_mapped_at: 2026-12-12
---
# Coding Conventions

**Analysis Date:** 2026-12-12

## Naming Patterns

**Files:**
- Route files: lowercase Portuguese, kebab where multi-word — `publicacoes.astro`, `contato.astro`; dynamic segments in brackets — `[slug].astro`
- Data/style modules: single lowercase purpose name — `site.js`, `gazeta.css`
- Images: subject kebab lowercase — `camoes.jpg`, `rio-night.jpg`, `glauco.webp`

**Functions:**
- Client script: small named arrow functions assigned to const — `setPanel`, `show`, `tick`, `render`, `nextEdition`, `pad` (`src/layouts/Gazeta.astro:108,175,183,224,231-232`)
- Page frontmatter: top-level `const`, no functions beyond `getStaticPaths` (`src/pages/publicacoes/[slug].astro:5`)

**Variables:**
- Portuguese editorial domain terms: `destaque`, `mortos`, `feed`, `picks`, `publicacoes`, `anterior`/`proxima` (`src/pages/index.astro:14,24-26`, `src/pages/publicacoes/[slug].astro:12-13`)
- CSS custom properties: `--canvas`, `--canvas-deep`, `--ink`, `--hot`, `--sol`, `--coral`, `--green` family (`src/styles/gazeta.css:38+`)

**Types:**
- No type annotations anywhere (plain `.js` data, `.astro` templates); TS strict config exists but has no source to check

## Code Style

**Formatting:**
- No formatter configured (no prettier in deps, no `.prettierrc`). De facto style: 2-space indent, single quotes in JS, template literals for URLs built from `base`

**Linting:**
- No linter configured. `astro check` is available but not run in CI or scripts.

## Import Organization

**Order (consistent across all pages):**
1. Layout (`import Gazeta from '../layouts/Gazeta.astro'`)
2. Data (`import { posts, site } from '../data/site.js'`)
3. Image assets (`import imgX from '../assets/img/x.jpg'`)
4. Config consts (`const base = import.meta.env.BASE_URL`)

**Path Aliases:**
- None — all relative paths (`../`, `../../` from `[slug].astro`)

## Error Handling

**Patterns:**
- Static-render guarantees: no try/catch anywhere; degradation is by design — endpoint prev/next placeholders (`src/pages/publicacoes/[slug].astro:60-76`), 404 page (`src/pages/404.astro`)
- Client guards before touching DOM: `if (sun)`, `if (form)`, `if (cd)`, `?.` optional chaining (`src/layouts/Gazeta.astro:143,159,201,210`)
- Sample states are announced honestly, never faked (`src/layouts/Gazeta.astro:212-218`)

## Logging

**Framework:** none (no console.* in shipped code)

**Patterns:**
- Not applicable — static site with no runtime service

## Comments

**When to Comment:**
- File-header block comments explaining the owner world model and design discipline (`src/styles/gazeta.css:1-6`, `src/data/site.js:1-9`)
- Inline comments cite the owner directive or accessibility rule they implement ("owner directive: keep it simple", "WCAG 2.2.2", "F2/F4/F5" review-round refs) (`src/layouts/Gazeta.astro:103,128,163,165,199,208`)
- Sample data always carries `// AMOSTRA — trocar pelo ...` swap instructions (`src/data/site.js:13,16,22-27`)

**JSDoc/TSDoc:**
- Not used. The `site.js` header comment plays that role for the content module.

## Function Design

**Size:** client handlers are 5-20 lines; the whole interactive surface is one `<script>` block (~140 lines, `src/layouts/Gazeta.astro:100-242`)

**Parameters:** positional consts; data passed via `data-items` JSON attribute into the rotator (`src/pages/index.astro:85`, parsed `src/layouts/Gazeta.astro:168`)

**Return Values:** render functions return nothing (write to DOM); `nextEdition()` returns a Date

## Module Design

**Exports:** named ESM exports only — `export const site`, `export const posts` (`src/data/site.js:11,28`); no default exports, no barrel files

**Barrel Files:** none

## Content Voice (binding, from PRODUCT.md)

- Portuguese (BR) only; cold/digital/technical/cryptic register; never corporate or poetic-marketing
- Banned words: "prancha", "gazeta" (as framing), "cavaleiros do sol"
- Single ink on cream paper; amber only for highlights; times always carry BRT
- Every sample value labeled `[amostra]` and swapped via `src/data/site.js`

---

*Convention analysis: 2026-12-12*
