<!-- generated-by: gsd-doc-writer -->
# Development

**Project:** Aurora Coletivo (`aurora`, Astro 7.5) · **Date:** 2026-12-13

Day-to-day guide for working on the site: local setup, the dev-server convention, the conventions the codebase actually uses, how content gets added, the two automated content pipelines, and the landmines already paid for in git history. Prerequisites and first run live in [Getting Started](GETTING-STARTED.md); this file assumes you have a clone that builds.

## Local setup

1. Clone and install:

   ```bash
   git clone https://github.com/auroraart35-del/Aurora.git
   cd Aurora
   npm install      # npm ci is canonical (it is what CI runs); npm install for day-to-day
   ```

   Node.js `>= 22.23.4` (`package.json` → `engines`); CI builds with Node 22.

2. Nothing to configure. There are **no `.env` files** and no `.env.example`; the build reads **zero** custom environment variables. `astro.config.mjs` is six lines and only sets `site: 'https://www.ligaurora.com.br'`; `base` is Astro's default `/`. The historical `ASTRO_BASE` / `ASTRO_SITE` wiring was removed — any note about a `/Aurora/` base path is obsolete.
3. **No pre-dev-server build step.** `npm run dev` works on a fresh install, with empty `src/data/substack.json`: `src/data/site.js` falls back to the labeled `AMOSTRA` sample posts and the pages show the sample notice.

Editor: `.vscode/extensions.json` recommends `astro-build.astro-vscode`; `.vscode/launch.json` has a "Development server" task running `./node_modules/.bin/astro dev`.

Git hygiene on Windows: the repository stores **LF** and has no `.gitattributes`; with `core.autocrlf=true` your working tree checks out CRLF. Stage only the lines you actually changed — never commit whole-file line-ending rewrites.

## Dev workflow

Repo convention (`AGENTS.md` at the root): run the dev server in **background mode**, which Astro 7 supports natively:

```bash
astro dev --background   # detached server, prints the PID
astro dev status         # is it running? on which port?
astro dev logs           # read its log (add --follow to tail)
astro dev stop           # shut it down
```

If `astro` is not on your PATH, the same commands go through the package script: `npm run astro -- dev --background`, `npm run astro -- dev status`, and so on.

Plain foreground work is fine too:

```bash
npm run dev            # astro dev — Ctrl+C to stop
```

The dev server binds Astro's default port `4321` (nothing in the repo pins a port; if it is busy, Astro takes the next free one). Because `base` is `/`, the site is at the root: **`http://localhost:4321/`**.

Stop the dev server before `npm run preview` — both want `4321`.

## Build commands

All commands come from `package.json` → `scripts`; there are no lifecycle hooks:

| Command           | Description                                                          |
| :---------------- | :------------------------------------------------------------------- |
| `npm run dev`     | Dev server with hot reload (`astro dev`)                             |
| `npm run build`   | Static build into `dist/` — **the project's verification gate**      |
| `npm run preview` | Serve the built `dist/` locally                                      |
| `npm run astro …` | Any Astro CLI command (`npm run astro -- dev --help`)                |

There are **no `lint`, `format`, or `test` scripts**. `npm run build` is the gate: it compiles every `.astro` file through `@astrojs/compiler`, runs Vite, and validates the content-collection schema. A build that succeeds is the automated pass; the rest of verification is manual in the browser (see [Testing](TESTING.md)).

`astro check` is **not** set up — `@astrojs/check` is not a dependency, so there is no automated type-check step. `tsconfig.json` extends `astro/tsconfigs/strict` for editor IntelliSense only.

Content scripts (run by hand, not npm scripts):

```bash
node scripts/substack.mjs            # refresh src/data/substack.json from the feed
node scripts/arquivar-indicacoes.mjs # archive the previous week into the acervo
node scripts/optimize-images.mjs     # 400 KB per-image cap
node scripts/bake-media.mjs          # bake duotone into static assets
node scripts/md-img-lazy.mjs         # lazy + intrinsic dimensions for markdown images
```

## Code style

**No linting, formatting, or editorconfig tooling is configured** — no ESLint, Prettier, Biome, `.editorconfig`, and no lint script. Style is enforced by hand, and it is consistent. New code continues these conventions.

