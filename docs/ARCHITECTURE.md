<!-- generated-by: gsd-doc-writer -->

# Architecture



**Project:** Aurora Coletivo (`aurora`, Astro 7.5) · **Date:** 2026-12-13

> **2026-12-28 — Nova UI merge:** the engine changed underneath this doc. `src/styles/nova.css` is the only stylesheet (the old `gazeta.css` is deleted); chrome + reader JS lives in `public/assets/site.js`; the site is an MPA (ClientRouter/ViewTransitions removed); `LeitorTools.astro`, `Amanhecer.astro` and `Cursor.astro` were deleted. Component lists, line numbers and script-block references below are pre-merge history. Current state: `docs/NOVA-UI-PORT.md` + skill `aurora-reader-pipeline`.



## System overview



Aurora Coletivo is a purely static, Portuguese-language (pt-BR) newspaper-style site for an anonymous digital collective: Astro 7 generates 19 HTML pages plus `dist/rss.xml` with no server runtime, no SSR and no framework islands. Content arrives from two sources, both edited in-browser through Pages CMS (`.pages.yml`) and both landing as files in git: a **JSON data layer** (collections writing `src/data/*.json`) and **markdown articles** in the `ensaios` content collection (`src/content/ensaios/*.md`, schema in `src/content.config.ts`). The deploy-time Substack import (`scripts/substack.mjs`) was removed on 2026-12-16 — the CMS is now the only source of texts; `src/data/site.js` is a thin re-export of `site.json` and the old `/publicacoes/<slug>/` article URLs redirect to `/ensaios/<slug>/` via static stubs. All client behavior is vanilla JS inside `.astro` files — the layout shell hosts the radio player, theme toggle, marquee, counter and view-transition plumbing. Output is published to two hosts from the same build: Vercel at `https://www.ligaurora.com.br` (base `/`, primary) and a GitHub Pages mirror published by `deploy.yml` — its artifact ships `public/CNAME` (`www.ligaurora.com.br`), so Pages serves the custom domain at the root, not under a `/Aurora/` prefix (that legacy prefix, `ASTRO_BASE`, was deliberately deleted in `2ff2087`).



## Component diagram



```mermaid

graph TD

    CMS[Pages CMS<br/>.pages.yml] --> STORES[src/data/*.json<br/>11 JSON stores]

    CMS --> MD[src/content/ensaios/*.md<br/>collection]

    STORES --> SITE[src/data/site.js<br/>site config re-export]

    MD --> ENS[src/data/ensaios.js<br/>unified catalogue + editions]

    SITE --> ENS

    ENS --> PAGES[src/pages/**<br/>8 routes + rss.xml.js]

    MD --> PROSA[src/data/prosa.js<br/>canonicalizer: one prose shape]

    PROSA --> LEITOR[src/components/LeitorArtigo.astro<br/>one article leaf + .leitor*]

    LEITOR --> LAYOUT

    PAGES --> LAYOUT[src/layouts/Gazeta.astro<br/>single shell + radio + theme]

    LAYOUT --> DIST[dist/ 16 HTML + rss.xml + 2 stubs<br/>Vercel / + Pages / via CNAME]

```



## Layers



**Routes — `src/pages/` (8 `.astro` + 1 `.js` endpoint).** Each page assembles data in its frontmatter and wraps all markup in the shell. `index.astro` (164), `acervo.astro` (177), `publicacoes.astro` (60), `edicoes.astro` (63), `edicoes/[slug].astro` (51), `ensaios/[...slug].astro` (101), `contato.astro` (36), `404.astro` (20), `rss.xml.js` (26).



**Layout shell — `src/layouts/Gazeta.astro` (925 lines).** Exactly one layout; every page imports it. Head: og preview meta (`:36-48`: title/description/canonical/`og:image` — per-page cover image, default `public/og-aurora.png`, plus `twitter:card`), theme bootstrap (`:52-59`), WebKit view-transition guard (`:64-76`), `<ClientRouter fallback="swap" />` (`:77`), favicon/RSS links (`:61-63`). Body: print-texture SVG filters (`:81-101`), telemetry ticker (`:104-112`), header/nav + nav panel (`:114-131`), `<slot />` (`:133-135`), Rádio Aurora player (`:137-156`, track list serialized into `data-list` at `:137`), `<Anos2000 />` + `<Cursor />` (`:158-159`), footer with session receipt (`:161-168`), pinned marquee fed by `faixa.json` (`:170-186`). Script blocks: module chrome (`:189-459` — nav focus trap, theme toggle `:275-297`, mortos rotator `:300-344`, sample-form state, sun-tilt), inline radio player (`:460-816`), inline persistence/session block (`:817-922`), and the bundled retro-SFX module `src/scripts/retro-audio.js` (`:923`, 75 lines, Web Audio oscillator blips). `src/content.config.ts` carries the ensaios schema.



