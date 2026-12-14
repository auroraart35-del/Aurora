<!-- generated-by: gsd-doc-writer -->
# Architecture

**Project:** Aurora Coletivo (`aurora`, Astro 7.5) · **Date:** 2026-12-13

## System overview

Aurora Coletivo is a purely static, Portuguese-language (pt-BR) newspaper-style site for an anonymous digital collective: Astro 7 generates 12 HTML pages plus `dist/rss.xml` with no server runtime, no SSR and no framework islands. Content arrives from three sources, all of which land as files in git: a **Substack RSS feed imported at deploy time** (`scripts/substack.mjs`, run by CI every six hours), a **JSON data layer edited in-browser through Pages CMS** (`.pages.yml`, 10 collections writing `src/data/*.json` and `src/content/ensaios/*.md`), and **markdown ensaios** in the `ensaios` content collection (schema in `src/content.config.ts`). The architectural style is *static generation plus a deploy-time import seam*: pages read a single data module (`src/data/site.js`, declared in its own header as "UM PONTO DE TROCA") that swaps demo samples for real Substack posts depending on whether `src/data/substack.json` is filled, so switching backends changes zero page code. All client behavior is vanilla JS inside `.astro` files — the layout shell hosts the radio player, theme toggle, marquee, counter and view-transition plumbing. Output is published to two hosts from the same build: Vercel at `https://www.ligaurora.com.br` (base `/`, primary) and a GitHub Pages mirror published by `deploy.yml` — its artifact ships `public/CNAME` (`www.ligaurora.com.br`), so Pages serves the custom domain at the root, not under a `/Aurora/` prefix (that legacy prefix, `ASTRO_BASE`, was deliberately deleted in `2ff2087`).

## Component diagram

```mermaid
graph TD
    IMP[scripts/substack.mjs<br/>deploy-time RSS import] --> SITE[src/data/site.js<br/>swap point: posts, site]
    CMS[Pages CMS<br/>.pages.yml] --> STORES[src/data/*.json<br/>12 JSON stores]
    CMS --> MD[src/content/ensaios/*.md<br/>collection]
    STORES --> SITE
    MD --> ENS[src/data/ensaios.js<br/>unified catalogue + editions]
    SITE --> ENS
    STORES --> PAGES
    ENS --> PAGES[src/pages/**<br/>9 routes + rss.xml.js]
    PAGES --> LAYOUT[src/layouts/Gazeta.astro<br/>single shell + radio + theme]
    LAYOUT --> DIST[dist/ 12 HTML + rss.xml<br/>Vercel / + Pages / via CNAME]
```

## Layers

**Routes — `src/pages/` (9 `.astro` + 1 `.js` endpoint).** Each page assembles data in its frontmatter and wraps all markup in the shell. `index.astro` (164), `acervo.astro` (177), `publicacoes.astro` (60), `publicacoes/[slug].astro` (99), `edicoes.astro` (63), `edicoes/[slug].astro` (51), `ensaios/[...slug].astro` (101), `contato.astro` (36), `404.astro` (20), `rss.xml.js` (26).

**Layout shell — `src/layouts/Gazeta.astro` (925 lines).** Exactly one layout; every page imports it. Head: og preview meta (`:36-48`: title/description/canonical/`og:image` — per-page cover image, default `public/og-aurora.png`, plus `twitter:card`), theme bootstrap (`:52-59`), WebKit view-transition guard (`:64-76`), `<ClientRouter fallback="swap" />` (`:77`), favicon/RSS links (`:61-63`). Body: print-texture SVG filters (`:81-101`), telemetry ticker (`:104-112`), header/nav + nav panel (`:114-131`), `<slot />` (`:133-135`), Rádio Aurora player (`:137-156`, track list serialized into `data-list` at `:137`), `<Anos2000 />` + `<Cursor />` (`:158-159`), footer with session receipt (`:161-168`), pinned marquee fed by `faixa.json` (`:170-186`). Script blocks: module chrome (`:189-459` — nav focus trap, theme toggle `:275-297`, mortos rotator `:300-344`, sample-form state, sun-tilt), inline radio player (`:460-816`), inline persistence/session block (`:817-922`), and the bundled retro-SFX module `src/scripts/retro-audio.js` (`:923`, 75 lines, Web Audio oscillator blips). `src/content.config.ts` carries the ensaios schema.