### Formatting

- 2-space indentation in `.astro`, `.mjs`, `.json`, `.css`.
- Single quotes in JavaScript; double quotes for HTML attributes.
- Semicolons on every statement; trailing commas in multi-line object/array literals.
- Compact CSS one-liners are normal (`src/styles/gazeta.css` is a single 767-line sheet with `/* ---------- section ---------- */` banners).

### Naming

| Thing | Convention | Examples |
| :--- | :--- | :--- |
| Pages | lowercase Portuguese route slugs | `src/pages/acervo.astro`, `contato.astro`, `publicacoes.astro` |
| Dynamic routes | bracket files | `publicacoes/[slug].astro`, `edicoes/[slug].astro`, `ensaios/[...slug].astro` |
| Layout | the one layout, PascalCase | `src/layouts/Gazeta.astro` (925 lines) — every page wraps in it |
| Components | PascalCase, small and single-purpose | `LeitorTools.astro`, `Amanhecer.astro`, `Anos2000.astro`, `Cursor.astro`, `AustroBoros.astro` |
| RSS endpoint | `<name>.xml.js` | `src/pages/rss.xml.js` |
| Data stores | Portuguese nouns in `src/data/*.json` | `indicacoes.json`, `faixa.json`, `edicoes_lista.json` |
| Scripts | `.mjs`, Portuguese verb names | `scripts/substack.mjs`, `scripts/arquivar-indicacoes.mjs` |
| Functions | camelCase, Portuguese verbs where semantic | `slugifyEdicao()`, `getCatalogoEnsaios()`, `criarFilaAleatoria()`, `parseDataPt()` |
| Client features | `initX()` closures | `initChrome()`, `initRadio()`, `initRot()`, `initForm()` in `Gazeta.astro` |
| Constants | UPPER_SNAKE at module top | `FEED`, `OUT`, `fontes` (`substack.mjs`), `MESES_PT` (`ensaios.js`), `Q` (`optimize-images.mjs`) |
| Browser keys | `aurora_`-prefixed | `aurora_tema`, `aurora_radio_canal`, `aurora_sessao_inicio` |
| CSS classes | kebab-case, semantic | `leitor-prosa`, `stamp-row`, `navpanel`, `amp-barra` |

JSON keys are Portuguese (`titulo`, `autor`, `semana`, `pagina`, `rodape_fino`), user-facing copy is pt-BR, and `data-*` attributes carry Portuguese names (`data-titulo`, `data-canal`, `data-prefixo`). Comments follow the same split: Portuguese for content/data intent (`src/data/site.js`, `scripts/substack.mjs`), English for layout/style engineering notes (`Gazeta.astro`, `gazeta.css`). Write comments that record **why** and who decided, with issue references — not mechanics.

### Imports

Relative paths only — no aliases are configured (`tsconfig.json` defines no `paths`, `astro.config.mjs` no Vite alias). Frontmatter order in pages:

```astro
---
import Gazeta from '../layouts/Gazeta.astro';       // layout first
import { site, posts } from '../data/site.js';      // data modules
import indicacoes from '../data/indicacoes.json';   // JSON stores (default import)
import imgPress from '../assets/img/press.jpg';     // asset imports
const base = import.meta.env.BASE_URL;              // base first, then derived data
const catalogo = await getCatalogoEnsaios(base);
---
```

- Named exports in data modules (`export const site`, `export function slugifyEdicao`), imported with braces; JSON files are default-imported.
- No barrel files, and none wanted — import the module file directly.
- `export async function getStaticPaths()` returns `{ params, props }`: dynamic pages receive their data **through props** (`const { p } = Astro.props;`), never refetch it.
- Components may be imported mid-frontmatter where they are used (`import AustroBoros from '../../components/AustroBoros.astro';` in `src/pages/ensaios/[...slug].astro`) — accepted practice.

### Link building (non-negotiable)