**Components — `src/components/` (5, zero-framework).** `LeitorTools.astro` (317, citation copy + sidenotes rail at ≥1100px), `Amanhecer.astro` (205, canvas dawn on the home page), `Cursor.astro` (58, mouse-only ring, `pointer: fine`), `Anos2000.astro` (39, Abacus counter + `#tema-toggle` + 88×31 site button), `AustroBoros.astro` (4, sun emblem button).



**Data layer — `src/data/` (13 files = 11 JSON stores + 2 modules).** Stores: `site.json`, `indicacoes.json`, `indicacoes_acervo.json`, `muertos.json`, `contato.json`, `datelines.json`, `faixa.json`, `radio.json` (144 tracks), `edicoes.json`, `edicoes_lista.json`, `sobre.json`. Modules: `site.js` (thin re-export of `site.json`) and `ensaios.js` (catalogue + editions). The JSON files *are* the store — versioned in git, written by Pages CMS and by the archive script, read by pages at build time. Leaf layer: `site.js` imports the JSON; `ensaios.js` additionally imports `astro:content` and `site.js`.



**Content collections — `src/content/ensaios/` (9 `.md`, two of them migrated from the retired Substack import).** YAML frontmatter validated by the Zod schema in `src/content.config.ts` (19 lines: `titulo`, `resumo`, `autor` opcional (o leitor cai em `site.nome` quando vazio), `data` coerced to date, `edicao`, `dossie`, `tag`, `destaque`), loaded by the `glob` loader.



**Styles — `src/styles/`.** One stylesheet, `gazeta.css` (767 lines), imported exactly once at `src/layouts/Gazeta.astro:3`; tokens in `:root` (`--canvas` `#fff8f7`, `--ink` `#200069`, `--sol` `#ffb703`), radical 12px reset (`:58-64`), 125% root size at ≥900px (`:681-683`), two dark blocks in sync (auto `prefers-color-scheme` at `:657-668` and forced `data-theme="dark"` at `:670-679`: ground `#120033`, ink `#edebe7`); self-hosted fonts in `src/styles/fonts/` (4 woff2 — arimo 400/700 aliased to "Verdana", archivo-black ×2 for display).



**Build scripts + CI — `scripts/` (3 files), `.github/workflows/` (3 files).** CI *is* the backend: archive, counter reset, build, deploy.



## Data flow



**Build-time generation path.** `astro build` walks `src/pages/**`; each route's frontmatter pulls from the data layer (`src/pages/index.astro:2-9`). `src/data/site.js` re-exports `site.json`; the catalogue lives in `getCatalogoEnsaios()` (`src/data/ensaios.js`), which reads the ensaios collection, computes pt-BR dates, reading time and URLs, sorts by `pubDate` newest-first, tagging each item `origem: 'colecao'`. `getStaticPaths` in `edicoes/[slug].astro` and `ensaios/[...slug].astro` fans the catalogue out into static pages; `src/pages/rss.xml.js:5-25` serializes the same catalogue to RSS (`<language>pt-BR</language>`, edition names as categories). Output: `dist/` — 16 HTML + 2 redirect stubs + `rss.xml` + `_astro/` (12 files, ~1 MB: 4 woff2, 4 js, 1 css, jpg). `edicoes_lista.json` is currently `[]`, so `/edicoes/<slug>/` pages exist only for items carrying an `edicao`/`dossie`.



**Articles path (Substack import removed 2026-12-16).** Articles are edited only through the ensaios CMS collection (`src/content/ensaios/*.md`). The deploy-time import (`scripts/substack.mjs`, cron `17 */6 * * *` in `deploy.yml`, bot commit "substack: textos novos") was removed on owner request — the site pulls no text from any platform. The two feed posts were migrated into the collection as `organicismo-politico1.md` and `e-a-verdade-vos-libertara.md`: images downloaded to `public/uploads/` (≤400 KB), Substack footnotes converted to `[^n]` markdown (satteri re-emits the `section[data-footnotes]` contract), figures/quotes/captions preserved 1:1 and verified against the old render; `src/data/substack.json` is deleted and the old `/publicacoes/<slug>/` URLs redirect via static stubs in `public/publicacoes/`. The subscription link is gone as well — as of 2026-12-16 readers are pointed to the site's own `/assine` pre-lista (email + consent capture), not any external platform.