**Components — `src/components/` (5, zero-framework).** `LeitorTools.astro` (317, citation copy + sidenotes rail at ≥1100px), `Amanhecer.astro` (205, canvas dawn on the home page), `Cursor.astro` (58, mouse-only ring, `pointer: fine`), `Anos2000.astro` (39, Abacus counter + `#tema-toggle` + 88×31 site button), `AustroBoros.astro` (4, sun emblem button).

**Data layer — `src/data/` (14 files = 12 JSON stores + 2 modules).** Stores: `site.json`, `substack.json`, `indicacoes.json`, `indicacoes_acervo.json`, `muertos.json`, `contato.json`, `datelines.json`, `faixa.json`, `radio.json` (144 tracks), `edicoes.json`, `edicoes_lista.json`, `sobre.json`. Modules: `site.js` (194) and `ensaios.js` (130). The JSON files *are* the store — versioned in git, written by Pages CMS and by the CI scripts, read by pages at build time. Leaf layer: `site.js` imports the JSON; `ensaios.js` additionally imports `astro:content` and `site.js`.

**Content collections — `src/content/ensaios/` (4 `.md`).** YAML frontmatter validated by the Zod schema in `src/content.config.ts` (19 lines: `titulo`, `resumo`, `autor` default `Aurora Coletivo`, `data` coerced to date, `edicao`, `dossie`, `tag`, `destaque`), loaded by the `glob` loader.

**Styles — `src/styles/`.** One stylesheet, `gazeta.css` (767 lines), imported exactly once at `src/layouts/Gazeta.astro:3`; tokens in `:root` (`--canvas` `#fff8f7`, `--ink` `#200069`, `--sol` `#ffb703`), radical 12px reset (`:58-64`), 125% root size at ≥900px (`:681-683`), two dark blocks in sync (auto `prefers-color-scheme` at `:657-668` and forced `data-theme="dark"` at `:670-679`: ground `#120033`, ink `#edebe7`); self-hosted fonts in `src/styles/fonts/` (4 woff2 — arimo 400/700 aliased to "Verdana", archivo-black ×2 for display).

**Build scripts + CI — `scripts/` (4 files, 262 lines), `.github/workflows/` (3 files, 131 lines).** CI *is* the backend: import, archive, counter reset, build, deploy.

## Data flow

**Build-time generation path.** `astro build` walks `src/pages/**`; each route's frontmatter pulls from the data layer (`src/pages/index.astro:2-9`). `src/data/site.js:15` decides the feed (`temSubstack = substack.length > 0`) and `:194` exports `posts = temSubstack ? reais : amostras`; real entries are normalized in `site.js` — entity decoding (`dec`, `:144`), author extraction from the body (`extrairAutor`, `:161`), running numbers, pt-BR dates in `America/Sao_Paulo` (`fmt`, `:142`), edition mapping from `edicoes_lista.json` (`:168`). `getCatalogoEnsaios()` (`src/data/ensaios.js:36-92`) merges collection entries with `posts`, sorts by `pubDate` newest-first and assigns a running `numero`, tagging each item `origem: 'colecao' | 'publicacao'`. `getStaticPaths` in `publicacoes/[slug].astro:5-7`, `edicoes/[slug].astro:4-8` and `ensaios/[...slug].astro:7-15` fans the catalogue out into static pages; `src/pages/rss.xml.js:5-25` serializes the same catalogue to RSS (`<language>pt-BR</language>`, edition names as categories). Output: `dist/` — 12 HTML + `rss.xml` + `_astro/` (11 files, ~930 KB: 4 woff2, 3 js, 1 css, 3 jpg). `edicoes_lista.json` is currently `[]`, so `/edicoes/<slug>/` pages exist only for items carrying an `edicao`/`dossie`.