Every file that builds a URL binds `const base = import.meta.env.BASE_URL;` (`src/pages/index.astro:11`, `src/pages/rss.xml.js:6`, `src/layouts/Gazeta.astro:9`) and composes links from it: `href={`${base}publicacoes/`}`. Never hardcode root-relative paths — the site is served by two hosts, and hardcoded roots break previews and mirrors.

External anchors always carry `target="_blank" rel="noopener noreferrer"`; internal links never do.

### Astro idioms

- **`is:inline` for anything that must run before the router module.** Four inline script blocks sit in the layout — theme bootstrap (`src/layouts/Gazeta.astro:52`), the WebKit view-transition guard (`:69`), the radio/session blocks (`:460`, `:817`) — plus `src/pages/index.astro:143` and `src/components/Amanhecer.astro:30`; the layout also loads one bundled module, `src/scripts/retro-audio.js` (`:923`, retro SFX via Web Audio). A script in the `<head>` that must precede the router is `is:inline`, full stop.
- **`<ClientRouter fallback="swap" />`** (`src/layouts/Gazeta.astro:77`) — load-bearing for iOS WebKit. Never drop the `fallback`.
- **`set:html` only for canonicalized bodies:** `const html = normalizarProsa(p.html);` then `<Fragment set:html={html} />` inside `src/components/LeitorArtigo.astro`. The string is `scripts/substack.mjs` output run through the canonicalizer in `src/data/prosa.js`; markdown bodies go through the same canonicalizer. Never `set:html` an untrusted string.
- **Images:** static-import the asset and render `<img>` with intrinsic `width`/`height` plus `loading="lazy" decoding="async"` (`src/pages/publicacoes.astro:53`); heroes stay eager and get `fetchpriority="high"` (`src/pages/index.astro:49`). The `<Image />` component of `astro:assets` is **not** used anywhere — keep the explicit-attributes pattern.
- **Data degrade, never throw:** `indicacoes.itens ?? []` (`src/pages/index.astro:20`), `p.link || undefined`, `Array.isArray(x) ? … : 0` counters. Frontmatter code must survive empty or partial stores; scripts fail soft the same way (see Pipelines).
- **Client JS is vanilla**, inside `<script>` blocks in `.astro` files — no client framework, no separate JS modules. Guard every DOM lookup (`if (!panel || !burger) return;`), make init idempotent with `dataset.ready`-style sentinels, and re-bind on `document.addEventListener('astro:page-load', initX)` — never assume a fresh document.
- Respect `prefers-reduced-motion` before any interval/spin/cursor effect, and keep ARIA state in sync (`aria-expanded`, `aria-pressed`, `aria-current`, `aria-valuetext`). Auto-rotating content pauses on hover/focus (WCAG 2.2.2).
- Chrome that must survive view transitions uses `transition:persist` (`#telemetria`, `#radio-box`, `#anel`); audio state is saved/restored on `astro:before-swap` / `astro:after-swap`.

### Styles and theme

All color/spacing goes through CSS custom properties in `src/styles/gazeta.css` — the light set on `:root` (`--canvas`, `--ink`, `--band`, `--sol`, …) and the dark set duplicated in **two blocks that must stay in sync**: the auto block `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { … } }` and the forced block `:root[data-theme="dark"] { … }` (`gazeta.css:657-679`). Add any new token to **both**. No raw hex outside the token blocks (accepted exception: inline emblem SVG literals in `Gazeta.astro` and `AustroBoros.astro`).

Theme state is exactly one attribute (`data-theme`: absent = auto, `light` = forced day, `dark` = forced night) plus the localStorage key `aurora_tema` (`claro`/`escuro`), written by the toggle and read by the no-flash bootstrap script in the head.

## Content workflow

### JSON stores and Pages CMS

Structured content lives in `src/data/*.json` (12 stores). `.pages.yml` configures the git-based **Pages CMS** editor: **11 collections** — 10 file collections that write JSON straight into `src/data/` (`site` → `site.json`, `sobre`, `contato`, `indicacoes`, `mortos` → `muertos.json`, `datelines`, `edicoes`, `faixa`, `edicoes_lista`, `radio`) and 1 markdown collection (`ensaios` → `src/content/ensaios/`). Media target: `public/uploads` → served at `/uploads`. One editor action button ("Zerar contador de visitantes") triggers `zerar-contador.yml` with a confirmation dialog.