**CMS write path.** Pages CMS edits through `.pages.yml` (media `input: public/uploads` → `output: /uploads`, 64 committed files) and 11 collections — ten `type: file`, `format: json` collections writing `src/data/indicacoes.json`, `site.json`, `sobre.json`, `muertos.json`, `contato.json`, `datelines.json`, `edicoes.json`, `faixa.json`, `edicoes_lista.json` (`list: true`), `radio.json`, plus one `type: collection`, `format: yaml-frontmatter` collection `ensaios` writing `src/content/ensaios/{primary}.md` with `body` as `rich-text` (Pages CMS's rich-text field stores a Markdown string, which is what the canonicalizer consumes). `settings.content.merge: true` is load-bearing: with the upstream default (`false`), a structured save writes the file from the form alone and **deletes keys no field describes** — our frontmatter carries `pubDate` and hand-added keys, so merging stays on. Articles are the ensaios CMS collection (rich-text body); the old Substack import that wrote `src/data/substack.json` was removed on 2026-12-16. Edits land on `main` → `deploy.yml` rebuilds → both hosts republish. The config no longer carries the old `zerar-contador` action button — the Pages CMS editor rewrote `.pages.yml` on its first save (`8f17601`) and dropped the un-modeled `actions:` block (the rewrite's own risk, realized); `zerar-contador.yml` now fires only via manual `workflow_dispatch`.



**Weekly archiving path.** `arquivar-indicacoes.yml` (cron `0 8 * * 1` = Mondays 05:00 BRT, plus any push touching `src/data/indicacoes.json`, plus dispatch) runs `scripts/arquivar-indicacoes.mjs`: when the week number changed, it walks git history to recover each week's final state (`parseJsonSafe`, defensive empty-array fallbacks, `:17-38`) and appends it to `src/data/indicacoes_acervo.json`, committed by the bot with `git pull --rebase`. `src/pages/acervo.astro` renders that archive; the shell counts weeks + current picks for the telemetry ticker.



**Reader rendering path (one leaf).** Every article renders through the single component `src/components/LeitorArtigo.astro` and the single `.leitor*` block of `gazeta.css`: `ensaios/[...slug].astro` renders `<Content />`, serializes the container and passes it through `normalizarProsa`. `src/data/prosa.js` (the canonicalizer) is what makes one sheet enough: it maps whatever arrives (markdown, or canonical HTML) onto the hook classes `prosa-parada`, `prosa-titulo`, `prosa-citacao`, `prosa-lista`, `prosa-divisor`, `prosa-figa--{cheia|media|micada}`, `prosa-legenda`, and onto the footnote contract `section[data-footnotes] > ol > li#user-content-fn-N` with `sup > a[data-footnote-ref]` / `a[data-footnote-backref]`, under the heading **Notas**. Writers' rules: `docs/leitor.md`. Prev/next navigation is catalogue position (newest-first: `catalogo[i + 1]` older, `catalogo[i - 1]` newer), with explicit "older end" placeholders instead of dead links. `<LeitorTools />` reads the footnote contract to mount the sidenote rail (selection-to-citation copying too), and hides the source footnote block — safe because the canonicalizer guarantees the notes live in their own `section`, never as loose prose (`LeitorTools.astro:201` hides each anchor's parent). The rail mounts only under `matchMedia('(min-width: 1100px)')`, tearing listeners down and re-binding on `astro:page-load`.



**Radio path (runtime, serverless).** The shell serializes `src/data/radio.json` into `#radio-box` `data-list` (`Gazeta.astro:126`); the inline player filters by channel (`genz` / `millennials`), builds a no-repeat shuffle per channel that avoids same-artist neighbours (`:490`, `:709`), and drives one `<audio>` element (`:144`). Sources are static files: 23 local MP3s in `public/audio/` and 121 public Cloudflare R2 URLs (`https://pub-…r2.dev/*.mp3`) — no API, no streaming server. `audio` `error` events skip to the next track (`:739`); an empty channel shows "nenhuma faixa disponível" (`:463`).



