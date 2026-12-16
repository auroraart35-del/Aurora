<!-- generated-by: gsd-doc-writer -->

# Testing

**This repository has no automated test suite.** No test runner, no test files, no `test` script, no lint/format/type-check config, no coverage tool. What guards the site is a stack of narrower gates: `npm run build` (Astro compiles all 15 `.astro` files and enforces the content schema), the Pages CMS field types, hand-verified coherence conventions over the JSON data stores, three GitHub Actions workflows, live-site crawls after deploys, and field QA on real phones. Those checks are the contract; this document describes them.

Verified 2026-12-13 against HEAD `37ffb1b`.

## Test framework + setup

**Not detected — and there is nothing to set up.**

| Probe | Result |
| --- | --- |
| `package.json` `scripts` | `dev`, `build`, `preview`, `astro` — no `test` |
| `dependencies` | `astro ^7.5.0`, `@astrojs/rss ^4.0.20`, `fast-xml-parser ^4.5.7`, `sanitize-html ^2.18.2` |
| `devDependencies` | the field does not exist in `package.json` |
| `jest.config.*` / `vitest.config.*` / `playwright.config.*` / `.mocharc.*` / ESLint / Prettier / Biome / `.editorconfig` | none in the tree |
| `*.test.*` / `*.spec.*`, `tests/`, `__tests__/` | zero (scan excludes `node_modules/`, `dist/`, `.git/`) |
| `@astrojs/check` | not installed — there is no type-check step; do not run `npm run astro -- check` |

Runtime: Node `>=22.23.4` (`package.json` → `engines`); CI runs Node 22.

## Running tests

There is no `npm test`, no watch mode, no coverage run. The verification surface is these commands:

```bash
npm run build                      # THE gate — compiles every page, validates content + JSON
npm run dev                        # local server (Astro default http://localhost:4321 — no port pinned)
npm run preview                    # serve the built dist/

node scripts/substack.mjs          # Substack RSS -> src/data/substack.json (fails soft)
node scripts/arquivar-indicacoes.mjs  # archive last week -> indicacoes_acervo.json (fails soft)
node scripts/optimize-images.mjs   # re-encode images, report the 400 KB cap
node scripts/md-img-lazy.mjs       # add width/height + lazy attrs to markdown images
```

Dev-server convention (`AGENTS.md`): start with `astro dev --background`, then `astro dev status` / `astro dev logs` / `astro dev stop`.

Run `npm run build` after any change to `src/`, `astro.config.mjs`, `tsconfig.json`, `.pages.yml`, `scripts/`, `public/` or `.github/workflows/` — the deploy workflow builds exactly the same way.

### What `npm run build` catches

- broken imports between modules and pages
- ensaio frontmatter that violates the Zod schema in `src/content.config.ts:5-17` (`titulo` required, `data` date-coerced, `autor` defaulting to `Aurora Coletivo`) — drop `titulo` from any file in `src/content/ensaios/*.md` and the build fails. This is the closest thing the project has to a unit test.
- `getStaticPaths` errors in `src/pages/publicacoes/[slug].astro`, `src/pages/edicoes/[slug].astro`, `src/pages/ensaios/[...slug].astro`
- failures in the `GET` handler of `src/pages/rss.xml.js` — the RSS body is generated at build time, so a broken catalog breaks the feed at build, not at request time
- malformed JSON in any imported `src/data/*.json`
- CSS that Vite rejects

Green run at HEAD: `15 page(s) built in ~2.3s` — 14 routes + `404.html`, plus `dist/rss.xml`.

### What it does not catch

- runtime errors in client JS. Roughly 810 lines live in the script blocks of `src/layouts/Gazeta.astro` (lines 189–459, 460–816, 817–922), plus the 75-line `src/scripts/retro-audio.js` and the 5 components (`LeitorTools.astro` 317 lines, `Anos2000.astro`, `Cursor.astro`, `Amanhecer.astro`, `AustroBoros.astro`). A green build says nothing about any of them.
- visual and accessibility regressions
- data that is valid JSON but semantically wrong — a future publication date, a `capa` pointing at an upload that was never made, a week number that regresses
- images over the mobile payload budget

The last two are covered by the coherence checks and the budget checks below; the first by the device QA checklist.

## Writing new tests