Field types in use: `string`, `text`, `select`, `image`, `date`, `boolean`, `rich-text`, `object` with `list: true`. `.pages.yml` is also the human-readable spec of each store's shape — when you add a field to a JSON store, add it to `.pages.yml` in the same commit.

`settings.content.merge: true` is load-bearing. Pages CMS writes the file from the form; keys the fields do not describe are **removed** on every structured save (upstream default). Our frontmatter carries keys no field edits (anything a writer adds by hand), so merging stays on.

Hand-editing JSON is safe and normal: change the file, commit to `main`, the pipeline rebuilds. Do **not** hand-edit the two machine-written stores: `src/data/substack.json` (rewritten by the import script) and `src/data/indicacoes_acervo.json` (appended by the archive workflow).

The CMS itself is external: it authenticates through GitHub OAuth and commits to `main`. There is no `/admin` route in the built output. <!-- VERIFY: the hosted Pages CMS editor is configured to point at auroraart35-del/Aurora and reads .pages.yml -->

### Ensaios (markdown collection)

Create `src/content/ensaios/<seu-slug>.md`. **The filename is the entry id and the URL** (`/ensaios/<seu-slug>/`). Frontmatter follows the Zod schema in `src/content.config.ts`:

```yaml
---
titulo: "Título do ensaio"   # required
resumo: "Frase de resumo"     # optional
autor: "Assinatura"           # optional — defaults to "Aurora Coletivo"
data: 2026-12-13              # required (z.coerce.date)
edicao: "Edição temática"     # optional — groups the essay under /edicoes
dossie: "…"                   # optional — legacy alias of edicao
tag: ensaio                   # optional
destaque: true                # optional boolean
---
```

The body is markdown; the rich-text field of the `ensaios` CMS collection writes exactly that (a Markdown string). Raw HTML passes through the processor unchanged. There is no cover-image field — editorially the cover is the first image in the body (no code derives a cover from the body; home/acervo covers come from `indicacoes.capa`). Numbering, previous/next navigation, edition grouping and the RSS feed all come from the shared catalogue in `src/data/ensaios.js` (`getCatalogoEnsaios`), which merges the collection with the Substack posts, so ensaios need no registration anywhere else.

Writer-facing rules (footnotes, captions, headings, no inline styling) live in `docs/leitor.md`, in Portuguese, and are the same rules the Substack import produces.

### One leaf for every text

Every article — Substack post or ensaio — renders through **one** component, `src/components/LeitorArtigo.astro`, and **one** stylesheet block (`.leitor*` in `src/styles/gazeta.css`). There is one route per source (`src/pages/publicacoes/[slug].astro` for posts, `src/pages/ensaios/[...slug].astro` for the collection) and nothing else: no per-article template, no per-article class, no per-article CSS. Adding a text means adding data, never code.

Both sources converge at the canonicalizer `src/data/prosa.js` (`normalizarProsa`), which rewrites whatever arrives into the hook classes the sheet styles: paragraphs stay plain `<p>` (styled by `.leitor-prosa p`), plus `prosa-titulo` (+`-h2/-h3/-h4`), `prosa-citacao` (+`--abertura`, `--autor`), `prosa-lista`, `prosa-divisor`, `prosa-codigo`, `prosa-tabela`, `prosa-figa` (+`--cheia/--media/--micada` by intrinsic width), `prosa-legenda`, `prosa-figa-link`, and the footnote contract `section[data-footnotes] > ol > li#user-content-fn-N` with `sup > a[data-footnote-ref]` / `a[data-footnote-backref]`. `src/components/LeitorTools.astro` reads that footnote contract to lift notes into the sidenote rail (≥1100 px) and hides the source footnote block — the canonicalizer, not the writer, guarantees the shape, so `LeitorTools` never hides the prose.

Rules that fall out of this:
- Markdown footnotes `[^1]` are the writer syntax; satteri emits the canonical shape. `^[1]` renders literally — it is not a footnote.
- A markdown image's `alt` becomes the `<figcaption>` when the figure has no caption; the Substack pattern (caption paragraph after the image) is stitched into a `figcaption` by the canonicalizer.
- Inline `style`/`class` from the feed is stripped; figure size comes from intrinsic `width`/`height`, never from the source markup.