**Runtime state (browser only, no server session).** Theme: `localStorage.aurora_tema` (`claro`/`escuro`) applied to `data-theme` on `<html>` before first paint (`Gazeta.astro:52-59`); absent = follow the OS. Radio: `sessionStorage.aurora_radio_q_<canal>`, `aurora_radio_pos`, `aurora_radio_state` + `localStorage.aurora_radio_canal`, `aurora_radio_vol`. Visit counter: Abacus (`abacus.jasoncameron.dev`, registry `ligaurora.com.br/visitantes2`) — `hit` once per session, only on `*.ligaurora.com.br`; `?dev=1` sets `localStorage.aurora_dev` so that browser only reads the value (`Anos2000.astro:22-32`). Session receipt in the footer: `sessionStorage.aurora_sessao_inicio`. No cookies, no auth, no server state.



## Key abstractions



| Abstraction | Location | Purpose |

|---|---|---|

| `site` | `src/data/site.js` | Thin re-export of `site.json` (site name, newsletter link, footer copy). Pages consume it and nothing else. |

| `getCatalogoEnsaios()` | `src/data/ensaios.js` | One ranked catalogue of the ensaios collection: `origem`, pt-BR date, reading time, URL, edition. Consumed by index, both indexes, both readers, the editions routes and the RSS endpoint. |

| `getEdicoes()` / `slugifyEdicao()` | `src/data/ensaios.js:89-126`, `:5-13` | Thematic editions become routes: config list + `edicao`/`dossie` frontmatter merge into `{slug, titulo, itens[]}`; the slug function strips accents (NFD, `a-z0-9-` only) and is shared by generation and readers. |

| Catalogue fan-out | `getStaticPaths` in the two dynamic routes | The only route generators: catalogue items → static pages, props carried into the reader. |

| Layout shell | `src/layouts/Gazeta.astro` | The single document template and host of shared chrome and behavior; pages supply only `title`/`desc` props plus a slot. |

| View-transition-safe JS | `initChrome()` `Gazeta.astro:212-285`, rebind at `:358`, `LeitorTools.astro:315`, `Anos2000.astro:38` | `ClientRouter` swaps `<body>`, so per-element init is guarded by `el.dataset.ready === '1'` and re-invoked on every `astro:page-load`; document-level listeners survive and re-query the live element; long-lived DOM uses `transition:persist` (`#telemetria`, `#radio-box`, `.foot-recibo`). |

| Print texture | `scripts/bake-media.mjs`, `gazeta.css` | The media duotone (`#dither-3` + screen) is baked into `*-duotone.png` files. The sheet grain overlay (`.layer-wrap::after` + `print-grain.png`) was removed on owner request 2026-12-16 ("nuke it completely" — it read as smoke); `#print-fx` stays dead with no baked successor, the sheet is flat canvas. `#stamp-fx` stays a runtime filter (small elements). |
| Theme tokens + toggle | `gazeta.css:38-56`, `:657-679`; `Gazeta.astro:52-59`, `:275-297` | Light is the default ground; night inverts ground/ink through tokens, resolved either by the OS media query or by the footer button writing `aurora_tema`. |

| `capa()` | `src/pages/index.astro:13`, `src/pages/acervo.astro:7` | Prefixes `BASE_URL` to CMS-uploaded paths (`/uploads/...`) and passes absolute `http(s)` URLs through. |

| BASE_URL discipline | every page + shell, e.g. `Gazeta.astro:9` | All internal links and asset URLs are built from `import.meta.env.BASE_URL` (base `/` on every host, so links come out root-absolute — valid because both hosts serve at the root). |



## Entry points



- **Build/dev:** `astro.config.mjs` (canonical `site` URL only — no `base`, the host supplies it) + `package.json` scripts `dev` / `build` / `preview`; `npm run dev` (AGENTS.md prescribes `astro dev --background`) → `dist/`.

- **Site root:** `src/pages/index.astro` — dateline, `<Amanhecer />` canvas, social cells, manifesto, dead-people rotator, editions teaser, picks grid, subscribe CTA.

- **Feed endpoint:** `src/pages/rss.xml.js` (`GET` at build) → `dist/rss.xml`, linked from the shell head.

- **Archival pipeline:** `scripts/arquivar-indicacoes.mjs` (Mondays 05:00 BRT + on `indicacoes.json` pushes) — writer of `src/data/indicacoes_acervo.json`, committed by the Actions bot. The Substack importer `scripts/substack.mjs` was removed on 2026-12-16.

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

├── package.json              # astro 7.5, @astrojs/rss; engines node >=22.23.4

├── tsconfig.json             # extends astro/tsconfigs/strict

├── .pages.yml                # Pages CMS: media /uploads, 10 collections (no actions block — dropped by the CMS save)

├── AGENTS.md                 # dev-server conventions (astro dev --background)

