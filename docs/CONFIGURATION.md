<!-- generated-by: gsd-doc-writer -->
# Configuration

**Project:** Aurora · **Date:** 2026-12-13, updated 2026-12-28 (post-merge state)

Aurora is a pure static Astro site (`astro ^7.5.0`, default `output: 'static'`) with a deliberately tiny configuration surface: the build reads **zero** custom environment variables, there are **no `.env` files**, and all content configuration lives in repo files — `src/data/*.json` (edited through the Pages CMS git editor), `src/content/ensaios/*.md`, and the merge module `src/data/site.js`. The former `ASTRO_BASE` / `ASTRO_SITE` env wiring no longer exists: `astro.config.mjs` hardcodes the canonical site URL and `base` is Astro's default `/`. Deployment runs on two hosts from one build: Vercel (primary, `https://www.ligaurora.com.br`) and a GitHub Pages mirror driven by GitHub Actions.

## Environment variables

| Variable | Scope | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `ABACUS_ADMIN_KEY` | GitHub Actions repository secret | Yes — only for the counter reset | — | Consumed as `secrets.ABACUS_ADMIN_KEY` → `ABACUS_TOKEN` in `.github/workflows/zerar-contador.yml:23`; sent as `Authorization: Bearer …` to the Abacus reset endpoint. Logs print only the key's length, never the value. |
| `GITHUB_TOKEN` | CI, implicit | Yes (automatic) | provided by Actions | Granted by the `permissions:` blocks: `contents: write` + `pages: write` + `id-token: write` (`deploy.yml:10-13`), `contents: write` (`arquivar-indicacoes.yml:12-13`). Used by `github-actions[bot]` to commit refreshed data back to `main` and to publish the Pages artifact. |
| — | Build / dev | No | — | **No build-time variables exist.** `process.env` appears nowhere in `src/`, `scripts/`, or `astro.config.mjs` (verified). `npm ci && npm run build` needs no configuration and no network credentials. |
| R2/Wrangler credentials | Operator-side, outside the repo | No (repo never reads them) | — | Out-of-band operator env vars: uploading radio audio to the Cloudflare R2 bucket (`wrangler` CLI). Nothing in the repo consumes them. |

Details:

- **No `.env` files exist** in the repository. `.gitignore` reserves `.env` and `.env.production` (lines 17-18), and no code path reads either.
- The R2 bucket has **no repo-side config**: no `wrangler.toml` is committed; the 121 bucket URLs live as plain strings in `src/data/radio.json`. <!-- VERIFY: the R2 bucket behind https://pub-b5366b5f197840a1a820017935eb6c0f.r2.dev is public-read (no signed URLs) and is maintained outside this repository -->
- The reset workflow needs `ABACUS_ADMIN_KEY` to exist as a repository secret; without it the POST sends an empty bearer token and the run fails with a `::error::` annotation. <!-- VERIFY: the repository secret ABACUS_ADMIN_KEY is configured in the GitHub repository (auroraart35-del/Aurora) Settings → Secrets and variables → Actions --> <!-- VERIFY: the Abacus counter service at https://abacus.jasoncameron.dev is the live service the site hits (counter id ligaurora.com.br/visitantes2) — an external service not verifiable from repo contents -->

## Config files