No naming convention exists because no test files exist. If a suite is ever added, the project's constraints (four runtime dependencies and nothing else, free hosting, no browser infrastructure) point to a single `node --test` file in `scripts/` exercising pure helpers: `slugifyEdicao` (`src/data/ensaios.js:5`), `parseDataPt` (`:28`), and the ordering/renumbering inside `getCatalogoEnsaios` (`:36`). No framework, no browser.

Two cautions:

- the "AMOSTRA" posts in `src/data/site.js:28-140` are the site's demo content, not fixtures — they render in production whenever `src/data/substack.json` is empty.
- the cheapest guard for the data layer is a build-time Zod pass over `src/data/*.json` (Astro ships Zod). It rides the existing gate and needs no runner.

## Coverage requirements

No coverage tooling and no thresholds are configured.

| Type | Threshold |
| --- | --- |
| All | Not configured — no coverage tooling |

## CI integration

Three workflows, all in `.github/workflows/`. None of them runs a test step; in `deploy.yml` the build *is* the gate.

| Workflow | Triggers | What it does |
| --- | --- | --- |
| `deploy.yml` | push to `main` · `workflow_dispatch` · cron `17 */6 * * *` | checkout → Node 22 → `npm ci` → `node scripts/substack.mjs` → commit `substack: textos novos` and push if `src/data/substack.json` changed → `npm run build` → `actions/upload-pages-artifact` (`dist`) → `actions/deploy-pages` |
| `arquivar-indicacoes.yml` | cron `0 8 * * 1` (Mondays 08:00 UTC) · push touching `src/data/indicacoes.json` · `workflow_dispatch` | `node scripts/arquivar-indicacoes.mjs` → commit `acervo: arquiva semana anterior das indicações` to `src/data/indicacoes_acervo.json` |
| `zerar-contador.yml` | `workflow_dispatch` only — dispatch manually (`gh workflow run`); the former Pages CMS button was dropped by the CMS's first save (`8f17601`) | POST the Abacus reset with `secrets.ABACUS_ADMIN_KEY` → assert the value is `0` → independent GET re-check |

Failure semantics:

- **deploy.yml** — a failed build blocks the `deploy` job entirely, so CI is a hard gate on the same `astro build` you run locally. The Substack fetch is deliberately **fail-soft**: direct fetch of `https://orgaoaurora.substack.com/feed`, then an `api.allorigins.win` relay (`scripts/substack.mjs:9`); if both fail it prints `::warning::` and `process.exit(0)` (`:28-31`), keeping the previous `src/data/substack.json`. A feed outage never breaks the deploy.
- **arquivar-indicacoes.yml** — also fail-soft: `parseJsonSafe()` returns `null` on unreadable data and the script exits 0 with a message, so a malformed `indicacoes.json` leaves the archive untouched instead of failing the run.
- **zerar-contador.yml** — the only scripted assertion in the repo: it fails with `::error::reset falhou` and `exit 1` if the reset response is not HTTP 200 with `value: 0` (`:31-34`), and fails again on the follow-up GET if the counter is not `0` (`:36-45`).

Watch runs locally with the GitHub CLI (requires `gh auth login`):

```bash
gh run list --workflow=deploy.yml --limit 5
gh run watch <run-id>
gh workflow run zerar-contador.yml --repo auroraart35-del/Aurora
```

Secrets never enter the repo: `ABACUS_ADMIN_KEY` and the Cloudflare/R2 tokens live only as GitHub Actions secrets / deployment environment variables.

### CMS config gate

`.pages.yml` registers 10 Pages CMS collections (`indicacoes`, `site`, `sobre`, `mortos`, `contato`, `datelines`, `edicoes`, `faixa`, `ensaios`, `edicoes_lista`) over the JSON stores plus the `ensaios` markdown collection, with media at `public/uploads` served from `/uploads`. The config must parse in the CMS admin: Pages CMS has no `markdown` field type, and using one invalidates the whole `.pages.yml` and breaks every collection. The ensaio body is `type: rich-text` (`.pages.yml:249`) — keep new fields to types Pages CMS supports.

## Content and data coherence checks

The content stores are plain JSON files written by the CMS. Nothing machine-checks their meaning, so these invariants are verified by hand after any CMS write, content import, or radio/indicacoes change:

- every `/audio/...` and `/uploads/...` reference under `src/` resolves to a real file in `public/` — measured 2026-12-13: **61 unique references, 0 missing**
- **placeholder pairs stay in agreement.** `edicoes_lista.json` is `[]` while `edicoes.json` carries the "Ainda não há edições da revista." notice. `indicacoes.json` is week `001` with 5 items while `indicacoes_acervo.json` is `[]` (the Monday archiver has not rolled a week yet). Publishing real editions or rolling real weeks means updating each pair together, not one file alone.
- publication dates are never in the future: the `iso` field of `src/data/substack.json` and the 7 ensaios frontmatter dates
- `indicacoes.json` → `itens[].capa` files exist, and the `muertos.json` portraits exist under `public/uploads/muertos/`
- `datelines.json` has exactly one entry per page (`inicio`, `publicacoes`, `contato`)
- `radio.json` has no duplicate `src` — **144 tracks**: 23 local `/audio/*.mp3`, 121 hosted on R2
- the single source of truth stays single: pages render `site.email` / `site.substack` from `src/data/site.json`, never hardcoded copies
- Substack posts carry a non-empty `html` body (`scripts/substack.mjs:45-52` defines the shape: `id`, `titulo`, `resumo`, `iso`, `tempo`, `html`)

Run this as a scratch file from the repo root (`node coerencia.mjs`) — it is the check used on 2026-12-13:

```js
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const refs = new Set();
function scan(dir) {
  for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
    const sub = `${dir}/${e.name}`;
    if (e.isDirectory()) { if (!['node_modules', 'dist', '.git', '.astro', 'shots'].includes(e.name)) scan(sub); continue; }
    if (!/\.(json|js|astro|md)$/.test(e.name)) continue;
    for (const m of readFileSync(join(root, sub), 'utf8').matchAll(/["'`(](\/(?:audio|uploads)\/[^"'`)]+)/g)) refs.add(m[1]);
  }
}
scan('src');
const missing = [...refs].filter((r) => !existsSync(join(root, 'public', r)));
console.log(`media refs: ${refs.size} unique · missing: ${missing.length}`, missing.slice(0, 5));

const j = (f) => JSON.parse(readFileSync(join(root, 'src/data', f), 'utf8'));
const edicoes = j('edicoes.json'), lista = j('edicoes_lista.json');
console.log(`edicoes: aviso=${edicoes.titulo ? 'present' : 'EMPTY'} · edicoes_lista=${lista.length}`);
if (lista.length === 0 && !/ainda não há/i.test(edicoes.titulo + edicoes.texto))
  console.log('  WARN: empty edicoes_lista without the "no editions yet" copy in edicoes.json');

const ind = j('indicacoes.json'), acervo = j('indicacoes_acervo.json');
console.log(`indicacoes: semana=${ind.semana} itens=${ind.itens.length} · acervo=${acervo.length} semanas`);
const capas = ind.itens.map((i) => i.capa).filter(Boolean);
console.log(`capas: ${capas.length} · missing: ${capas.filter((c) => !existsSync(join(root, 'public', c))).length}`);

const sub = j('substack.json');
console.log(`substack: ${sub.length} posts · future dates: ${sub.filter((p) => new Date(p.iso) > new Date()).length} · empty bodies: ${sub.filter((p) => !p.html?.trim()).length}`);

const radio = j('radio.json'), ids = radio.map((t) => t.src);
console.log(`radio: ${radio.length} tracks · dupes: ${ids.length - new Set(ids).size}`);

const dl = j('datelines.json'), pages = dl.map((d) => d.pagina);
console.log(`datelines: ${dl.length} · dupes: ${pages.length - new Set(pages).size}`);
```

Expected output at HEAD `37ffb1b`:

```text
media refs: 61 unique · missing: 0 []
edicoes: aviso=present · edicoes_lista=0
indicacoes: semana=001 itens=5 · acervo=0 semanas
capas: 5 · missing: 0
substack: 2 posts · future dates: 0 · empty bodies: 0
radio: 144 tracks · dupes: 0
datelines: 3 · dupes: 0
```

### Verify both rendering modes

`src/data/site.js:15-19` derives `site.substackReal` from `substack.json.length > 0`, and `:194` exports `posts` as the real feed **or** the samples. Toggle `src/data/substack.json` locally to `[]` to exercise amostra mode (the disclaimer renders at `src/pages/publicacoes/[slug].astro:94-99`), then restore it. Any change to the post shape must be re-checked against every consumer: `src/pages/index.astro`, `src/pages/publicacoes.astro`, `src/pages/publicacoes/[slug].astro`, `src/pages/edicoes/[slug].astro`, `src/pages/acervo.astro`, `src/data/ensaios.js`, `src/pages/rss.xml.js`, and the mapping in `scripts/substack.mjs`.

The defensive fallbacks are part of the contract and should be exercised with empty/malformed data — the build and the home page must survive `indicacoes.json` being empty (`indicacoes.itens ?? []`, `src/pages/index.astro:20`) and a post without `html` (the reader falls back to the `corpo` paragraph array, `src/pages/publicacoes/[slug].astro:52`).

## Image budget checks

Mobile-first budget: **no referenced raster ships over 400 KB.**

```bash
node scripts/optimize-images.mjs   # re-encodes the job list, prints per-file "cap 400KB: OK|OVER"
node scripts/md-img-lazy.mjs       # markdown ![...](/uploads/…) -> <img width height loading="lazy" decoding="async">