├── .github/workflows/        # deploy.yml (Pages build + deploy), arquivar-indicacoes.yml, zerar-contador.yml

├── scripts/                  # 3 Node .mjs: weekly archive, image cap, markdown img rewrites

├── src/

│   ├── pages/                # 9 .astro routes + rss.xml.js — every URL in the site

│   ├── layouts/Gazeta.astro  # the single shell: chrome, radio, theme bootstrap, all shared JS

│   ├── components/           # 5 zero-framework .astro partials (reader tools, canvas, cursor, y2k footer, emblem)

│   ├── data/                 # the build-time backend: 11 JSON stores + site.js + ensaios.js

│   ├── content/ensaios/      # 9 markdown articles (YAML frontmatter), CMS-edited in place

│   ├── content.config.ts     # Zod schema for the ensaios collection

│   ├── assets/img/           # 3 hero jpgs imported by pages (processed by Astro, hashed into _astro/)

│   └── styles/

│       ├── gazeta.css        # the only stylesheet (767 lines): tokens, reset, dark blocks, mobile guards

│       └── fonts/            # 4 woff2 (arimo 400/700 as "Verdana", archivo-black ×2)

├── public/                   # verbatim passthrough into dist/

│   ├── audio/                # 23 local MP3s referenced by radio.json

│   ├── uploads/              # 52 CMS media files, served at /uploads

│   └── CNAME (www.ligaurora.com.br) · favicon.svg/.ico · botao-aurora.svg

└── docs/                     # prose docs (getting started, development, deployment, configuration, testing, ensaio)

```



Generated, never edited, gitignored: `dist/`, `.astro/`, `node_modules/`, `shots/`, `.wrangler/`. `public/uploads/` and `public/audio/` are committed media — count them, never read them in bulk.



## Architectural constraints



- **Static only.** No Node server, no API routes, no SSR. Any "backend" behavior is a build-time or CI-time process.

- **Acyclic data graph.** `pages → layout/components → ensaios.js → site.js → JSON`. `site.js` must never import `ensaios.js`; pages must not import store JSON directly — `site.js` and `ensaios.js` are the only access points.

- **BASE_URL discipline.** `astro.config.mjs` carries no `base`; every host serves at the root (the Pages artifact ships `public/CNAME`), so root-absolute internal links are the norm — `import.meta.env.BASE_URL` is `/` on every build.

- **Pages CMS field types.** There is no `markdown` field type — a body field must be `type: rich-text` (`type: text` for plain paragraphs). A `markdown` field fails the whole config's validation and takes the CMS down for every collection.

- **View transitions are on.** Element listeners need `dataset.ready` guards + `astro:page-load` rebinds, and persistent DOM needs `transition:persist`; un-guarded `getElementById(...).addEventListener` dies silently after the first navigation.

- **No framework islands, no new client dependencies.** Only `astro` and `@astrojs/rss` are installed; interactivity is vanilla JS in `.astro` files.

- **Fail soft.** Missing store/track degrades to empty states, never a broken build: `parseJsonSafe` + `Array.isArray` guards on every JSON read; `getCollection('ensaios')` wrapped in try/catch (`ensaios.js:38-42`); empty-state copy on `/edicoes`, `/acervo`, the radio, and audio `error` skips; storage access in try/catch so private mode cannot break paint.

- **Secrets stay out of git.** The R2 bucket link is committed data, the Wrangler config is not; the counter reset is authenticated only by `secrets.ABACUS_ADMIN_KEY` in `zerar-contador.yml`. No `.env*` files exist and `.env*` are gitignored.

- **Node `>=22.23.4`** (`package.json` engines); CI runs Node 22.

- **No test framework.** Verification is `npm run build` plus manual browse.



<!-- VERIFY: Vercel is the primary host serving https://www.ligaurora.com.br at base "/" and the GitHub Pages deployment from deploy.yml (artifact ships public/CNAME -> www.ligaurora.com.br) serves at the root; which host answers apex/www is DNS/platform config outside the repo -->

<!-- VERIFY: the Cloudflare R2 public bucket behind the 121 https://pub-…r2.dev/*.mp3 URLs in src/data/radio.json is public and stays enabled -->

<!-- VERIFY: the Pages CMS editor used to edit the .pages.yml collections in-browser is an external hosted tool that pushes commits to main via GitHub OAuth — it is not installed in the repo -->

<!-- VERIFY: the Abacus counter service at https://abacus.jasoncameron.dev, registry ligaurora.com.br/visitantes2, remains available -->