**Substack import path (deploy-time).** `deploy.yml` (push to `main`, `workflow_dispatch`, cron `17 */6 * * *`) runs `node scripts/substack.mjs` before the build: fetch `https://orgaoaurora.substack.com/feed`, falling back to an allorigins proxy because GitHub's IPs are usually 403 (`:6-25`); on total failure print a `::warning::` and exit 0, keeping the previous file (`:28-31`). Items are parsed with `fast-xml-parser`, sanitized with a `sanitize-html` allowlist that adds `img`/`figure` and strips subscribe/share links (`:39-43`), keyed by a slug derived from the post URL, merged into the existing map (never losing older texts), sorted newest-first and written to `src/data/substack.json`; the workflow commits it as `github-actions[bot]` ("substack: textos novos") and pushes. The next build reads it through `site.js` — pages never touch the feed.

**CMS write path.** Pages CMS edits through `.pages.yml` (279 lines): media `input: public/uploads` → `output: /uploads` (`:1-3`, 46 committed files) and 10 collections (`:5-279`) — nine `type: file`, `format: json` collections writing `src/data/indicacoes.json`, `site.json`, `sobre.json`, `muertos.json`, `contato.json`, `datelines.json`, `edicoes.json`, `faixa.json`, `edicoes_lista.json` (`list: true`), plus one `type: collection`, `format: yaml-frontmatter` collection `ensaios` writing `src/content/ensaios/{primary}.md` with `body` as `rich-text` (`:248`). Edits land on `main` → `deploy.yml` rebuilds → both hosts republish. The config no longer carries the old `zerar-contador` action button — the Pages CMS editor rewrote `.pages.yml` on its first save (`8f17601`) and dropped the un-modeled `actions:` block (the rewrite's own risk, realized); `zerar-contador.yml` now fires only via manual `workflow_dispatch`.

**Weekly archiving path.** `arquivar-indicacoes.yml` (cron `0 8 * * 1` = Mondays 05:00 BRT, plus any push touching `src/data/indicacoes.json`, plus dispatch) runs `scripts/arquivar-indicacoes.mjs`: when the week number changed, it walks git history to recover each week's final state (`parseJsonSafe`, defensive empty-array fallbacks, `:17-38`) and appends it to `src/data/indicacoes_acervo.json`, committed by the bot with `git pull --rebase`. `src/pages/acervo.astro` renders that archive; the shell counts weeks + current picks for the telemetry ticker.

**Reader rendering path.** Readers receive their item via `Astro.props`. `publicacoes/[slug].astro` renders sanitized Substack HTML with `<Fragment set:html={p.html} />` and falls back to `p.corpo` paragraphs (`:52`); `ensaios/[...slug].astro:61` renders the collection entry with `<Content />` from `astro:content`. Prev/next navigation is catalogue position (newest-first: `catalogo[i + 1]` older, `catalogo[i - 1]` newer, `publicacoes/[slug].astro:14-17`), with explicit "older end" placeholders instead of dead links (`publicacoes/[slug].astro:74-91`). `<LeitorTools />` adds selection-to-citation copying (clipboard API with an `execCommand` fallback) and a sidenotes rail that mounts only under `matchMedia('(min-width: 1100px)')` (`LeitorTools.astro:85`), tearing its listeners down and re-binding on `astro:page-load` (`:315`). When `site.substackReal` is false the reader displays an "amostra" notice (`publicacoes/[slug].astro:95-97`) instead of presenting demo texts as published; the index and index pages carry no such notice.

**Radio path (runtime, serverless).** The shell serializes `src/data/radio.json` into `#radio-box` `data-list` (`Gazeta.astro:126`); the inline player filters by channel (`genz` / `millennials`), builds a no-repeat shuffle per channel that avoids same-artist neighbours (`:490`, `:709`), and drives one `<audio>` element (`:144`). Sources are static files: 23 local MP3s in `public/audio/` and 121 public Cloudflare R2 URLs (`https://pub-…r2.dev/*.mp3`) — no API, no streaming server. `audio` `error` events skip to the next track (`:739`); an empty channel shows "nenhuma faixa disponível" (`:463`).

**Runtime state (browser only, no server session).** Theme: `localStorage.aurora_tema` (`claro`/`escuro`) applied to `data-theme` on `<html>` before first paint (`Gazeta.astro:52-59`); absent = follow the OS. Radio: `sessionStorage.aurora_radio_q_<canal>`, `aurora_radio_pos`, `aurora_radio_state` + `localStorage.aurora_radio_canal`, `aurora_radio_vol`. Visit counter: Abacus (`abacus.jasoncameron.dev`, registry `ligaurora.com.br/visitantes2`) — `hit` once per session, only on `*.ligaurora.com.br`; `?dev=1` sets `localStorage.aurora_dev` so that browser only reads the value (`Anos2000.astro:22-32`). Session receipt in the footer: `sessionStorage.aurora_sessao_inicio`. No cookies, no auth, no server state.

## Key abstractions

| Abstraction | Location | Purpose |
|---|---|---|
| `posts` / `site` | `src/data/site.js:194`, `:17` | The backend swap point. `posts` is the demo `amostras` array (`:28`) while `substack.json` is empty, real posts once it fills; `site.substackReal` (`:19`) drives every "amostra" notice. Pages consume these and nothing else. |
| `getCatalogoEnsaios()` | `src/data/ensaios.js:36-92` | One ranked catalogue of everything published, whatever its source: `origem`, running `numero`, pt-BR date, reading time, URL, edition. Consumed by index, both indexes, both readers, the editions routes and the RSS endpoint. |
| `getEdicoes()` / `slugifyEdicao()` | `src/data/ensaios.js:94-131`, `:5-13` | Thematic editions become routes: config list + `edicao`/`dossie` frontmatter merge into `{slug, titulo, itens[]}`; the slug function strips accents (NFD, `a-z0-9-` only) and is shared by generation and readers. |
| Catalogue fan-out | `getStaticPaths` in the three dynamic routes | The only route generators: catalogue items → static pages, props carried into the reader. |
| Layout shell | `src/layouts/Gazeta.astro` | The single document template and host of shared chrome and behavior; pages supply only `title`/`desc` props plus a slot. |
| View-transition-safe JS | `initChrome()` `Gazeta.astro:212-285`, rebind at `:358`, `LeitorTools.astro:315`, `Anos2000.astro:38` | `ClientRouter` swaps `<body>`, so per-element init is guarded by `el.dataset.ready === '1'` and re-invoked on every `astro:page-load`; document-level listeners survive and re-query the live element; long-lived DOM uses `transition:persist` (`#telemetria`, `#radio-box`, `.foot-recibo`). |
| Print texture | `Gazeta.astro:81-101`, `gazeta.css:84-95` | Newsprint look via SVG filters (`#print-fx`, `#stamp-fx`, `#dither-3`) applied to `.layer-wrap` — desktop-only. |
| Theme tokens + toggle | `gazeta.css:38-56`, `:657-679`; `Gazeta.astro:52-59`, `:275-297` | Light is the default ground; night inverts ground/ink through tokens, resolved either by the OS media query or by the footer button writing `aurora_tema`. |
| `capa()` | `src/pages/index.astro:13`, `src/pages/acervo.astro:7` | Prefixes `BASE_URL` to CMS-uploaded paths (`/uploads/...`) and passes absolute `http(s)` URLs through. |
| BASE_URL discipline | every page + shell, e.g. `Gazeta.astro:9` | All internal links and asset URLs are built from `import.meta.env.BASE_URL` (base `/` on every host, so links come out root-absolute — valid because both hosts serve at the root). |

## Entry points

- **Build/dev:** `astro.config.mjs` (canonical `site` URL only — no `base`, the host supplies it) + `package.json` scripts `dev` / `build` / `preview`; `npm run dev` (AGENTS.md prescribes `astro dev --background`) → `dist/`.
- **Site root:** `src/pages/index.astro` — dateline, `<Amanhecer />` canvas, social cells, manifesto, dead-people rotator, editions teaser, picks grid, subscribe CTA.
- **Feed endpoint:** `src/pages/rss.xml.js` (`GET` at build) → `dist/rss.xml`, linked from the shell head.
- **Import/archival pipelines:** `scripts/substack.mjs` (every 6 h in `deploy.yml`), `scripts/arquivar-indicacoes.mjs` (Mondays 05:00 BRT + on `indicacoes.json` pushes) — writers of `src/data/substack.json` / `indicacoes_acervo.json`, committed by the Actions bot.
- **Maintenance scripts (manual):** `scripts/optimize-images.mjs` (400 KB per-image cap, heroes at 1600w, PNG siblings as `.jpg`, originals kept) and `scripts/md-img-lazy.mjs` (rewrites `![alt](/uploads/…)` shorthand into `<img loading="lazy" decoding="async" width height>` in `src/content/**`). Both import `sharp`, which resolves through Astro's image-service dependency rather than the root manifest.
- **Deployment:** `.github/workflows/deploy.yml` → GitHub Pages (artifact ships `public/CNAME` → custom domain at the root); Vercel (primary, base `/`, `www.ligaurora.com.br`, same `npm run build`; no committed `vercel.json` — platform config lives on the host).
- **Admin:** the Pages CMS editor is external (GitHub OAuth, pushes to `main`); the repo ships config only — there is no `/admin` route.

## Mobile render-safety rules

1. **WebKit view-transition guard.** An inline head script deletes `document.startViewTransition` on any Apple-WebKit browser (incl. `MacIntel` with touch) so iOS never takes the compositing path that paints blank (`Gazeta.astro:64-76`); `<ClientRouter fallback="swap" />` (`:77`) keeps navigation working with the API disabled. `is:inline` is mandatory — it must run before the router module reads its support check.
2. **Print-fx off on touch.** `.layer-wrap { filter: none }` under `(pointer: coarse), (max-width: 680px)` (`gazeta.css:95`) and under `prefers-reduced-motion` (`:89`) — WebKit rasterizes SVG filters in software, and the sheet warp is the dominant paint cost on phones.
3. **Payload caps.** No referenced raster over 400 KB (`optimize-images.mjs`); lazy + intrinsic dimensions on markdown images (`md-img-lazy.mjs`); `dist/_astro` lands at ~960 KB across 11 files.
4. **Canvas restraint.** `Amanhecer.astro` stops drawing when offscreen (`IntersectionObserver`, `:170-177`) or when the tab is hidden (`visibilitychange`, `:177`), and respects `prefers-reduced-motion` (`:163`).
5. **Every animation is pausable** (WCAG 2.2.2): marquee pause button (`Gazeta.astro:228-240`), rotator pause, ring cursor gated to `pointer: fine`, `prefers-reduced-motion` disables tilt/rotation/filters.
6. **Type scale tuned for small screens:** 12px base reset with the scale carried by borders (`gazeta.css:58-64`), 125% root only at ≥900px (`:681-683`), sidenotes only at ≥1100px (`:729`).

## Directory structure rationale

```text
Aurora/
├── astro.config.mjs          # canonical site URL only; base comes from the host
├── package.json              # astro 7.5, @astrojs/rss, fast-xml-parser, sanitize-html; engines node >=22.23.4
├── tsconfig.json             # extends astro/tsconfigs/strict
├── .pages.yml                # Pages CMS: media /uploads, 10 collections (no actions block — dropped by the CMS save)
├── AGENTS.md                 # dev-server conventions (astro dev --background)
├── .github/workflows/        # deploy.yml (Pages + 6h Substack cron), arquivar-indicacoes.yml, zerar-contador.yml
├── scripts/                  # 4 Node .mjs: substack import, weekly archive, image cap, markdown img rewrites
├── src/
│   ├── pages/                # 9 .astro routes + rss.xml.js — every URL in the site
│   ├── layouts/Gazeta.astro  # the single shell: chrome, radio, theme bootstrap, all shared JS
│   ├── components/           # 5 zero-framework .astro partials (reader tools, canvas, cursor, y2k footer, emblem)
│   ├── data/                 # the build-time backend: 12 JSON stores + site.js + ensaios.js
│   ├── content/ensaios/      # 4 markdown ensaios (YAML frontmatter), CMS-edited in place
│   ├── content.config.ts     # Zod schema for the ensaios collection
│   ├── assets/img/           # 3 hero jpgs imported by pages (processed by Astro, hashed into _astro/)
│   └── styles/
│       ├── gazeta.css        # the only stylesheet (767 lines): tokens, reset, dark blocks, mobile guards
│       └── fonts/            # 4 woff2 (arimo 400/700 as "Verdana", archivo-black ×2)
├── public/                   # verbatim passthrough into dist/
│   ├── audio/                # 23 local MP3s referenced by radio.json
│   ├── uploads/              # 46 CMS media files, served at /uploads
│   └── CNAME (www.ligaurora.com.br) · favicon.svg/.ico · botao-aurora.svg
└── docs/                     # prose docs (getting started, development, deployment, configuration, testing, ensaio)
```

Generated, never edited, gitignored: `dist/`, `.astro/`, `node_modules/`, `shots/`, `.wrangler/`. `public/uploads/` and `public/audio/` are committed media — count them, never read them in bulk.

## Architectural constraints

- **Static only.** No Node server, no API routes, no SSR. Any "backend" behavior is a build-time or CI-time process.
- **Acyclic data graph.** `pages → layout/components → ensaios.js → site.js → JSON`. `site.js` must never import `ensaios.js`; pages must not import `substack.json` (or any store's posts) directly — the swap point normalizes numbers, authors, entity decoding and the amostra state.
- **BASE_URL discipline.** `astro.config.mjs` carries no `base`; every host serves at the root (the Pages artifact ships `public/CNAME`), so root-absolute internal links are the norm — `import.meta.env.BASE_URL` is `/` on every build.
- **Pages CMS field types.** There is no `markdown` field type — a body field must be `type: rich-text` (`type: text` for plain paragraphs). A `markdown` field fails the whole config's validation and takes the CMS down for every collection.
- **View transitions are on.** Element listeners need `dataset.ready` guards + `astro:page-load` rebinds, and persistent DOM needs `transition:persist`; un-guarded `getElementById(...).addEventListener` dies silently after the first navigation.
- **No framework islands, no new client dependencies.** Only `astro`, `@astrojs/rss`, `fast-xml-parser`, `sanitize-html` are installed; interactivity is vanilla JS in `.astro` files.
- **Fail soft.** Missing store/feed/track degrades to empty states, never a broken build: importer exits 0 with a `::warning::`; `parseJsonSafe` + `Array.isArray` guards on every JSON read; `getCollection('ensaios')` wrapped in try/catch (`ensaios.js:38-42`); empty-state copy on `/edicoes`, `/acervo`, the radio, and audio `error` skips; storage access in try/catch so private mode cannot break paint.
- **Secrets stay out of git.** The R2 bucket link is committed data, the Wrangler config is not; the counter reset is authenticated only by `secrets.ABACUS_ADMIN_KEY` in `zerar-contador.yml`. No `.env*` files exist and `.env*` are gitignored.
- **Node `>=22.23.4`** (`package.json` engines); CI runs Node 22.
- **No test framework.** Verification is `npm run build` plus manual browse.

<!-- VERIFY: Vercel is the primary host serving https://www.ligaurora.com.br at base "/" and the GitHub Pages deployment from deploy.yml (artifact ships public/CNAME -> www.ligaurora.com.br) serves at the root; which host answers apex/www is DNS/platform config outside the repo -->
<!-- VERIFY: the Substack publication at https://orgaoaurora.substack.com is live and publishing, and its feed remains reachable from CI -->
<!-- VERIFY: the Cloudflare R2 public bucket behind the 121 https://pub-…r2.dev/*.mp3 URLs in src/data/radio.json is public and stays enabled -->
<!-- VERIFY: the Pages CMS editor used to edit the .pages.yml collections in-browser is an external hosted tool that pushes commits to main via GitHub OAuth — it is not installed in the repo -->
<!-- VERIFY: the Abacus counter service at https://abacus.jasoncameron.dev, registry ligaurora.com.br/visitantes2, remains available -->