# cap check over what the built pages actually reference
grep -ohE '/uploads/[A-Za-z0-9_.-]+\.(jpg|jpeg|png|webp)' dist/index.html dist/*/*.html dist/*/*/*.html \
  | sort -u | while read -r u; do echo "$(stat -c%s "public$u") $u"; done | sort -rn | head

# attribute check on a built article page (expect 0)
grep -oE '<img\b[^>]*>' dist/ensaios/china-schmitt-punicao/index.html | grep -vc 'width='
```

`optimize-images.mjs` reports the cap per file and sets `process.exitCode = 1` when a re-encode fails. Measured at HEAD: referenced uploads top out at **349,041 B** (all under cap); heroes are `metodo` 259,495 B · `press` 234,768 B · `rio-night` 332,492 B. Heavy originals are kept next to their `.jpg` siblings — nothing is deleted — so files over 400 KB may exist in `public/uploads`; only *referenced* files count.

Known exception: images arriving through the Substack feed keep only `src`/`alt` (the sanitize-html allowlist in `scripts/substack.mjs:39-43`), so imported article bodies have no intrinsic dimensions, no lazy attribute, and sit outside the cap. Home-page heroes stay eager with `fetchpriority="high"`; everything else is lazy.

**sharp pitfall:** both image scripts `import sharp from 'sharp'`. sharp 0.35.6 sits in `node_modules` and in `package-lock.json` — pinned as Astro's **optional peer** (`"sharp": "^0.35.4"`) — but is **not** declared in `package.json`. A normal `npm ci` installs it; it goes missing only without the lockfile, with `--omit=optional`, or on a platform whose `@img/*` package is skipped — then `npm install sharp`. Nothing under `src/` imports sharp — it is a tool, not a site dependency.

## Device QA checklist

Nothing here is automated; run `npm run preview` (or the live site) on the real device. This is the layer a green build cannot reach.

1. **Mobile Safari / WebKit blank render** — the bug class neutralized by the inline guard at `src/layouts/Gazeta.astro:64-76` (`if (appleWebKit) document.startViewTransition = undefined;`) plus `<ClientRouter fallback="swap" />` at `:77`. Open `/`, `/publicacoes/`, one `/publicacoes/<slug>/` and one `/ensaios/<slug>/`, click through internal links, reload mid-navigation: the page must never go blank. Confirm the guard is served ahead of the router chunk:
   `curl -s https://www.ligaurora.com.br/ | grep -c appleWebKit` → non-zero (verified 2026-12-13). Never remove `fallback="swap"`.
2. **Touch surfaces** — text must read crisp with no sheet texture anywhere (the grain overlay was removed on owner request 2026-12-16). The custom cursor stays `(pointer: fine)`-gated and must not appear on touch.
3. **Theme** — the footer toggle cycles `claro ↔ escuro`, writing `localStorage.aurora_tema` and the `data-theme` attribute (`src/layouts/Gazeta.astro:263-284`), and follows the OS on first visit. Reload and navigate: no white flash, choice persists, and the dark tokens apply from both dark blocks in `src/styles/gazeta.css`.
4. **Radio** — play/prev/next/volume (`#radio-btn`, `#radio-prev`, `#radio-next`, `#radio-vol`), channel buttons `genz` / `millennials`, and the progress bar as a keyboard slider (`#radio-prog-bar`, `role="slider"`, `tabindex="0"`, arrow keys seek). Persistence keys:
   - `localStorage`: `aurora_tema`, `aurora_radio_canal`, `aurora_radio_vol`
   - `sessionStorage`: `aurora_radio_q_<canal>` (queue), `aurora_radio_pos` (track + position), `aurora_radio_state`, `aurora_sessao_inicio`
   Check that a reload mid-track restores channel, volume and queue, and that `#radio-box` survives view transitions (`transition:persist`).
5. **Reader tools** — `copiar citação` (`#copiar-citacao`), select-a-quote `citar trecho`, the marginal-notes rail (`aria-label="notas marginais"`, `src/components/LeitorTools.astro:113`) for footnotes, and the prev/next nav (`publicações vizinhas`). Radio audio must keep playing across the navigation.
6. **RSS** — `curl -s https://www.ligaurora.com.br/rss.xml | head`: valid XML, `<language>pt-BR</language>`, one item per catalog entry, `link` values under the deployed base (`src/pages/rss.xml.js`).
7. **Counter** — the footer odometer `#contador` (`src/components/Anos2000.astro:6`) hits `abacus.jasoncameron.dev/.../ligaurora.com.br/visitantes2` and fills in digits; with the endpoint blocked it stays `------` and the rest of the page renders normally.
8. **Motion / accessibility** — `prefers-reduced-motion` respected; the marquee (`#mpause`) and the references rotator (`#rpause`) pause with one click (WCAG 2.2.2); the nav panel traps focus and closes on Escape.

## Live-site inspection after a deploy

The procedure used on every deploy round, against the production site:

```bash
# 1. every route answers; an unknown path must 404
for r in "" acervo/ contato/ edicoes/ publicacoes/ \
         publicacoes/organicismo-politico1/ ensaios/china-schmitt-punicao/ \
         ensaios/meiwaku-japao-arte/ ensaios/pare-de-mentir-as-criancas/ \
         ensaios/carta-aos-pretensiosos-desambiciosos/ rss.xml nao-existe/; do
  printf "%-46s %s\n" "/$r" "$(curl -s -o /dev/null -w '%{http_code}' -L "https://www.ligaurora.com.br/$r")"
done

# 2. prose really server-renders: served <p> count vs dist
curl -s -L https://www.ligaurora.com.br/ensaios/china-schmitt-punicao/ | grep -oE '<p[ >]' | wc -l
grep -oE '<p[ >]' dist/ensaios/china-schmitt-punicao/index.html | wc -l

# 3. media references return 200
grep -ohE '/uploads/[A-Za-z0-9_.-]+\.(jpg|jpeg|png|webp)' dist/index.html \
  | sort -u | while read -r u; do printf '%-52s %s\n' "$u" \
  "$(curl -s -o /dev/null -w '%{http_code}' "https://www.ligaurora.com.br$u")"; done

# 4. byte-level: built media == served media
curl -s -o /dev/null -w '%{size_download}B\n' -L https://www.ligaurora.com.br/_astro/metodo.DAxkQmew.jpg
ls -l dist/_astro/metodo.DAxkQmew.jpg
```

Measured 2026-12-14: all 14 routes + `rss.xml` return 200 and a bogus path returns 404; article prose counts match dist (`23/23`, `98/98` — a served page may add one `<p>` from the marginal-notes rail); every `/uploads` reference returns 200; media bytes match exactly (`metodo` 259,495 B served == dist). Served HTML is a few hundred bytes above dist (hosting injection) — a large delta means the deploy is not serving this build.

<!-- VERIFY: production hosting facts — Vercel serving www.ligaurora.com.br at base "/" and the GitHub Pages deployment from deploy.yml (artifact ships public/CNAME, serving at the root), plus the availability of abacus.jasoncameron.dev and api.allorigins.win — are external services. Only the canonical URL (astro.config.mjs:5) and the domain (public/CNAME) are verifiable from the repository. -->

## Known gaps

Plainly: no test covers the ~810 lines of client JS in `src/layouts/Gazeta.astro` (+ `retro-audio.js`) or the five interactive components (radio queue, theme, session timer, cursor, reader tools). Client regressions — the mobile Safari blank render is the reference case — have been caught by humans on real devices and by byte-level comparisons against production. The cheapest gates that fit the project's constraints are a `node --test` file over the pure helpers, a build-time Zod pass over `src/data/*.json`, and a Playwright crawl of the 14 routes + `404.html`; the second is a build change, the third requires browser infrastructure the project does not have.

## Related docs

- [Architecture](ARCHITECTURE.md) — components, data flow, directory layout
- [Development](DEVELOPMENT.md) — local setup, commands, code style
- [Getting Started](GETTING-STARTED.md) — prerequisites and first run
- [Configuration](CONFIGURATION.md) — env vars, `site`, build config
- [Deployment](DEPLOYMENT.md) — Vercel + GitHub Pages pipeline