### Images

Rules, all paid for in debugging sessions:

1. **Nothing ships over 400 KB.** `node scripts/optimize-images.mjs` encodes the list in its `jobs` array to JPEG at quality 84 (two jobs override to 86; heroes resized to 1600 w), flattening onto the paper colour, and prints `… (cap 400KB: OK|OVER)` per file. It is **not a scanner** — adding a raster means adding a job entry, then running it and committing the result. PNG uploads get a `.jpg` sibling; originals are kept. Exits with code 1 if a job fails.
2. **Markdown article images get explicit attributes.** `node scripts/md-img-lazy.mjs` walks `src/content`, rewrites any line that is exactly `![alt](/uploads/arquivo.jpg)` into `<img src="…" alt="…" loading="lazy" decoding="async" width="…" height="…" />`, reading intrinsic dimensions from `public/` with sharp. Run it after adding images.
3. Both scripts use `sharp`, which is **not declared** in `package.json` — it resolves transitively from Astro. If a script throws "Cannot find module 'sharp'", reinstall dependencies.
4. **The duotone is baked, not runtime.** The media duotone (`saturate(0) brightness(1.05) contrast(k)` + `#dither-3` + screen blend) was deterministic, so `node scripts/bake-media.mjs` renders it into `*-duotone.png` siblings (`press`, `rio-night`, `metodo`, the `muertos` rotator). The CSS for those images carries no filter/blend, and the baked files are smaller than the originals. The sheet grain overlay (`#print-fx` baked successor) was removed on owner request 2026-12-16 — it read as "smoke" on every page; the sheet is flat canvas. The script reads the ORIGINAL file (never a `-duotone` sibling) and rewires `muertos.json` — re-run it after swapping a source image, then commit the result.

### Audio

The radio plays 144 tracks from `src/data/radio.json` (editable through the `radio` CMS collection: faixa, artista, spotifyId, src, canal): 121 public Cloudflare R2 URLs (`https://pub-…r2.dev/*.mp3`) and 23 legacy MP3s in `public/audio/` (85 MB already in git). New tracks go to the R2 bucket, never to `public/`. Upload credentials (Wrangler/R2) exist only in the operator's environment — never in the repo. <!-- VERIFY: the Cloudflare R2 public bucket serving the 121 radio URLs is live and stays enabled -->

## Pipelines

### Substack import

`src/data/substack.json` is written by `scripts/substack.mjs`, run by CI on every deploy (`.github/workflows/deploy.yml`: push to `main`, `workflow_dispatch`, and cron `17 */6 * * *`):

