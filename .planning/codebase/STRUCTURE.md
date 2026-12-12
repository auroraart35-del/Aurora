---
last_mapped_commit: 8b16181af8bbdb0c26cb530b9fa44f9b98efbb59
last_mapped_at: 2026-12-12
---
# Codebase Structure

**Analysis Date:** 2026-12-12

## Directory Layout

```
test2/  (repo: Retolc/aurora-violeta)
├── .github/workflows/     # deploy.yml — GitHub Pages build+deploy on push to main
├── assets/fonts/          # leftover font copies (arimo, bebas-neue) — NOT imported; duplicate of src/styles/fonts
├── dist/                  # build output (gitignored)
├── docs/
│   └── ensaio.md          # owner's group essay — the editorial voice source text
├── public/                # served as-is: favicon.ico, favicon.svg
├── shots/                 # design-review screenshots (gitignored)
├── src/
│   ├── assets/img/        # 12 images (8 used; cruzesousa/dawn/hilda unused) + node_modules/ build-cache junk (gitignored)
│   ├── data/site.js       # THE content module: site config + posts[] (single swap point)
│   ├── layouts/Gazeta.astro  # page shell: header, nav panel, marquee, footer, all client JS
│   ├── pages/
│   │   ├── index.astro        # home: manifesto, destaque, rotator, picks
│   │   ├── publicacoes.astro  # archive index + sample subscribe form + countdown
│   │   ├── publicacoes/[slug].astro  # reader (getStaticPaths per post)
│   │   ├── contato.astro      # email-only contact
│   │   └── 404.astro          # "sem registro"
│   └── styles/
│       ├── fonts/         # 8 self-hosted woff2 (Arimo 400/700, Archivo Black, Bebas Neue)
│       └── gazeta.css     # single stylesheet, design tokens in :root
├── AGENTS.md              # dev-server convention (astro dev --background) + Astro doc links
├── PRODUCT.md             # impeccable product schema — binding brand/world model
├── README.md              # UNTOUCHED Astro starter boilerplate (no project info)
├── astro.config.mjs       # base: '/aurora-violeta/'
├── package.json           # name "aurora-nocturno" (wrong), astro ^7.5.0 only dep
└── tsconfig.json          # astro/tsconfigs/strict
```

## Directory Purposes

**src/pages/:**
- Purpose: file-based routes (5 routes: `/`, `/publicacoes/`, `/publicacoes/<id>/`, `/contato/`, 404)
- Contains: `.astro` templates; frontmatter holds per-page logic (feed split, getStaticPaths, prev/next)
- Key files: `src/pages/index.astro`, `src/pages/publicacoes/[slug].astro`

**src/data/:**
- Purpose: all content + site config (the swap point)
- Contains: one module, `site.js` (140 lines)
- Key files: `src/data/site.js`

**src/layouts/:**
- Purpose: shared chrome + behavior
- Contains: `Gazeta.astro` — the only layout; owns header/marquee/footer and the entire client script
- Key files: `src/layouts/Gazeta.astro`

**src/styles/:**
- Purpose: design system
- Contains: `gazeta.css` (tokens + components), `fonts/` (self-hosted woff2)
- Key files: `src/styles/gazeta.css`

## Key File Locations

**Entry Points:**
- `src/pages/index.astro`: home route
- `src/layouts/Gazeta.astro`: every page's shell (imported by all 5 pages)

**Configuration:**
- `astro.config.mjs`: base path
- `package.json`: scripts (dev/build/preview/astro), engines
- `.github/workflows/deploy.yml`: Pages deploy

**Core Logic:**
- `src/data/site.js`: content model (`site`, `posts`)
- `src/pages/publicacoes/[slug].astro:5-13`: routing + neighbor navigation

**Testing:**
- None (no test files, no runner — see TESTING.md)

## Naming Conventions

**Files:**
- Pages: lowercase Portuguese route names — `publicacoes.astro`, `contato.astro`; dynamic route bracket syntax `[slug].astro`
- Data/style: lowercase single-purpose — `site.js`, `gazeta.css`
- Images: person/subject kebab — `camoes.jpg`, `rio-night.jpg`

**Directories:**
- Standard Astro: `src/pages`, `src/layouts`, `src/data`, `src/assets`, `src/styles`, `public`

**Content/CSS classes:**
- Editorial vocabulary, Portuguese: `.ledger`, `.row`, `.band`, `.cell`, `.plate`, `.leitor`, `.dateline`, `.marquee`, `.pick`
- State/modifier suffixes: `.card`, `.lead`, `.feed`, `.dest` (now orphaned), `r-sq`/`r-po` (cover shapes)

## Where to Add New Code

**New Page:**
- Primary code: `src/pages/<route>.astro` importing `Gazeta` layout
- Wrap in `<Gazeta title=... desc=...>`; use `import.meta.env.BASE_URL` for internal links

**New Content (post, reference, pick):**
- Editorial entries: extend `src/data/site.js` (`posts` array; new named export for new kinds)
- Do NOT hardcode new editorial arrays in page frontmatter (anti-pattern documented in ARCHITECTURE.md)

**New Style:**
- Add to `src/styles/gazeta.css` under a commented section; use the `:root` tokens (`--canvas`, `--ink`, `--hot`, `--sol`, `--coral`, `--green` family) — never new hex values outside the owner world model

**New Image:**
- `src/assets/img/`, imported in frontmatter (`import img from '../assets/img/x.jpg'`) so Astro hashes/optimizes it

## Special Directories

**shots/:**
- Purpose: design-review screenshots (impeccable workflow output)
- Generated: Yes · Committed: No (gitignored)

**dist/:**
- Purpose: build output · Generated: Yes (astro build) · Committed: No

**src/assets/img/node_modules/:**
- Purpose: vite-sync dependency cache that leaked into the source tree
- Generated: Yes (tooling artifact) · Committed: No (matches `node_modules/` ignore rule) — safe to delete, see CONCERNS.md

**assets/fonts/ (repo root):**
- Purpose: orphaned font copies, nothing imports them · Generated: No · Committed: Yes (tracked)

---

*Structure analysis: 2026-12-12*
