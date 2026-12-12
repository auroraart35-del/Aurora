# Phase 4: Editorial CMS (Sveltia) - Pattern Map

**Mapped:** 2026-12-12
**Files analyzed:** 16 (9 new + 7 modified/deleted) — plus 5 verified-no-change files listed at the end
**Analogs found:** 12 / 16 (4 new-surface files have no repo analog → drive from 04-RESEARCH.md)
**Analog gate:** every analog path below was verified git-tracked via `git ls-files` at HEAD `30789fc`. Current source (post-Phase 1) was read directly; `.planning/codebase/` maps are pre-Phase-1 and were NOT used as analog sources.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/content.config.ts` (NEW) | config | transform (build-time zod validation) | `astro.config.mjs` (structural only) + RESEARCH Pattern 1 | **none** → research-driven |
| `src/content/artigos/<slug>/index.md` ×7 (NEW) | model (content entries) | file-I/O (glob loader → build) | `src/data/site.js` posts array (migration source) | role-match (data 1:1, format new) |
| `src/content/site.json` (NEW) | store | file-I/O (file() loader → build) | `src/data/site.js` `site` object (lines 18–27) | role-match (data 1:1, format new) |
| `src/content/mortos.json` (NEW) | store | file-I/O (file() loader → build) | `src/data/site.js` `mortos` array (lines 153–160) | role-match (img field changes — see assignment) |
| `src/content/picks.json` (NEW) | store | file-I/O (file() loader → build) | `src/data/site.js` `picks` array (lines 165–170) | role-match (1:1) |
| `public/admin/index.html` (NEW) | route (new surface) | request-response (static SPA) | — (public/ holds only favicons) | **none** → RESEARCH Pattern 2 |
| `public/admin/config.yml` (NEW) | config (CMS) | request-response (SPA fetches at runtime) | — | **none** → RESEARCH Code Example 1 |
| `public/mortos/` ×6 images (MOVED) | utility (static asset) | file-I/O → static serve | `public/favicon.svg` + `Gazeta.astro:32` base-prefix pattern | role-match (partial) |
| `scripts/migrate.mjs` (NEW, optional) | migration | batch (one-shot) | — (no `scripts/` dir exists) | **none** → RESEARCH Pitfall #7 |
| `src/pages/index.astro` (MOD) | route | file-I/O (build-time SSG read) | itself (current implementation) | exact (self-rewire) |
| `src/pages/publicacoes.astro` (MOD) | route | file-I/O (build-time SSG read) | itself | exact (self-rewire) |
| `src/pages/publicacoes/[slug].astro` (MOD) | route (dynamic) | file-I/O (getStaticPaths over collection) | itself + RESEARCH Code Example 2 | exact (self-rewire) |
| `src/pages/contato.astro` (MOD) | route | file-I/O (build-time SSG read) | itself | exact (self-rewire) |
| `src/layouts/Gazeta.astro` (MOD) | component (layout) | build-time (slot composition) | itself | exact (self-rewire) |
| `src/data/site.js` (DELETE) | store (data seam) | module imports (5 importers) | itself (the seam being dissolved) | exact (self) |
| `src/assets/img/` (PARTIAL MOVE) | utility (assets) | bundler import → static serve | current bundler imports `site.js:11–16` | exact (self) |

**Verified no-change (do not touch):** `.github/workflows/deploy.yml` (CMS commits trigger it unchanged — RESEARCH VERIFIED lines 3–5, 29–35), `src/styles/gazeta.css` (design lock; all empty-state classes already exist — see Shared Patterns §2), `astro.config.mjs` (base discipline already env-driven), `tsconfig.json` (extends `astro/tsconfigs/strict`, `include: ["**/*"]` — already covers a new `.ts` file; note `src/content.config.ts` will be the repo's **first `.ts` source file**), `package.json` (zero new dependencies — phase constraint).

**Flag for planner:** RESEARCH.md:343 lists the site.js importers as `index.astro:3`, `publicacoes.astro:4`, `publicacoes/[slug].astro:3`, `layouts/Gazeta.astro:3` — it **misses `contato.astro:3`** (`import { site } from '../data/site.js'`, verified in current source; CONTEXT.md:87 does list contato). All 5 importers must be rewired before site.js is deleted.

---

## Pattern Assignments

### `src/content.config.ts` (config, build-time transform) — NEW

**No repo analog** (first `.ts` source file). Structural precedent: `astro.config.mjs` (lines 1–7) — root-level config, env-driven, minimal. The pattern itself is Astro 7 content-layer convention, source-verified in 04-RESEARCH.md Pattern 1 (lines 213–245):

```typescript
// RESEARCH Pattern 1 — verified against installed astro@7.5.0
import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const artigos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/artigos' }),
  schema: z.object({
    numero: z.string(),            // '007' — STRING preserves zero-padding ("nº 007" render)
    data: z.string(),              // '04 dez 2026' pt-BR display string — index.astro parses it (Pitfall #3)
    meta: z.string(),
    titulo: z.string(),
    resumo: z.string(),
    tempo: z.string(),             // '6 min'
    destaque: z.boolean().default(false),  // D-06
    draft: z.boolean().default(true),      // D-10 — migrated posts are drafts
  }),
});
export const collections = { artigos /* + file()-loaded site / mortos / picks */ };
```

**Binding constraints (from RESEARCH, all source-verified):**
- File MUST be `src/content.config.ts` — the legacy `src/content/config.ts` (assumed by 04-CONTEXT.md:86) throws `LegacyContentConfigError` in Astro 7.5.0 (Pitfall #1; RESEARCH Open Question #2 is a correction, not a question).
- Every collection MUST have a `loader` (`glob()`/`file()`) — loader-less collections are silently skipped, zero entries, no error (Pitfall #2).
- Import `z` from `astro/zod`, never `zod` directly (RESEARCH Standard Stack, Supporting).
- Dead fields `tag`, `kws`, `dest` are DROPPED (CONTEXT.md discretion; they exist at site.js:39,45–47,64 etc.).
- `data` stays the pt-BR display string — `index.astro:11–17` parses it with `/^(\d{2}) ([a-z]{3})/i` + `MESES_PT` (Pitfall #3). Changing the format requires rewiring that parser in the same task.
- D-06 exactly-one-destaque is a cross-entry invariant zod cannot enforce per-file → build-time assertion in `index.astro` frontmatter (Pitfall #9; RESEARCH Code Example 3, lines 574–575).

---

### `src/content/artigos/<slug>/index.md` ×7 (model, file-I/O) — NEW

**Analog (data source):** `src/data/site.js` posts array. First entry verbatim (lines 36–53) — the migration source for draft #1:

```javascript
{
  id: 'forma-energetica-do-mundo',        // → filename slug (glob id = filename → URLs stay stable)
  numero: '007',                          // → frontmatter numero: "007" (string)
  tag: 'nota',                            // DROPPED (discretion)
  data: '04 dez 2026',                    // → frontmatter data: "04 dez 2026"
  meta: 'turno 03:00 · 04.12.',           // → frontmatter meta
  titulo: 'A forma energética do mundo: notas de fechamento',  // → frontmatter titulo
  resumo: 'Notas do fechamento de 03:00: como a energia do mundo vira pauta antes do sol.',  // → resumo
  tempo: '6 min',                         // → tempo
  kws: ['energia', 'fechamento'],         // DROPPED
  lead: true,                             // → destaque: true (ONLY post 007 has it — site.js:46)
  dest: true,                             // DROPPED
  corpo: ['Nota de fechamento, 03:12. …', 'O protocolo das 05:00 …', 'O arquivo registra …'],  // → Markdown body, paragraphs separated by blank lines
}
```

**Full 7-post field mapping:** RESEARCH Pattern 4 table (lines 299–310). **Entry layout:** folder-per-entry (`<slug>/index.md`) per RESEARCH Pattern 3 — keeps D-13 media uploads entry-relative and base-safe; flat `<slug>.md` is the documented alternative (RESEARCH line 291) but the folder pattern is the one the official Sveltia×Astro guide exercises end-to-end.

**Binding rules:**
- `draft: true` on ALL 7 (D-10) — visible in CMS, never rendered.
- Filenames = current ids (`forma-energetica-do-mundo`, `cartas-dos-navegadores`, `veu-da-progresso`, `turno-0300`, `nove-criterios`, `ata-publica`, `ata-1-horizontes`) — glob loader's default ID generator uses the path-derived slug (RESEARCH VERIFIED `loaders/glob.js:19–38`), so current URLs stay stable.
- `render(entry).Content` emits the same `<p>` sequence that `[slug].astro:38–40`'s `p.corpo.map(par => <p>{par}</p>)` emits today (RESEARCH Pattern 4, line 307).
- **Pitfall #7 (migration script):** a `scripts/migrate.mjs` CANNOT `import` site.js in plain Node — site.js:11–16 imports `.jpg`/`.webp` assets (`ERR_UNKNOWN_FILE_EXTENSION`). RESEARCH recommends inlining the 7 posts' data or hand-writing the 7 files (7 is manual-scale). The migration script has **no repo analog** (no `scripts/` dir exists — RESEARCH Runtime State Inventory).

---

### `src/content/site.json` (store, file-I/O) — NEW

**Analog:** `src/data/site.js` `site` object (lines 18–27), verbatim:

```javascript
export const site = {
  nome: 'Aurora Coletivo',
  // AMOSTRA — trocar pelo endereço real do Substack quando ele existir.
  substack: 'https://orgaoaurora.substack.com',
  substackReal: false, // false = as páginas exibem o aviso de amostra
  // AMOSTRA — trocar pelo endereço real de contato.
  email: 'contato@auroracoletivo.com.br',
  emailReal: false,
  protocolo: 'fechamento 03:00 · publicação 05:00 BRT',
};
```

**Changes at migration:** drop `substackReal` + `emailReal` (D-05); keep `nome`, `substack`, `email`, `protocolo`. **Open Question #6 (RESEARCH:672–675):** `manifesto` (site.js:176–182, 5 paragraphs, consumed at `index.astro:59` via `manifesto.map(par => <p>{par}</p>)`) is not in D-04's list but the "full editorial surface" wording leans inclusive — RESEARCH recommends including it here; planner decides. Consumers to rewire: `Gazeta.astro:3,67` (`site.substack`), `contato.astro:3,19` (`site.email`), `[slug].astro:3,48` (`site.substack`), `index.astro:3` (manifesto).

---

### `src/content/mortos.json` (store, file-I/O) — NEW

**Analog:** `src/data/site.js` `mortos` array (lines 153–160). Shape per entry (line 154):

```javascript
{ name: 'Fernando Pessoa', years: '1888–1935', line: 'heteronímia: …', url: 'https://pt.wikipedia.org/wiki/Fernando_Pessoa', img: imgPessoa.src },
```

**Critical change — `img` field:** today it holds a **bundler-resolved `.src` value** (imports at site.js:11–16; RESEARCH VERIFIED site.js:153–160). CMS-editable content can't hold bundler URLs → move the 6 image files to `public/mortos/`, store **bare filenames**, render with `` `${base}mortos/${img}` `` (RESEARCH Pattern 4, line 310; Open Question #4 recommends confirming with owner).

**Consumer wiring trap (verified in current source):** the home rotator serializes the array into a data attribute — `index.astro:64`: `<section class="inspo" id="rot" data-items={JSON.stringify(mortos)}>` — and `Gazeta.astro:173` sets `face.src = it.img` **directly from JSON**. After the move, `index.astro` must build the JSON with base-prefixed URLs, e.g. `JSON.stringify(mortos.map(m => ({ ...m, img: `${base}mortos/${m.img}` })))`, or the rotator breaks under `/Aurora/`. The rotator script itself (`Gazeta.astro:161–193`) needs no other change.

---

### `src/content/picks.json` (store, file-I/O) — NEW

**Analog:** `src/data/site.js` `picks` array (lines 165–170), verbatim:

```javascript
export const picks = [
  { tipo: 'álbum', shape: 'r-sq', t: 'Título do álbum', a: 'Artista' },
  { tipo: 'filme', shape: 'r-po', t: 'Título do filme', a: 'Direção' },
  { tipo: 'série', shape: 'r-po', t: 'Título da série', a: 'Criação' },
  { tipo: 'livro', shape: 'r-po', t: 'Título do livro', a: 'Autoria' },
];
```

1:1 migration. `shape` is a CSS class token (`r-sq`/`r-po`) consumed at `index.astro:105` (`<span class={`cover ${p.shape}`}>`) — keep as string with a fixed options list in Sveltia (RESEARCH Code Example 1, line 529). Consumer: `index.astro:99–111` (picks grid + head line 101, which carries an `[amostra]` note to retire — see Shared Patterns §5).

---

### `public/admin/index.html` (route/new surface, request-response) — NEW

**No repo analog** (`public/` holds only `favicon.ico`/`favicon.svg`). Pattern is the official Sveltia×Astro static bundle, verbatim from RESEARCH Pattern 2 (lines 253–265, CITED sveltiacms.app/docs/start#manual-installation):

```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="robots" content="noindex" />
    <title>Sveltia CMS</title>
  </head>
  <body>
    <script src="https://unpkg.com/@sveltia/cms/dist/sveltia-cms.js"></script>
  </body>