1. Fetch `https://orgaoaurora.substack.com/feed` with a browser User-Agent and a 30 s `AbortSignal.timeout`; on failure retry through the `api.allorigins.win` relay (Substack rejects GitHub's servers).
2. Parse the RSS and sanitize `content:encoded` with `sanitize-html` against the reader contract: `sanitize.defaults.allowedTags` + `img` (the defaults already carry `section`/`sup`/`ol`/`li` — the footnote structure), attributes `a[href]`, `img[src|alt|width|height]`, `blockquote[cite]`. Subscribe/share anchors and the Substack chrome blocks (`cta-caption`, `button-wrapper`, `fake-input`, `email-input`, `paywall`, `post-footer`) are dropped, as is everything `<picture>`/`<source>`/`srcset` (the feed ships responsive wrappers the reader does not use).
3. Rewrite every image to the token-free Substack CDN form `…/image/fetch/w_1456,c_limit,f_auto,q_auto:good,…/<encoded original>`: the `$s_!…!` token in the feed URL is session-scoped, and the token-free service answers 200 with the optimized file (measured: 27 KB against 128 KB for the S3 original). `width`/`height` come from the feed attrs, falling back to the `_WxH` filename token — the canonicalizer needs them for figure porte and the `aspect-ratio` placeholder.
4. Record `link` (the canonical post URL) per post; the reader's closing line links to it.
5. Merge by `id` into the existing file (existing posts are preserved), sort newest-first, write, log `N textos no arquivo (N novos, N atualizados, N ignorados).` A malformed item (no link, empty body after cleaning) is skipped with a `::warning::` and never kills the run.
6. If every source fails, print `::warning::Não foi possível ler o feed do Substack. O site mantém os textos anteriores.` and **exit 0** — deploys never break on a feed hiccup. A warning in the CI log is expected noise, not a failure.
7. The workflow then commits the file as `substack: textos novos` (via `github-actions[bot]`) when it changed, and builds.

Posts with `html` (real Substack bodies) go through `normalizarProsa` into `LeitorArtigo`; the `AMOSTRA` samples in `src/data/site.js` render from their `corpo` paragraph arrays. Switching from samples to real texts changes zero page code — `site.substackReal` is the only switch.

### Weekly indications archive

`src/data/indicacoes.json` holds the current week's picks (the `indicacoes` CMS collection). `.github/workflows/arquivar-indicacoes.yml` runs `scripts/arquivar-indicacoes.mjs` on Mondays at 08:00 UTC (cron `0 8 * * 1`), on any push touching `src/data/indicacoes.json`, and on `workflow_dispatch`:

- Reads the current `semana` number, walks the git history of `src/data/indicacoes.json` from the commit that created the acervo, and takes the **first** snapshot of each past week — the final state of that week before it changed.
- Appends unseen weeks to `src/data/indicacoes_acervo.json` (`{ semana, data, itens }`), sorts newest-first with `pt-BR` numeric collation, and logs `Arquivada(s) N semana(s): …`. Invalid input or nothing to archive → exit 0.
- The workflow commits the result as `acervo: arquiva semana anterior das indicações`, `git pull --rebase`, then pushes.

`/acervo/` reads the acervo directly, so a new week needs no code change.

## Commit conventions

Conventional Commits **with scopes**, message bodies in Brazilian Portuguese. Verified against the recent history:

```text
feat(radio): substitui 14 faixas por Radiohead, Nirvana, Oasis e classicos millennials
fix(mobile): guardar startViewTransition no WebKit (iOS) e usar fallback swap; …
fix(cms): 'body' dos ensaios passa a ser rich-text — o tipo 'markdown' não existe no Pages CMS e derruba o config inteiro (#3)
perf(amanhecer): pause offscreen/hidden on mobile and guard scroll taps
chore: ignorar audios_temp e scripts locais
docs(debug): resolve mobile-safari-blank-render session
```

- Types in use: `feat`, `fix`, `perf`, `chore`, `docs`, `style`, and `diag` for throwaway probes.
- Scopes in use: `(radio)`, `(cms)`, `(mobile)`, `(home)`, `(pages)`, `(leitor)`, `(ensaios)`, `(indicacoes)`, `(layout)`, `(amanhecer)`, `(tema)`, `(footer)`, `(emblema)`, `(contador)`, `(ci)`, `(publicacoes)`, `(date)`, `(favicon)`, `(chrome)`.
- Issue references go at the end: `(#3)`.
- Machine commits have their own prefixes and are not hand-written: `substack: textos novos`, `acervo: arquiva semana anterior das indicações`, and Pages CMS commits (`Update src/data/indicacoes.json (via Pages CMS)`, `Create public/uploads/imagem_…png (via Pages CMS)`).
- Keep messages short and imperative; say what changed and why.

## Branch conventions

- **Default branch: `main`** — and `main` is production: a push to it runs the full deploy pipeline (`deploy.yml`).
- Day-to-day work lands as direct commits to `main`. Topic branches are used when a change needs a gate: `fix/pages-cms-ensaios-body-type` is the pattern (`<type>/<kebab-topic>`). Safety snapshots are named `backup/pre-align-<yyyymmdd>`.
- There is no `CONTRIBUTING.md`, no branch policy file, and no `.github/PULL_REQUEST_TEMPLATE.md` — the naming above is the observed convention, not an enforced rule.

## PR process

No formal process. In practice:

- Verify locally before pushing: `npm run build` (the gate), plus `npm run preview` when you touched routing, links, base-path behaviour, or the layout head.
- Never commit build output — `dist/`, `.astro/`, `node_modules/` are gitignored, as are the local scratch dirs (`shots/`, `.wrangler/`, `audios_temp/`) and local-only `scripts/*.ps1` / `scripts/*.cjs`.
- Content commits (JSON stores, ensaios markdown, uploads) go through the CMS or straight commits; both trigger the rebuild.
- Two CI steps need repo-admin setup, not contributor setup: the GitHub Pages deploy, and the `ABACUS_ADMIN_KEY` repository secret used by `zerar-contador.yml` (the value never appears in the repo or in logs — the workflow prints only its length).
- The Vercel project (primary host) builds the same artifact from `main` with the Astro preset defaults; there is no `vercel.json`. <!-- VERIFY: the Vercel project is linked to auroraart35-del/Aurora (main branch) and serves https://www.ligaurora.com.br -->

## Pitfalls

Things already broken once, in the order a newcomer meets them:

1. **Pages CMS has no `markdown` field type.** Declaring `type: markdown` (e.g. for the ensaios body) makes the editor **drop the whole config — every collection disappears**, not just that field. The ensaios body is `type: rich-text` (`.pages.yml:249`, fixed in `e7b2ce0`, issue `#3`). When editing `.pages.yml`, stick to the types listed above.
2. **Head script ordering in the layout.** The theme bootstrap (`src/layouts/Gazeta.astro:52`) and the WebKit `startViewTransition` guard (`:69`) must stay `is:inline` **before** `<ClientRouter fallback="swap" />` (`:77`). iOS WebKit's `startViewTransition` swaps the DOM without compositing stylesheets (withastro/astro#15727, #16058) — the guard neutralizes the API so Apple-WebKit browsers take the plain swap path. A module script there (no `is:inline`) runs too late: blank/partial paint on phones. Never remove the `fallback="swap"`.
3. **No sheet texture.** The baked grain overlay was removed on owner request 2026-12-16 (it read as "smoke" on every page) — the sheet is flat canvas on all devices, so there is nothing to exclude on touch. If a texture effect is ever reintroduced, apply it to small elements (stamps), not to `<main>`.
4. **Browser-storage keys are unversioned.** `aurora_tema`, `aurora_radio_canal`, `aurora_radio_vol`, `aurora_dev` (localStorage) and `aurora_sessao_inicio`, `aurora_radio_q_<canal>`, `aurora_radio_pos`, `aurora_radio_state`, `aurora_visita` (sessionStorage) have no schema, no version prefix and no migration code (only `aurora_radio_pos` is ever removed). Change what a key *stores* and returning visitors' state breaks silently — add a migration, or introduce a new key name.
5. **`base` is `/` everywhere.** Build with no env vars; dev, preview, Vercel and the Pages mirror all serve at the root. Old instructions about `ASTRO_BASE=/Aurora/` are obsolete. Links still must derive from `import.meta.env.BASE_URL` so nothing hardcodes a root.
6. **`sharp` is undeclared** (see Images above) — the two payload scripts depend on a transitive dependency.
7. **CRLF churn on Windows** — see Local setup. Whole-file rewrites pollute every diff.
8. **Do not hand-edit `substack.json` / `indicacoes_acervo.json`** — the bots rewrite them; your edits are overwritten, and they collide with the archive workflow's `git pull --rebase`.
9. **No type checker in CI.** `.ts`-flavoured lines inside `.astro` scripts (`const a = anchor as HTMLElement;`) are compiled, not checked. Run the build and look at the page.

## Related docs

- [README](../README.md) — overview, content model, command table
- [Getting Started](GETTING-STARTED.md) — prerequisites, first run, content quickstart
- [Architecture](ARCHITECTURE.md) — components, data flow, render-safety rules
- [Configuration](CONFIGURATION.md) — env vars, `.pages.yml`, schema, browser keys
- [Deployment](DEPLOYMENT.md) — hosts and the CI pipeline
- [Testing](TESTING.md) — the build gate and manual verification

*Atualizado em 2026-12-13 (HEAD `37ffb1b`).*