| File | Purpose |
| :--- | :--- |
| `astro.config.mjs` | Entire Astro config: `site: 'https://www.ligaurora.com.br'` — that is all. No `base` (Astro default `/`), no integrations, no sitemap, no PWA, no `vite:` overrides, no `image:` service override (Astro 7's built-in image service applies). The canonical URL is consumed at build by `src/pages/rss.xml.js` (`context.site`). |
| `tsconfig.json` | Extends `astro/tsconfigs/strict`; includes `.astro/types.d.ts` + `**/*`, excludes `dist`. The only `.ts` file in the repo is `src/content.config.ts`; `astro check` is not wired into scripts or CI. |
| `package.json` | `private: true`, `type: "module"`, scripts `dev` / `build` / `preview` / `astro`, `engines.node: ">=22.23.4"`, and the four declared deps (`astro`, `@astrojs/rss`, `fast-xml-parser`, `sanitize-html`). See Dependencies below. |
| `.pages.yml` | Pages CMS config: media target + the `zerar-contador` action + 14 collections (13 file + ensaios). See Pages CMS below. |
| `src/content.config.ts` | Astro content-layer schema for the `ensaios` collection (zod). See Ensaios schema below. |
| `public/CNAME` | `www.ligaurora.com.br` — copied into `dist/` and read by GitHub Pages to bind the custom domain on the mirror. |
| `.gitignore` | `dist/`, `.astro/`, `node_modules/`, `npm-debug.log*`/`yarn-*`/`pnpm-*`, `.env`, `.env.production`, `.DS_Store`, `.idea/`, `shots/`, `.impeccable/hook.cache.json`, `.wrangler/`, `audios_temp/`, `scripts/*.ps1`, `scripts/*.cjs`, plus a few auxiliary-tool working-scratch caches. |
| `.vscode/extensions.json` | Recommends `astro-build.astro-vscode`. |
| `.vscode/launch.json` | "Development server" → `./node_modules/.bin/astro dev` (node-terminal launch). |

Notes:

- Dev-server convention (root `AGENTS.md`): start with **`astro dev --background`**, manage with `astro dev stop` / `astro dev status` / `astro dev logs`. No port is pinned anywhere (Astro default 4321).
- No lint/format config exists — no ESLint, Prettier, Biome, EditorConfig. No `.nvmrc` / `.npmrc`. `package-lock.json` (lockfileVersion 3) is the install source of truth (`npm ci`).
- `public/` is bulk media (23 tracked `.mp3` in `public/audio/`, CMS uploads in `public/uploads/`), served verbatim by the static hosts — configuration there is file placement, not settings.

## Dependencies (declared vs used)

| Package | Version | Status |
| :--- | :--- | :--- |
| `astro` | `^7.5.0` | declared — the framework |
| `@astrojs/rss` | `^4.0.20` | declared — used by `src/pages/rss.xml.js` |
| `sharp` | `0.35.x` | **not declared** — resolves transitively from Astro. Both `scripts/optimize-images.mjs` and `scripts/md-img-lazy.mjs` import it directly. Declare it explicitly before adding new image-pipeline code; if Astro ever stops shipping sharp, both scripts break. |

## Pages CMS (`.pages.yml`)

Git-based editor config; the CMS itself is hosted externally and authenticates via GitHub OAuth (no admin route, token, or login code exists in `src/pages/`). <!-- VERIFY: the Pages CMS hosted editor is configured to point at this repository and reads .pages.yml -->

- **Media:** `input: public/uploads` → `output: /uploads` (uploads land in git under `public/uploads/` and are served from `/uploads`).
- **Action button:** `zerar-contador` — the root `actions:` block was dropped by the Pages CMS editor on its first save (the editor rewrites the whole file and strips un-modeled root blocks) and was restored from git history. It dispatches `zerar-contador.yml` with a confirmation dialog. Seed JSON files with exactly the fielded keys: anything not modeled in `.pages.yml` is deleted on the owner's first save.
- **14 collections** — 13 `type: file` collections in `format: json`, plus 1 `type: collection`:

| Collection | Target | Notable fields (type) |
| :--- | :--- | :--- |
| `indicacoes` | `src/data/indicacoes.json` | `semana` (string), `data` (string), `itens` (object, `list: true`: `tipo` select álbum/filme/série/livro/jogo, `titulo`, `autor`, `link`, `capa` image) |
| `hero` | `src/data/hero.json` | `desc` (text), `cta_arquivo`, `cta_assine`, `chip1`–`chip3` (strings) — home hero; the title renders `site.nome` |
| `prelista` | `src/data/prelista.json` | `titulo`, `intro`, `placeholder`, `consentimento_texto`, `consentimento_versao`, `botao` |
| `chamada` | `src/data/chamada.json` | `titulo`, `texto`, `botao` — the home Assine strip (distinct copy from `prelista`) |
| `site` | `src/data/site.json` | `nome`, `email`, `x`, `rodape`, `rodape_fino` + house texts `radio_titulo`, `canal_genz`, `canal_millennials`, `contador_texto`, `selo_atualizacao`, `selo_tipografia` (strings) |
| `sobre` | `src/data/sobre.json` | `sobre`, `manifesto` (text) |
| `mortos` | `src/data/muertos.json` | list: `name`, `years`, `line` (text), `url`, `img` (image) |
| `contato` | `src/data/contato.json` | `texto` (text) |
| `datelines` | `src/data/datelines.json` | list: `pagina` select inicio/publicacoes/contato, `texto1`, `texto2`, `texto3` |
| `edicoes` | `src/data/edicoes.json` | `titulo` (string), `texto` (text) |
| `faixa` | `src/data/faixa.json` | list: `tipo` select texto/link, `texto`, `nome`, `url` |
| `edicoes_lista` | `src/data/edicoes_lista.json` | list: `titulo`, `slug`, `data`, `descricao` (text), `publicacoes` (string, `list: true`) |
| `ensaios` | `src/content/ensaios` (`format: yaml-frontmatter`, `filename: '{primary}.md'`) | `titulo`, `autor` (default `Aurora Coletivo`), `data` (date), `edicao`, `tag`, `resumo` (text), `body` (**rich-text**) |

- **Field-type rule:** Pages CMS has **no `markdown` field type**. The ensaios body is configured as `type: rich-text`; a `type: markdown` entry is invalid and the editor drops the field. Field types actually in use here: `string`, `text`, `select`, `image`, `object` (`list: true`), `date`, `rich-text`.
- **Data files not managed by the CMS:** `src/data/indicacoes_acervo.json` (generated by CI weekly). `radio.json` IS CMS-managed (collection `radio`; 144 tracks: 121 R2 URLs, 23 `/audio/` files, channel field `canal` with values `genz`/`millennials`).

## Ensaios schema (`src/content.config.ts`)

`glob` loader over `**/*.md` with base `./src/content/ensaios` (grows via the CMS). Zod schema — superset of the Pages CMS form:

```ts
titulo: z.string(),            // required
resumo: z.string().optional(),
autor: z.string().default('Aurora Coletivo'),
data: z.coerce.date(),
edicao: z.string().optional(), // groups essays into /edicoes
dossie: z.string().optional(), // legacy synonym of edicao
tag: z.string().optional(),
destaque: z.boolean().optional(),
notas: z.string().optional(),  // CMS "Notas de rodapé" box: one note per line
```

The body is the markdown content itself (after the frontmatter), processed by Astro 7's default markdown processor (Sätteri), which passes raw HTML through unchanged — the behaviour `scripts/md-img-lazy.mjs` relies on. A `notas` frontmatter key is injected by `src/pages/ensaios/[...slug].astro` as `[^n]` definitions appended to the body (line order = reference number); use the box OR inline definitions at the end of the body, never both.

## GitHub Actions workflows (`.github/workflows/`)

Three workflows, no lint/test/type-check steps in any of them:

| Workflow | Triggers | Permissions | What it does |
| :--- | :--- | :--- | :--- |
| `deploy.yml` — *Deploy to GitHub Pages* | push to `main`; `workflow_dispatch` | `contents: write`, `pages: write`, `id-token: write`; concurrency group `pages`, `cancel-in-progress: false` | checkout → setup-node (Node **22**) → `npm ci` → `npm run build` (the Pages job passes `--base` from `steps.pages.outputs.base_path` for the mirror) → `upload-pages-artifact@v3` (`path: dist`) → `deploy` job `actions/deploy-pages@v4` against the `github-pages` environment. The 6-hour Substack re-poll cron, the importer step and its bot commit were removed on 2026-12-16. |
| `arquivar-indicacoes.yml` — *Arquivar indicações da semana* | `cron: '0 8 * * 1'` (Mondays 08:00 UTC / 05:00 BRT); push filtered to `src/data/indicacoes.json`; `workflow_dispatch` | `contents: write` | checkout with `fetch-depth: 0` (the script reads file history via `git show`) → `node scripts/arquivar-indicacoes.mjs` → bot commit of `src/data/indicacoes_acervo.json` (with `git pull --rebase` before push). |
| `zerar-contador.yml` — *Zerar contador de visitantes* | `workflow_dispatch` only (fired by the Pages CMS action button; accepts an unused `payload` input) | `contents: read` | POST `reset/ligaurora.com.br/visitantes2` to Abacus with `Bearer $ABACUS_TOKEN` (from secret `ABACUS_ADMIN_KEY`), echo of key **length** only, fail with `::error::` unless HTTP 200 and value `0`; independent verification via a second `get` call. |

Resilience knob: `scripts/arquivar-indicacoes.mjs` exits **0** with a message on unreadable data, so a malformed `indicacoes.json` never fails the weekly run. (The Substack importer's fail-soft fetch went with it on 2026-12-16.)

## Client-persisted keys (browser storage)

There is no server-side state; user/session settings are browser storage keys:

| Key | Store | Values | Purpose |
| :--- | :--- | :--- | :--- |
| `aurora_tema` | localStorage | `'claro'` \| `'escuro'` | Manual theme toggle (footer). Absent key = follow OS (`prefers-color-scheme`); set on first toggle (`public/assets/site.js`; the layout head script re-applies it on every full load). |
| `aurora_radio_canal` | localStorage | `'genz'` \| `'millennials'` (default `'genz'`; invalid values reset to `'genz'`) | Radio channel selection (`public/assets/site.js` `initRadio`). |
| `aurora_radio_vol` | localStorage | one of `1, 0.6, 0.25, 0` (default `1`) | Radio volume step (`public/assets/site.js` `initRadio`). |
| `aurora_dev` | localStorage | `'1'` (set once by visiting any page with `?dev=1`) | Marks this browser as dev: it only reads the visitor counter, never hits it (`src/components/Anos2000.astro:23,27`). |
| `aurora_visita` | sessionStorage | `'1'` | One counter hit per browser session, only on hostnames ending `ligaurora.com.br` (`src/components/Anos2000.astro:28-32`). |
| `aurora_radio_pos` | sessionStorage | JSON `{ src, t }` | Resume position (track + time) of the radio across MPA reloads; written while playing, cleared on pause, canal switch, track advance and cross-tab yield. |
| `aurora_radio_play_ts` | localStorage | `"<ts>:<tab-id>"` | Single-stream radio: every playback start stamps it; other tabs yield to a newer start (BroadcastChannel `aurora-radio` is the primary signal, this key is the fallback). |
| `aurora_radio_state` | sessionStorage | JSON | Dead legacy pre-merge key (`Gazeta.astro`); nothing in `site.js` reads or writes it. |
| `aurora_radio_q_<canal>` | sessionStorage | JSON | Per-channel queue state; `<canal>` is dynamic (`genz`/`millennials`) (`public/assets/site.js` `initRadio`). |
| `aurora_sessao_inicio` | sessionStorage | numeric string | Session start timestamp (footer session clock). |

## Image pipeline tunables (run by hand, not in CI)

`scripts/optimize-images.mjs` — mobile payload guard. Tunables at the top of the file:

- `const Q = 84` — default JPEG quality; individual jobs may override it (e.g. `quality: 86`).
- Hard payload rule: no raster ships over **400 KB** (checked as `size < 400000` in the per-file report line).
- Flatten background `#fff8f7` (the light canvas colour) when converting to JPEG; `withoutEnlargement: true` resize (heroes at `width: 1600`).
- The `jobs` array is the config: `[src, out, { width, quality }]` triples. PNG uploads get a `.jpg` sibling — originals are kept, nothing is deleted. Run with `node scripts/optimize-images.mjs`, then commit.

`scripts/md-img-lazy.mjs` — rewrites markdown image shorthand `![alt](/uploads/…)` (whole-line match) into explicit `<img src alt loading="lazy" decoding="async" width height />` tags, reading intrinsic dimensions through `sharp` from the matching file under `public/`. Walks all `.md` under `src/content`. Run after adding markdown images, then commit.

## Required vs optional

**Nothing fails startup for lack of configuration.** There is no startup/env validation code (`if (!process.env.X) throw`) anywhere in the repo — the one runtime schema guard is the Zod collection schema in `src/content.config.ts` (ensaios frontmatter):

- **Build/dev: zero required settings.** A fresh clone needs only Node `>=22.23.4` + `npm ci`.
- **Deploy to GitHub Pages: zero required secrets** — `GITHUB_TOKEN` is implicit from the `permissions` blocks; the Pages environment `github-pages` is provided by GitHub.
- **Counter reset: `ABACUS_ADMIN_KEY` is required** as a repository secret; missing ⇒ the workflow fails with `::error::reset falhou`.
- **Vercel build: zero required env vars** — the preset runs `npm run build` with the repo's committed data.

## Defaults

| Setting | Default | Where set |
| :--- | :--- | :--- |
| Astro `base` | `/` | Astro built-in (`astro.config.mjs` sets no `base`); all internal links derive from `import.meta.env.BASE_URL` (15+ call sites) |
| Canonical site URL | `https://www.ligaurora.com.br` | `astro.config.mjs:5` (hardcoded, no env) |
| Articles | ensaios collection (CMS-edited) | `src/content/ensaios/*.md` → `getCatalogoEnsaios()`; the Substack feed import was removed on 2026-12-16 |
| Theme | OS `prefers-color-scheme` until the user toggles | absence of `aurora_tema` (head script + `site.js`) |
| Radio channel | `'genz'` | `site.js` `initRadio` fallback |
| Radio volume | `1` | `vols = [1, 0.6, 0.25, 0]` in `site.js` |
| Node in CI | `22` (`node-version: 22`) | `deploy.yml:26`, `arquivar-indicacoes.yml:24` |
| Local dev port | `4321` | Astro default; nothing pins a port |
| Image quality / cap | JPEG quality `84`, 400 KB per-file rule, flatten bg `#fff8f7` | `scripts/optimize-images.mjs:8,15,18` |

## Per-environment overrides

- **No env files, no `NODE_ENV` conditionals** — there are no `.env.development` / `.env.production` / `.env.test` files and no `NODE_ENV` branches in any `.astro` / `.js` / `.mjs` source.
- **The build is environment-independent:** the same artifact serves both hosts (both at base `/`). The only runtime host-aware logic is client-side: the visitor counter hits Abacus only when `location.hostname.endsWith('ligaurora.com.br')` and no `aurora_dev` flag is set (`src/components/Anos2000.astro:26-32`), so preview/GitHub-Pages mirrors and dev browsers read the counter without polluting it.
- **CI overrides:** none in `deploy.yml`'s build step (`npm run build` runs with plain CI env); the historical `ASTRO_BASE` override is gone.
- **Vercel** builds the primary site with the Astro preset defaults — there is **no `vercel.json`** in the repo. <!-- VERIFY: the Vercel project is linked to auroraart35-del/Aurora (main branch), uses the Astro preset defaults, and www.ligaurora.com.br is configured as the production domain in the Vercel project settings -->
- **GitHub Pages** serves the mirror via `deploy.yml`; the domain binds through `public/CNAME`. <!-- VERIFY: DNS for www.ligaurora.com.br points at both hosts (Vercel A/CNAME and the GitHub Pages domain) -->