</html>
```

**Binding rules (RESEARCH lines 119, 267):** unversioned CDN URL on purpose (pinning discouraged); do NOT add `type="module"`; do NOT add any CSS `<link>` (stray stylesheet link is a known artifact); `noindex` meta doubles as anonymity discipline (`/admin` unlinked from the public site — CONTEXT.md discretion). Dev-server caveat: dev URL is `http://localhost:4324/Aurora/admin/index.html` (explicit `index.html`; base applies in dev too); prod is `/Aurora/admin/`. Astro copies `public/` verbatim into `dist/` — no build processing, no workflow change.

---

### `public/admin/config.yml` (config/CMS, request-response) — NEW

**No repo analog.** Full skeleton is RESEARCH Code Example 1 (lines 447–534) — the planner should copy it from there rather than re-derive. Essential spine:

```yaml
backend:
  name: github
  repo: auroraart35-del/Aurora        # VERIFIED git remote
  branch: main                        # D-11 direct commits
  base_url: https://sveltia-cms-auth.<SUBDOMAIN>.workers.dev   # D-02/D-03; owner fills real URL

output:
  omit_empty_optional_fields: true    # Pitfall #4 — prevents ""/[]/null optional-field zod failures

collections:
  - name: artigos                     # entry collection, folder per entry (Pattern 3)
    folder: src/content/artigos
    path: '{{slug}}/index'
    media_folder: ''
    public_folder: ''
    create: true
    fields: [ numero, data, meta, titulo, resumo, tempo, destaque, draft, body ]  # widget: markdown for body
  - name: configuracao-do-site        # file collection → src/content/site.json (format: json)
  - name: mortos                      # file collection → src/content/mortos.json (list widget)
  - name: picks                       # file collection → src/content/picks.json (list widget)
```

**Binding rules:** `publish_mode` OMITTED → simple workflow = direct commits to `main` (D-11). `substackReal`/`emailReal` fields must NOT appear (D-05). Field names avoid spaces/colons/dots/asterisks. No Decap-only options (`date` widget, `allow_multiple`, camelCase). Package audit: `@sveltia/cms` returned SUS (too-new only) → planner inserts one `checkpoint:human-verify` before first editor use (RESEARCH lines 127–132).

---

### `public/mortos/` ×6 images (utility/static asset) — MOVED

**Analog (static-serve precedent):** `public/favicon.svg`, consumed base-prefixed at `Gazeta.astro:32`:

```html
<link rel="icon" type="image/svg+xml" href={`${base}favicon.svg`} />
```

**What moves:** `camoes.jpg`, `pessoa.jpg`, `nietzsche.jpg`, `deleuze.webp`, `marinetti.jpg`, `junger.jpg` (the 6 `img` imports at `site.js:11–16`). **What stays in `src/assets/img/`:** `press.jpg` (consumed `index.astro:4,46` lead card + `publicacoes.astro:3,48` plate) and `rio-night.jpg` (consumed `contato.astro:4,27` plate) — design elements, not CMS content (RESEARCH structure diagram, lines 196–197). Rendering rule after the move: `` `${base}mortos/${img}` `` (template-rendered `<img>` may prepend `base` explicitly — the favicon pattern; RESEARCH Pitfall #5 says this is acceptable ONLY for templates, never for Markdown bodies).

---

### `src/pages/index.astro` (route, build-time read) — MODIFIED

**Analog:** itself. Current consumption points (all must rewire or guard):

**Imports + destaque derivation (lines 2–9):**
```javascript
import { posts, mortos, picks, manifesto } from '../data/site.js';
const base = import.meta.env.BASE_URL;
const feed = posts;
const destaque = feed.find(f => f.lead);          // ← Pitfall #8: crashes when zero published (day one: all 7 are drafts)
```

**Rewire target** (RESEARCH Code Example 3, lines 568–591): `getCollection('artigos', ({ data }) => data.draft !== true)` + explicit `posts.sort((a, b) => b.data.numero.localeCompare(a.data.numero))` (collection order is non-deterministic — current order dependency is site.js:33 "Ordem: mais recente primeiro") + destaque guard:

```javascript
const destaques = published.filter((p) => p.data.destaque);
if (destaques.length > 1) throw new Error('destaque: exatamente um artigo publicado por vez (D-06)');
const destaque = destaques[0]; // undefined → empty state (D-10)
```

**Markup that consumes destaque/published (guards needed):** dateline `data-numero={destaque.numero}` (line 21), lead card `${base}publicacoes/${destaque.id}/` + `destaque.numero/titulo/resumo/meta` (lines 44–54), picks head `semana nº {destaque.numero} · {semanaData(destaque.data)}` (line 101). The `semanaData` parser (lines 11–17) stays — it's the Pitfall #3 coupling that keeps `data` a display string.

**Empty state (D-10):** when `destaque` is undefined, render the 404-register block (verbatim tokens in Shared Patterns §2; RESEARCH Code Example 3 lines 581–587 has the draft copy). Also retire `[amostra]` from the destaque band (line 85) and picks head (line 101).

**Mortos/manifesto/picks rewiring:** `manifesto.map` (line 59) → collections data; `data-items={JSON.stringify(mortos)}` (line 64) → base-prefixed img URLs (see mortos.json assignment above); picks (lines 103–109) → picks.json data.

---

### `src/pages/publicacoes.astro` (route, build-time read) — MODIFIED

**Analog:** itself. Current ledger (lines 37–45) maps `publicacoes = posts` unconditionally — **Pitfall #8:** with zero published entries it renders an empty `<nav class="ledger">`; the empty-state branch must land WITH the collection switch.

```html
<nav class="ledger" aria-label="arquivo de publicações">
  {publicacoes.map(p => (
    <a class="row" href={`${base}publicacoes/${p.id}/`}>
      <span class="num">nº {p.numero}</span>
      <span class="title">{p.titulo}</span>
      <span class="date">{p.data} · abrir ↓</span>
    </a>
  ))}
</nav>
```

Rewire: `posts` → draft-filtered, numero-sorted collection; entry id = filename slug (URLs stable). `[amostra]` retirements: form note (line 33) and archive band (line 36). The "edições em breve" band+cell (lines 17–23) is existing empty-state register #2 — reuse, don't reinvent. `imgPress` (lines 3, 48) stays a bundler import (design element).

---

### `src/pages/publicacoes/[slug].astro` (route/dynamic, build-time read) — MODIFIED

**Analog:** itself (`getStaticPaths`, lines 5–7) + RESEARCH Code Example 2 (lines 538–562). Current:

```javascript
export function getStaticPaths() {
  return posts.map((p) => ({ params: { slug: p.id }, props: { p } }));
}
const i = posts.findIndex((x) => x.id === p.id);
const anterior = posts[i + 1]; // mais antiga
const proxima = posts[i - 1]; // mais recente
```

Rewire target (RESEARCH Code Example 2):

```astro
---
import { getCollection, render } from 'astro:content';
export async function getStaticPaths() {
  const posts = await getCollection('artigos', ({ data }) => data.draft !== true); // drafts → no page → 404 (D-10)
  posts.sort((a, b) => b.data.numero.localeCompare(a.data.numero));
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}
const { post } = Astro.props;
const { Content } = await render(post);   // replaces p.corpo.map(par => <p>{par}</p>) at lines 38–40
---
```

**Other rewiring points (verified):** prev/next + "publicação {i+1} de {posts.length}" (lines 11–13, 30) recompute from the sorted published array; `site.substack` link (line 48) → collections config data; **delete the `substackReal` amostra notice block (lines 79–84) per D-05**; the `.vazio` prev/next placeholders (lines 60–75) are existing empty-state register #3 — keep as-is. `getEntryBySlug`/`getDataEntryById` are deprecated throwers in 7.x — use `getCollection`/`getEntry` only (RESEARCH anti-patterns).

---

### `src/pages/contato.astro` (route, build-time read) — MODIFIED

**Analog:** itself. Current (lines 3, 18–23):

```html
---
import { site } from '../data/site.js';
---
    <p style="margin-top:18px">
      <a href={`mailto:${site.email}`} style="font-size:16px;letter-spacing:.02em">{site.email}</a>
      {!site.emailReal && (
        <span style="display:block;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--hot);margin-top:6px">[amostra] endereço provisório</span>
      )}
    </p>
```

Rewire: `site.email` → collections/config data (file()-loaded site collection); **delete the `emailReal` notice block (lines 20–22) per D-05**. `imgRio` (lines 4, 27) stays a bundler import (design element). This file was missed by RESEARCH's importer list but is named in CONTEXT.md:87 and confirmed in current source.

---

### `src/layouts/Gazeta.astro` (component/layout, build-time) — MODIFIED

**Analog:** itself. Consumption points (verified):

- **Line 3:** `import { site } from '../data/site.js';` → collections config data.
- **Line 67:** `<a class="quiet" href={site.substack} …>assine</a>` → config data.
- **Line 83 (footer):** `textos de amostra marcados [amostra] · imagens: Wikimedia Commons …` → D-05 retire the `[amostra]` clause (keep the image-credit clause).
- **Lines 204–215 (sample form script):** the honest-state form handler ("registado: a assinatura abre quando o canal estrear — este formulário é de amostra") — the form itself stays backend-less (SUBS-01 deferred), but per D-05 the sample-vs-real honesty becomes the owner's responsibility; planner decides the copy. This is the "sample-notice script block" CONTEXT.md:82 refers to.
- **Lines 161–193 (references rotator):** no structural change, but its input contract changes — see the mortos.json assignment (base-prefixed `img` in the JSON the page serializes).
- **Line 32 (favicon):** the base-prefix precedent for `public/mortos/` rendering.
- **Slot composition (lines 77–79):** `<main class="layer-wrap"><slot /></main>` — unchanged; pages keep composing via slot. There is no `src/components/` and the admin UI is external (Sveltia), so this phase adds no component-layer files.

---

### `src/data/site.js` (store/data seam) — DELETE after migration

**Analog:** itself — it IS the seam being dissolved. Header comment (lines 1–9) states the "UM PONTO DE TROCA" principle; CONTEXT.md:79 restates it for the CMS era: "pages never change when content goes real" becomes "content never lives in pages".

**Deletion order (hard dependency):** rewire all 5 importers first — `index.astro:3`, `publicacoes.astro:4`, `publicacoes/[slug].astro:3`, `contato.astro:3`, `Gazeta.astro:3` — then delete. After deletion, `src/assets/img/` keeps only `press.jpg` + `rio-night.jpg` (the 6 mortos imports at lines 11–16 move to `public/mortos/`). Acceptance: `npm run build` green on a draft-only tree (no page may assume a published article exists — Pitfall #8).

---

### `scripts/migrate.mjs` (migration, batch) — NEW, OPTIONAL — NO ANALOG

No `scripts/` directory exists (RESEARCH Runtime State Inventory). RESEARCH Pitfall #7 (lines 387–391): the script cannot `import` site.js in plain Node (jpg/webp imports → `ERR_UNKNOWN_FILE_EXTENSION`). Recommended: inline the 7 posts' data in the script, or hand-write the 7 `.md` files directly (7 is manual-scale). If the planner picks "hand-write", this file disappears from the phase entirely.

---

## Shared Patterns

### 1. BASE_URL discipline (applies to: all rewired pages, mortos rendering, admin links)
**Source:** `astro.config.mjs:5–7` (`base: process.env.ASTRO_BASE ?? '/Aurora/'`) + the per-page pattern at `index.astro:5`, `publicacoes.astro:5`, `publicacoes/[slug].astro:10`, `404.astro:3`, `Gazeta.astro:17`:
```javascript
const base = import.meta.env.BASE_URL;
// links: href={`${base}publicacoes/${p.id}/`}   assets: href={`${base}favicon.svg`}
```
Every internal link and template-rendered asset goes through `base`. Markdown-body images are the exception — they must be **relative** (entry-relative media, Pattern 3); absolute `/...` paths in Markdown are neither base-prefixed nor processed (RESEARCH Pitfall #5, source-verified `satteri-processor.js:26–30`). Stale-value warning: HERMES.md:14,55,63 say `/aurora-violeta/` + `retolc.github.io` — trust the code: `/Aurora/` + `auroraart35-del/Aurora` everywhere (RESEARCH line 632).

### 2. Empty-state register — "sem registro" (applies to: index.astro, publicacoes.astro empty states)
**Source (canonical):** `src/pages/404.astro:6–16`, verbatim:
```html
<section class="cell welcome" style="padding: 60px 30px;">
  <h1 style="font-size: 15px; letter-spacing: .14em; text-transform: uppercase; margin-bottom: 18px;">404 · sem registro</h1>
  <p style="max-width: 46ch; margin: 0 auto;">
    O caminho pedido não consta no arquivo. Isso não é erro de acesso: o arquivo está aberto,
    a consulta é livre — o endereço é que não existe. Volte ao índice.
  </p>
  <p style="margin-top: 22px;">
    <a class="go" href={base}>início →</a>
    <a class="go" href={`${base}publicacoes/`} style="margin-left: 8px;">publicações →</a>
  </p>
</section>
```
**Tokens:** classes `cell`, `welcome`, `go`; h1 = 15px uppercase, letter-spacing `.14em`; body `max-width: 46ch` centered; tone = calm archive metaphors, em-dash cadence, no error-blaming, no exclamation; `→` arrow suffix links; title pattern `<word> · sem registro`. Two more existing registers: the "edições em breve" band+cell (`index.astro:77–83`, `publicacoes.astro:17–23`) and the reader `.vazio` prev/next placeholders (`[slug].astro:60–75`). **All classes already exist in `gazeta.css`** (verified: `.cell`:158, `.welcome`:162–164, `.go`:322, `.band`:230, `.ledger`:240, `.vazio`:283–286) → **zero CSS changes** — design lock (UI-01) honored by reuse only. Any new class name/color/tone = UI-01 violation (RESEARCH Pitfall #12).

### 3. Draft filtering + explicit sort (applies to: index.astro, publicacoes.astro, [slug].astro)
**Source:** RESEARCH Pattern 1 (lines 237–245), Astro-documented one-liner:
```astro
const posts = await getCollection('artigos', ({ data }) => data.draft !== true);
posts.sort((a, b) => b.data.numero.localeCompare(a.data.numero));  // store order is non-deterministic
```
Don't hand-roll draft exclusion (no `_drafts/` naming convention); don't rely on collection order (current site depends on array order — site.js:33).

### 4. Honest-state retirement, D-05 consumption register (applies to: index, publicacoes, [slug], contato, Gazeta)
Every `[amostra]` notice / real-flag consumption site, verified in current source:
- `index.astro:85` (band `[amostra] títulos sintéticos`), `:101` (picks head `[amostra] capas e links a preencher`), `:117` (subscribe note "formulário de amostra até o canal estrear")
- `publicacoes.astro:33` (form note), `:36` (archive band `[amostra]`)
- `publicacoes/[slug].astro:79–84` (`substackReal` notice block — delete)
- `contato.astro:20–22` (`emailReal` notice — delete)
- `layouts/Gazeta.astro:83` (footer clause), `:204–215` (sample-form script copy)
- `src/data/site.js:22,25` (the flags themselves — dropped at migration)
D-05 reversibility note: reinstating the mechanism later means re-adding it everywhere — the register above IS that list.

### 5. Build-time validation as the only gate (applies to: content.config.ts, migration, wave-C verification)
**Source:** RESEARCH architectural map (lines 66–68) + deploy.yml (unchanged). Zod schemas in `src/content.config.ts` fail the build on malformed CMS commits → Actions red → Pages keeps the last good build; rollback = git history (D-11). No test runner exists in the repo (RESEARCH Environment Availability; `nyquist_validation: false` in `.planning/config.json`) → acceptance = `npm run build` green + manual UAT via `astro dev --background` (port 4324, AGENTS.md convention).

### 6. Layout + slot composition, no component layer (applies to: all page rewiring; admin exclusion)
**Source:** `Gazeta.astro:77–79` (`<slot />`), CONTEXT.md:82 ("One layout + slot composition; no `src/components/` — the admin UI is external (Sveltia); site UI untouched"). The phase adds **no** component files; `public/admin/` lives entirely outside the site build's design output.

---

## No Analog Found

Files with no close repo match — planner should use RESEARCH.md patterns instead:

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `src/content.config.ts` | config | build-time transform | First `.ts` source file in the repo; no collections exist yet. Use RESEARCH Pattern 1 (source-verified against installed astro@7.5.0). |
| `public/admin/index.html` | route (new surface) | request-response | `public/` holds only favicons; no static SPA precedent. Use RESEARCH Pattern 2 (official Sveltia×Astro bundle, verbatim). |
| `public/admin/config.yml` | config (CMS) | request-response | No CMS config precedent. Use RESEARCH Code Example 1 (full skeleton, lines 447–534). |
| `scripts/migrate.mjs` | migration | batch | No `scripts/` dir exists. Use RESEARCH Pitfall #7 guidance (inline data or hand-write the 7 files). |

---

## Metadata

**Analog search scope:** `src/` (pages, layouts, data, styles, assets), `public/`, `.github/workflows/`, plus root configs (`astro.config.mjs`, `package.json`, `tsconfig.json`). All analogs verified git-tracked (`git ls-files` at HEAD `30789fc`); no mirror/ignored paths emitted.
**Files scanned (read in full this session):** `src/data/site.js` (182 ln), `src/pages/index.astro` (119 ln), `src/pages/publicacoes.astro` (56 ln), `src/pages/publicacoes/[slug].astro` (85 ln), `src/pages/404.astro` (17 ln), `src/pages/contato.astro` (35 ln), `src/layouts/Gazeta.astro` (240 ln), `astro.config.mjs`, `package.json`, `tsconfig.json`, `.github/workflows/deploy.yml`, `src/styles/gazeta.css` (class verification via grep), `.hermes/HERMES.md` (constraints section; research extraction lines 621–632 confirmed).
**Pattern extraction date:** 2026-12-12
**Upstream inputs:** `04-CONTEXT.md` (D-01…D-13 + discretion), `04-RESEARCH.md` (760 ln — Pattern 1–4, Pitfalls #1–12, Code Examples 1–4).
**Open items flagged for planner:** contato.astro importer miss in RESEARCH:343; manifesto placement (RESEARCH OQ #6); mortos image move confirmation (OQ #4); slug encoding decision (Pitfall #6); D-03 GitHub-App-vs-OAuth-app wording correction (Pitfall #11); `@sveltia/cms` human-verify checkpoint (Package Audit).
