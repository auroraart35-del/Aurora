# Phase 4: Editorial CMS (Sveltia) - Research

**Researched:** 2026-12-12
**Domain:** Git-based static CMS — Sveltia CMS 5.7.4 (CDN admin bundle) + Astro 7.5.0 content collections + sveltia-cms-auth Cloudflare Worker (GitHub App OAuth)
**Confidence:** MEDIUM-HIGH overall. Astro-side findings HIGH (read from the installed `astro@7.5.0` package source this session). Sveltia-side findings MEDIUM-HIGH (official docs + official GitHub README + npm registry, all accessed 2026-12-12; ecosystem is young — `@sveltia/cms` 5.7.4 was published the same day).

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** Hosting stays on GitHub Pages for this phase; migration to Vercel is deferred to a later phase (closes PROJECT.md's pending "hosting for the CMS era" Key Decision for now).
- **D-02:** Auth = GitHub OAuth via the official `sveltia-cms-auth` Cloudflare Worker (free tier); the Sveltia config's `base_url` points at the Worker. The admin itself is a static bundle under `public/admin/`, served at `/Aurora/admin/` (base-path discipline applies).
- **D-03:** One-time setup is owner-executed: the owner creates the GitHub OAuth app (callback URL = Worker URL) and the Cloudflare account/Worker. The phase docs must contain the exact setup steps.
- **D-04:** Full editorial surface is CMS-managed: articles, site config (Substack URL, contact email, protocolo), mortos references, and weekly picks all become content collections / editable files.
- **D-05:** `[amostra]` sample notices and the `substackReal`/`emailReal` flags are retired — the CMS era assumes real editorial operations; sample-vs-real honesty becomes the owner's responsibility at edit time. — **Reversibility:** costly — the notices/flags are consumed across index, reader pages, and the layout; reinstating the honest-sample mechanism means re-adding it everywhere.
- **D-06:** The home destaque (lead article) is controlled by a `destaque` toggle in the article schema — exactly one published article at a time (validated in schema/build), preserving the current `lead` behavior under CMS control.
- **D-07:** No brand enforcement inside the CMS — no field help text, no banned-word CI check. Brand rules (voice, banned words, BRT times) stay in PRODUCT.md; editors are trusted. (Owner declined both guardrail options.)
- **D-08:** Articles are Markdown — one `.md` file per article under `src/content/`; Sveltia rich-text writes the body; frontmatter carries the structured fields (numero, data, meta, titulo, resumo, tempo, destaque, draft). — **Reversibility:** costly — every article file, the collection schema, and the Sveltia config depend on the format; switching later is a content migration.
- **D-09:** Reorder locked: the CMS lands BEFORE real content. Build collections + admin first; the owner publishes real articles through the CMS, so Phase 2's "real texts" half becomes "publish via CMS". Consequences the planner MUST reconcile: (a) final phase order/numbering — CMS before Real channels & content, production gate stays last (verifies the final CMS-era tree); (b) Phase 1's HYG-03 (consolidate editorial arrays into `site.js`) becomes partially redundant — arrays go straight to collections; (c) the content source is the CMS collection, not a build-time Substack feed — Substack remains an outbound subscription channel. — **Reversibility:** costly — reordering changes roadmap dependencies and every phase's plan inputs.
- **D-10:** Day one: the 7 sample posts migrate as DRAFT collection entries (visible in the CMS, never rendered); archive and home get a designed empty state in the existing design language (the 404's "sem registro" register). Nothing fake renders, nothing is lost; the owner promotes/edits/deletes drafts via the CMS.
- **D-11:** Publish flow = direct commit to `main` (Sveltia default): save → commit → GitHub Actions rebuild → live in ~30–60s. No PR gate; the owner reviews/rolls back via git history.
- **D-12:** Publish-now only — no scheduled/future-dated publishing in this phase.
- **D-13:** Articles support images via repo-backed media uploads — Sveltia's media store commits images into the repo (uploads folder in the content directory), referenced from the article. No external storage.

### Claude's Discretion
- Dead post fields (`tag`, `kws`, `dest`) are dropped from the new schema — ARCHITECTURE.md anti-patterns flag them as misleading to editors, and rendering them would be a design change (design locked).
- `/admin` is NOT linked from the public site — anonymity discipline (the collective is deliberately anonymous); editors bookmark `/Aurora/admin/`.
- Draft mechanism: `draft: true` frontmatter; the build filters drafts (collection query / `getStaticPaths`), so drafts exist only in the CMS.
- Collection layout (folder names; the config/mortos/picks file shape) is researcher/planner territory.

### Deferred Ideas (OUT OF SCOPE)
- **Hosting migration GitHub Pages → Vercel** — later phase; would also allow the OAuth proxy as a Vercel function (owner's brief alternative). Resolves PROJECT.md's open "hosting for the CMS era" decision permanently.
- **Scheduled publishing** — future-dated articles (on Pages this needs a cron-rebuild workflow; owner chose publish-now for this phase).
- **CMS brand guardrails** — field help text / banned-word CI check (owner declined for this phase; rules stay in PRODUCT.md).
- **Build-time Substack feed loader** — superseded as a content source by the CMS (D-09); revisit only if the owner wants Substack→site sync.
- **Edições section (EDED-01) and real subscribe form (SUBS-01)** — pre-existing v2 deferrals, unchanged by this phase.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CMS-01 | Git-based CMS admin UI lets non-technical editors publish from an `/admin` panel (constraints: GitHub + totally free + no DB) — promoted from v2 to this phase | Sveltia CMS static admin bundle (`public/admin/index.html` + `config.yml`, CDN script — zero npm installs, zero backend); GitHub backend commits direct to `main` (simple workflow); `sveltia-cms-auth` Cloudflare Worker on the free tier (100k req/day) for GitHub App OAuth; Astro content collections as the git-resident content store. All findings below. |
| UI-01 | The locked design system survives every change — no new visual direction, no banned words, single-ink discipline intact | The admin is a separate static surface (Sveltia's own UI, outside the site build). Public-site changes are limited to data rewiring + D-10's designed empty states, whose design-language tokens are extracted verbatim from `src/pages/404.astro` (see Common Pitfalls #12 and Code Examples). Article-body images (D-13) must be visually checked against the locked prose styles at the phase gate. |
</phase_requirements>

## Summary

Phase 4 is a **zero-new-dependency, zero-backend** integration. Sveltia CMS (the designated Decap CMS successor) ships as a static admin SPA loaded from a CDN script tag; for Astro the official integration is simply `public/admin/index.html` + `public/admin/config.yml` copied verbatim into `dist/` — no build step, no npm package, no server [CITED: https://sveltiacms.app/docs/frameworks/astro, https://sveltiacms.app/docs/start]. The repo's only dependency stays `astro@^7.5.0` [VERIFIED: package.json:15-17 — `"dependencies": { "astro": "^7.5.0" }`]. Content moves from the single-seam `src/data/site.js` into Astro 7 content collections (`src/content.config.ts` + `src/content/artigos/*.md`), validated by Zod schemas at build time; the 7 sample posts migrate as `draft: true` entries and the public site renders designed empty states until the owner publishes real articles through the CMS (D-09/D-10).

Auth is the only external moving part: the official `sveltia-cms-auth` Cloudflare Worker performs the GitHub OAuth dance via a **GitHub App** (not a classic OAuth app — the README's documented flow; D-03's wording needs this correction, see Open Questions #1). The Worker runs free on Cloudflare's Workers Free plan (100,000 requests/day [CITED: https://developers.cloudflare.com/workers/platform/limits]) — orders of magnitude above what a single-editor CMS sign-in flow needs. Every CMS save commits straight to `main` (Sveltia's default "simple workflow" [CITED: https://sveltiacms.app/docs/workflows/simple]), which triggers the existing `deploy.yml` Pages rebuild unchanged (D-11) [VERIFIED: .github/workflows/deploy.yml:3-5,29-35 — `on: push: branches: [main]` … `ASTRO_BASE: /Aurora/` … `upload-pages-artifact@v3` … `deploy-pages@v4`].

Two Astro-7-specific corrections to the planning inputs matter most: (1) the content config file is **`src/content.config.ts`**, NOT `src/content/config.ts` — the legacy path throws `LegacyContentConfigError` in 7.5.0 because `legacy.collectionsBackwardsCompat` defaults to `false` [VERIFIED: node_modules/astro/dist/content/utils.js:479-535; node_modules/astro/dist/core/config/schemas/defaults.js:44 — `legacy: { collectionsBackwardsCompat: false }`; node_modules/@astrojs/runtime/dist/internal/core/errors/errors-data.js:1694-1699]; 04-CONTEXT.md:86 assumes the legacy path. (2) Build-time collections **require a loader** (`glob()`/`file()` from `astro/loaders`); a loader-less collection is silently skipped, no build error [VERIFIED: node_modules/astro/dist/content/content-layer.js:233-241]. Everything else — draft filtering, `render()`, entry IDs from filenames, the `image()` schema helper — is the documented, stable Astro 7 content-layer API [CITED: https://docs.astro.build/en/guides/content-collections/].

**Primary recommendation:** Build the phase as three waves — (A) collections + migration + page rewiring (pure repo work, testable locally with `npm run build`), (B) static admin bundle `public/admin/` + owner-executed Worker/GitHub-App setup (D-03), (C) end-to-end verification (CMS commit → main → Actions → live at `/Aurora/admin/`, empty states, draft exclusion). Use `src/content.config.ts` with `glob()`-loaded `artigos` collection + `file()`-loaded config data; set `output.omit_empty_optional_fields: true` in the Sveltia config; keep article media entry-relative under `src/content/` so Astro's asset pipeline handles the `/Aurora/` base (absolute `/public/...` image paths in Markdown are NOT base-prefixed — verified in installed source).

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| CMS admin UI (edit/create/publish) | Browser / Client | — | Sveltia is a static SPA served from `public/admin/` and loaded from CDN; no server renders it [CITED: sveltiacms.app/docs/start] |
| Editor authentication (GitHub sign-in) | External service (Cloudflare Worker) | GitHub (OAuth provider) | The `sveltia-cms-auth` Worker holds the GitHub App client secret and exchanges codes for tokens; the repo must never contain app secrets [CITED: github.com/sveltia/sveltia-cms-auth README Steps 2-3] |
| Content + media persistence | Git repository (GitHub) | — | "Database" is the repo: `.md` entries + uploaded images committed by Sveltia via the GitHub API [CITED: sveltiacms.app/docs/media/internal] |
| Content validation (schema) | Build tier (Astro, at build time) | — | Zod collection schemas fail the build on malformed CMS commits — validation happens in CI, not at request time [CITED: docs.astro.build/en/guides/content-collections/] |
| Site rendering (pages, empty states) | Build tier (Astro SSG) → CDN / Static (GitHub Pages) | — | Static-only output is a locked constraint (PROJECT.md); pages rewire from `site.js` imports to `getCollection()` [VERIFIED: src/data/site.js:1-9 header "UM PONTO DE TROCA"] |
| Deploy (rebuild on content change) | CI/CD (GitHub Actions) | GitHub Pages | Existing `deploy.yml` triggers on every push to `main`; CMS commits need no workflow change [VERIFIED: .github/workflows/deploy.yml:3-5] |
| Image optimization (article media) | Build tier (Astro asset pipeline) | — | Relative-path images under `src/content/` are processed + base-prefixed by Astro; `public/` images pass through unprocessed [VERIFIED: node_modules/@astrojs/markdown-satteri/dist/satteri-processor.js:26-30 — only non-`/`-prefixed URLs are collected as local images] |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `astro` | 7.5.0 (installed; `^7.5.0` in package.json) [VERIFIED: package.json:16 + `node_modules/astro/package.json` read this session] | Content collections (`src/content.config.ts`, `astro:content` API, `astro/loaders`, `astro/zod`), Markdown rendering, static build | Already the repo's only dependency; Markdown is built in via `@astrojs/markdown-satteri` (a transitive dep of astro 7.5.0 — no separate markdown integration needed) [VERIFIED: node_modules/@astrojs/markdown-satteri present in installed tree] |
| Sveltia CMS (`@sveltia/cms`) | 5.7.4 (CDN script, NOT npm-installed) [CITED: https://www.npmjs.com/package/@sveltia/cms via `npm view` → `version = '5.7.4'`, `time.modified = '2026-12-12'`; CDN URL from official docs] | The admin UI at `/Aurora/admin/` | The owner's locked choice (CMS-01 / D-02 context); designated Decap CMS successor; deploys as two static files with a CDN `<script>` — no build step, matching the "Astro is the only dependency" repo discipline [CITED: https://sveltiacms.app/docs/start#manual-installation, https://sveltiacms.app/docs/frameworks/astro] |
| `sveltia-cms-auth` (Cloudflare Worker) | latest at deploy time (owner-executed, D-03) | GitHub App OAuth proxy so non-technical editors sign in without managing tokens | The official authenticator; free tier suffices; no alternative exists inside the locked constraints (no DB, free infra only) [CITED: https://github.com/sveltia/sveltia-cms-auth] |
| GitHub App + GitHub API | — | Auth provider + git host (commits to `main`) | Sveltia's `github` backend talks to the GitHub API directly; simple workflow = direct commits to the default branch [CITED: https://sveltiacms.app/docs/backends/github, https://sveltiacms.app/docs/workflows/simple] |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `zod` via `astro/zod` | bundled with astro 7.5.0 | Collection frontmatter schemas (`src/content.config.ts`) | Always — Astro 7 re-exports Zod 4 as `astro/zod`; importing `zod` directly is unnecessary [VERIFIED: node_modules/astro/templates/content/module.mjs:17 — `export { z } from 'astro/zod';`] |
| `wrangler` (CLI) | — | Optional: owner can `wrangler deploy` the Worker instead of the Deploy-to-Cloudflare button | Only if the owner prefers CLI; the button path needs no local tooling [CITED: sveltia-cms-auth README Step 1] |
| Node.js | >= 22.23.4 required; local v25.3.0; CI uses Node 22 [VERIFIED: package.json:6-8 `"node": ">=22.23.4"`; `.github/workflows/deploy.yml:24` `node-version: 22`; `node --version` → v25.3.0 this session] | Build toolchain | Already satisfied — no change |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `sveltia-cms-auth` Worker (D-02, locked) | Sveltia CMS Additions (`@sveltia/cms-additions`) | The authenticator's own README now recommends Additions ("In most cases, you don't need this authenticator… We now recommend Sveltia CMS Additions instead") — setup wizard registers the GitHub App automatically, adds user roles/entry locks. But D-02 locks the authenticator, and Additions needs its own Worker + user management; NOT recommended for this phase, recorded so the planner doesn't discover it late and reopen a locked decision [CITED: github.com/sveltia/sveltia-cms-auth README, Tip block] |
| Worker OAuth (D-02, locked) | Access-token sign-in (PAT) | Sveltia supports GitHub PAT sign-in with NO Worker at all — viable fallback if the owner's Cloudflare/GitHub-App setup stalls; worse UX for non-programmers (token creation/management), so it contradicts the phase purpose; keep only as a documented contingency [CITED: github.com/sveltia/sveltia-cms-auth README "When to use it"; sveltiacms.app/docs/backends/github#access-token] |
| Decap CMS | Sveltia CMS | Decap is the predecessor; Sveltia is its maintained successor with the same `config.yml` shape. Locked by owner decision; not re-litigated [CITED: sveltiacms.app/docs/successor-to-netlify-cms] |
| npm-installed Sveltia bundle | CDN `<script>` | The docs explicitly discourage pinning versions and recommend the unversioned CDN URL; npm install would add a dependency and a build step the repo discipline avoids. CDN path is the documented Astro integration [CITED: sveltiacms.app/docs/start#manual-installation, sveltiacms.app/docs/releases#cdn-usage] |

**Installation:**

```bash
# NOTHING to npm-install. The phase adds zero dependencies.
# Admin bundle = 2 static files created by hand:
#   public/admin/index.html   (CDN script tag + noindex meta)
#   public/admin/config.yml   (backend + collections + media + output)
# Worker = owner-deployed on Cloudflare (D-03), via Deploy button or wrangler.
```

**Version verification (run this session, 2026-12-12):**

```bash
npm view @sveltia/cms version        → 5.7.4   (time.modified 2026-12-12T05:14:35Z)
npm view @sveltia/astro version      → 404 Not Found  (no such package exists)
npm view sveltia-cms version         → 404 Not Found  (not the real package name)
npm view sveltia-cms-auth version    → 404 Not Found  (distributed as a Cloudflare Worker repo, not npm)
node -e "require('./node_modules/astro/package.json').version" → 7.5.0
```

The CDN script URL is `https://unpkg.com/@sveltia/cms/dist/sveltia-cms.js` — unversioned on purpose: "Pinning to a specific version is discouraged… Use the unversioned script URL" [CITED: https://sveltiacms.app/docs/releases#cdn-usage]. Two more script-tag rules from the same page: do NOT add `type="module"` (it is not an ES module; the attribute can break the JS API) and do NOT add any CSS `<link>` (all styles are bundled in the JS; a stray stylesheet link is a known AI/template artifact) [CITED: sveltiacms.app/docs/start#manual-installation].

## Package Legitimacy Audit

> This phase installs **no npm packages** (see Installation above). The audit below covers the packages the phase *references* (CDN script + Worker), run through `gsd-tools query package-legitimacy check --ecosystem npm` this session.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `@sveltia/cms` | npm | package exists since ~2023; latest version 5.7.4 published 2026-12-12 (same day — the "too-new" trigger) | 57,956/wk | github.com/sveltia/sveltia-cms | **SUS** (reason: `too-new` only; not deprecated; no postinstall script) | FLAGGED — not npm-installed (CDN script only). Planner should add one `checkpoint:human-verify` confirming the unpkg URL resolves to the official package before the admin is used by editors. Per the package-name rule it cannot earn `[VERIFIED: npm registry]` (verdict is SUS, not OK); tagged `[CITED: sveltiacms.app/docs/start]` throughout. |
| `@sveltia/cms-additions` | npm | 1.3.3, published 2026-12-12 | — | github.com/sveltia | (not checked — alternative only) | NOT USED — D-02 locks `sveltia-cms-auth`. Recorded under Alternatives Considered only. |
| `sveltia-cms-auth` | — (Cloudflare Workers repo, not npm) | repo created 2023-03-25; MIT; 187 stars / 525 forks | — | github.com/sveltia/sveltia-cms-auth | n/a (not an npm package; `npm view` 404s as expected) | Approved as the D-02-locked authenticator; owner-executed deployment (D-03). |

**Packages removed due to [SLOP] verdict:** none.
**Packages flagged as suspicious [SUS]:** `@sveltia/cms` (too-new only; mitigations: official repo match, 58k weekly downloads, referenced by the official docs' own CDN URL, no postinstall). Planner: insert `checkpoint:human-verify` before first editor use.

## Architecture Patterns

### System Architecture Diagram

```text
 EDITOR FLOW (content write)                          READER FLOW (content read)
 ───────────────────────────────                     ───────────────────────────
                                                     
 ┌─────────────────────┐   1. sign in    ┌──────────────────────────┐
 │ /Aurora/admin/      │ ──────────────► │ sveltia-cms-auth Worker  │  (Cloudflare, free tier,
 │ static Sveltia SPA  │ ◄────────────── │ (GitHub App OAuth proxy) │   owner-deployed, D-03)
 │ public/admin/       │   2. token      └────────────┬─────────────┘
 │ index.html+config.yml│                            │ 3. GitHub App token
 └─────────┬───────────┘                            ▼
           │ 4. save: commit .md + uploads   ┌──────────────┐
           └──────────────────────────────►  │ GitHub repo  │  (auroraart35-del/Aurora)
                                             │ src/content/ │   = the "database"
                                             │ public/admin/│
                                             └──────┬───────┘
                                                    │ 5. push to main (D-11: direct commit,
                                                    │    simple workflow, no PR gate)
                                                    ▼
                                             ┌──────────────────────┐
                                             │ GitHub Actions       │  deploy.yml (UNCHANGED)
                                             │ npm ci → astro build │  ASTRO_BASE=/Aurora/
                                             │ (zod schema check +  │
                                             │  draft filter)       │
                                             └──────┬───────────────┘
                                                    │ 6. dist/ → Pages (~30-60s)
                                                    ▼
                                             ┌──────────────────────┐
                                             │ reader at            │
                                             │ /Aurora/ pages       │
                                             └──────────────────────┘
```

Failure modes visible in the diagram: a malformed CMS commit fails at stage 5 (zod schema error → Actions red → live site keeps the last good build; git history is the rollback, D-11). A draft entry never reaches stage 6 output (build filters `draft: true`).

### Recommended Project Structure

```
src/
├── content.config.ts          # NEW — Astro 7 content config (NOT src/content/config.ts!)
│                              #   artigos: glob loader + zod schema (D-08 fields)
│                              #   site-config / mortos / picks: file() loaders + zod schemas
├── content/
│   ├── artigos/               # NEW — one .md per article (D-08), e.g. forma-energetica-do-mundo.md
│   │   └── <slug>/            #   (or flat <slug>.md — see Pattern 3 for the media tradeoff)
│   │       └── index.md       #   entry-relative media folder option keeps D-13 images base-safe
│   ├── site.json              # NEW — CMS-editable site config (nome, substack, email, protocolo;
│   │                          #   substackReal/emailReal retired per D-05)
│   ├── mortos.json            # NEW — CMS-editable references (name, years, line, url, img)
│   └── picks.json             # NEW — CMS-editable weekly picks (tipo, shape, t, a)
├── data/site.js               # DELETED after migration (posts/mortos/picks/manifesto move out)
│                              #   (manifesto: D-04 doesn't list it — see Open Questions #6)
├── pages/                     # rewire imports: site.js → getCollection()/file data
│   ├── index.astro            #   destaque guard + empty state (D-06, D-10)
│   ├── publicacoes.astro      #   ledger from collection + empty state (D-10)
│   ├── publicacoes/[slug].astro  # getStaticPaths over published entries; render(entry)
│   └── 404.astro              # untouched — the empty-state design source
├── layouts/Gazeta.astro       # rewire site.* reads; remove sample-notice script block (D-05)
├── styles/gazeta.css          # untouched (design locked)
└── assets/img/                # mortos images MOVE to public/mortos/ (CMS-editable paths);
                               #   press.jpg etc. stay (design elements)
public/
├── admin/
│   ├── index.html             # NEW — Sveltia CDN bundle + <meta name="robots" content="noindex">
│   └── config.yml             # NEW — backend/collections/media/output (Code Examples below)
├── mortos/                    # NEW — reference images (base-prefixed at render: `${base}mortos/…`)
└── favicon.*                  # untouched
scripts/                       # optional — one-off migration helper (see Pitfall #7)
```

### Pattern 1: Content collection with draft filtering (Astro 7.5.0)

**What:** Define collections in `src/content.config.ts` with a `glob()` loader + Zod schema; pages query with `getCollection()` and a filter callback that excludes drafts; render bodies with `render(entry)`.
**When to use:** Always for `artigos`; also for the JSON config data via `file()` loaders.
**Example:**

```typescript
// Source: https://docs.astro.build/en/guides/content-collections/ + installed astro@7.5.0 source
// (node_modules/astro/templates/content/module.mjs, dist/content/runtime.js:71-107)
import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const artigos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/artigos' }),
  schema: z.object({
    numero: z.string(),            // '007' — keep STRING to preserve zero-padding + "nº 007" render
    data: z.string(),             // '04 dez 2026' — display string; index.astro parses it (see #3 below)
    meta: z.string(),
    titulo: z.string(),
    resumo: z.string(),
    tempo: z.string(),            // '6 min'
    destaque: z.boolean().default(false),
    draft: z.boolean().default(true),
  }),
});

export const collections = { artigos /* + file()-loaded site/mortos/picks */ };
```

```astro
---
// Source: https://docs.astro.build/en/guides/content-collections/#filtering-collection-queries
import { getCollection, render } from 'astro:content';
const posts = await getCollection('artigos', ({ data }) => data.draft !== true);
// Sort EXPLICITLY — store order is non-deterministic:
posts.sort((a, b) => b.data.numero.localeCompare(a.data.numero));
---
```

### Pattern 2: Static admin bundle (official Astro integration)

**What:** Two hand-written static files under `public/`; Astro copies them verbatim into `dist/`; no build processing, no workflow change.
**When to use:** Always — this is the documented Sveltia×Astro setup.
**Example:** `public/admin/index.html` verbatim from the official Getting Started guide [CITED: https://sveltiacms.app/docs/start#manual-installation]:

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

The `noindex` meta also serves the anonymity discipline (D: `/admin` unlinked) [CITED: sveltiacms.app/docs/start]. Dev-server caveat: "The Astro development server doesn't serve `index.html` for a folder path in `public`, so open `/admin/index.html` instead of `/admin/` during development. On the built site, most hosting services serve the admin page at `/admin/` as usual" [CITED: https://sveltiacms.app/docs/frameworks/astro] — i.e. dev URL is `http://localhost:4324/Aurora/admin/index.html` (base applies in dev too), prod URL `/Aurora/admin/`.

### Pattern 3: Entry-relative media for base-safe article images (D-13)

**What:** Store each article as its own folder (`path: '{{slug}}/index'`) with `media_folder: ''` + `public_folder: ''`, so uploaded images land beside the entry under `src/content/` and are referenced relatively — Astro's asset pipeline then processes AND base-prefixes them.
**When to use:** For all article body/hero images (D-13). This is the exact combination the official Sveltia×Astro guide documents, paired with the `image()` schema helper [CITED: https://sveltiacms.app/docs/frameworks/astro#configuration, https://sveltiacms.app/docs/media/internal#using-entry-relative-folders].
**Why not `public/`:** verified in installed source — Markdown image URLs starting with `/` are neither collected as local nor remote images and pass through unprocessed, so `![](/uploads/x.jpg)` would NOT be prefixed with `/Aurora/` and would 404 on Pages [VERIFIED: node_modules/@astrojs/markdown-satteri/dist/satteri-processor.js:26-30 — `} else if (!url.startsWith("/")) { astro?.localImagePaths.add(url); }`; and node_modules/astro/dist/vite-plugin-markdown/images.js processes only `localImagePaths`/`remoteImagePaths`]. For `public/` images the docs themselves say they are "served as is without optimization, so use `z.string()` instead of `image()`" [CITED: sveltiacms.app/docs/frameworks/astro] — acceptable only for template-rendered `<img>` where the page prepends `base` explicitly (the repo's favicon pattern), NOT for Markdown bodies.

```yaml
# Source: sveltiacms.app/docs/frameworks/astro (official Astro guide, config section)
# Sveltia side of Pattern 3:
collections:
  - name: artigos
    folder: src/content/artigos
    path: '{{slug}}/index'
    media_folder: ''
    public_folder: ''
    create: true
    fields:
      - { name: numero, label: Número }
      - { name: body, label: Corpo, widget: markdown }
      # … remaining D-08 fields (Code Examples has the full skeleton)
```

Alternative (if the planner prefers flat `<slug>.md` files per D-08's literal wording): keep a shared uploads subfolder inside the collection (`media_folder: '/src/content/artigos/uploads'`) and ensure Sveltia writes *relative* references — relative paths are the ones Astro processes [VERIFIED: satteri-processor.js:26-30]. The folder-per-entry pattern is the one the official guide exercises end-to-end; prefer it.

### Pattern 4: One-shot migration from `site.js`

**What:** A single migration task converts the 7 sample posts + config data into collection files, then deletes the `site.js` seam.
**When to use:** Wave A of the phase.
**Mapping (verbatim field survey of `src/data/site.js` this session):**

| site.js field (posts) | Destination | Notes |
|---|---|---|
| `id: 'forma-energetica-do-mundo'` | filename `forma-energetica-do-mundo.md` | glob loader's default ID generator uses the frontmatter `slug` if present, else the path-derived slug — so filename = id keeps current URLs stable [VERIFIED: node_modules/astro/dist/content/loaders/glob.js:19-38 — `function generateIdDefault({ entry, base, data }, isLegacy) { if (data.slug) { return String(data.slug); } …`] |
| `numero: '007'` | `numero: "007"` (string) | preserve zero-padding; `z.string()` |
| `tag`, `kws`, `dest` | **DROPPED** | Claude's Discretion (CONTEXT.md) |
| `data: '04 dez 2026'` | `data: "04 dez 2026"` (string) | index.astro's `MESES_PT` regex `/^(\d{2}) ([a-z]{3})/i` parses it for the semana header [VERIFIED: src/pages/index.astro:11-17]; keep the format or rewire the parser in the same task |
| `meta`, `titulo`, `resumo`, `tempo` | same-named frontmatter strings | 1:1 |
| `lead: true` | `destaque: true` | D-06; only post 007 has it [VERIFIED: src/data/site.js:46] |
| `corpo: [p1, p2, p3]` | Markdown body, paragraphs separated by blank lines | `render(entry).Content` emits the same `<p>` sequence inside `.leitor-prosa` [VERIFIED: src/pages/publicacoes/[slug].astro:38-40] |
| (new) | `draft: true` on all 7 | D-10: migrated as drafts, never rendered |

Config data: `site` object → `src/content/site.json` (drop `substackReal`/`emailReal` per D-05); `mortos` → `src/content/mortos.json` (the 6 `img` fields currently hold bundler-resolved `.src` values — `img: imgPessoa.src` etc. [VERIFIED: src/data/site.js:153-160]; move the 6 image files to `public/mortos/` and store bare filenames, rendering with `${base}mortos/${img}`); `picks` → `src/content/picks.json` (1:1, `shape` is a CSS class token `r-sq`/`r-po` — keep as string with a fixed options list in Sveltia).

### Anti-Patterns to Avoid

- **`src/content/config.ts` (legacy path):** throws `LegacyContentConfigError` at build in Astro 7.5.0 unless `legacy.collectionsBackwardsCompat: true` (default false). Use `src/content.config.ts`. [VERIFIED: node_modules/astro/dist/content/utils.js:479-535 + errors-data.js:1694-1699 — message: `"Found legacy content config file in \"${filename}\". Please move this file to \"src/content.config.${…}\" and ensure each collection has a loader defined."`]
- **Loader-less collections:** silently skipped, zero entries, no error — a classic "why is my blog empty" trap. [VERIFIED: node_modules/astro/dist/content/content-layer.js:233-241 — `// Skip non-content_layer collections unless backwards compat is enabled / if (collection.type !== CONTENT_LAYER_TYPE && !backwardsCompatEnabled) { return; }`]
- **`getEntryBySlug` / `getDataEntryById`:** deprecated throwers in 7.x — use `getCollection`/`getEntry`. [VERIFIED: node_modules/astro/templates/content/module.mjs:58-61 — `export const getEntryBySlug = createDeprecatedFunction('getEntryBySlug');`]
- **Relying on collection order:** "The sort order of generated collections is non-deterministic and platform-dependent… you must sort the collection entries yourself" [CITED: https://docs.astro.build/en/guides/content-collections/]; the current site depends on array order ("Ordem: mais recente primeiro" [VERIFIED: src/data/site.js:33]).
- **npm-installing Sveltia or adding a markdown integration package:** neither is needed; `@sveltia/astro` does not exist (npm 404) and Markdown is built into Astro 7.5.0.
- **Admin linked from the public site:** anonymity discipline (CONTEXT.md discretion); rely on the `noindex` meta + bookmark-only access.
- **Hardcoded URLs / base-less paths:** every internal link and asset must go through `import.meta.env.BASE_URL` (existing discipline; the base is `process.env.ASTRO_BASE ?? '/Aurora/'` [VERIFIED: astro.config.mjs:5-7]).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Admin UI | A custom `/admin` page or form UI | Sveltia CDN bundle (`public/admin/index.html`) | The official, owner-locked path; a custom UI would violate "Astro only dep + no backend" and reinvent auth/preview/media handling |
| OAuth proxy | A custom Cloudflare Function / Vercel function / server-side token exchange | `sveltia-cms-auth` Worker (D-02) | Official, MIT, battle-shaped README with exact env vars; a hand-rolled proxy handles secrets + redirect validation (classic footguns) |
| Markdown rendering | A custom prose renderer or `marked`/`remark` pipeline | Astro 7 built-in (Sätteri) via `render(entry)` | Built into the installed astro tree (`@astrojs/markdown-satteri` is a dependency); `render()` also gives `headings` + `remarkPluginFrontmatter` for free [VERIFIED: node_modules/astro/templates/content/module.mjs:43 — `export const render = /* @__PURE__ */ createRenderEntry({ logger });`] |
| Draft exclusion | A custom filter layer or file naming convention (e.g. `_drafts/`) | `draft` frontmatter + `getCollection` filter callback | Documented Astro pattern, one line: `({ data }) => data.draft !== true` [CITED: docs.astro.build/en/guides/content-collections/#filtering-collection-queries] |
| Image optimization / base-prefixing | A custom image pipeline or URL rewriting | Astro asset pipeline via relative paths under `src/content/` (+ `image()` schema helper for frontmatter) | Handled at build; absolute `/public` paths silently escape it (Pitfall #5) |
| Content schema validation | Runtime checks or trust-the-editor | Zod schemas in `src/content.config.ts` | Build fails on malformed commits → CI is the gate; editors stay trusted (D-07) without leaving the build unchecked |
| Deploy hooks | CMS→deploy webhooks, preview deployments | Existing `deploy.yml` on push-to-main | D-11: commit → rebuild → live in 30–60s; the workflow already does exactly this [VERIFIED: .github/workflows/deploy.yml] |
| YAML/JSON parsing of CMS output | Custom parsers | Astro `file()`/`glob()` loaders + Sveltia's own writers | Loaders handle format quirks; `output.omit_empty_optional_fields: true` prevents the empty-optional-field zod failures (Pitfall #4) |

**Key insight:** every hard problem in this phase (auth, admin, media, validation, deploy) has an official, free, static-first solution that keeps the repo's two iron rules intact: Astro-only dependency and zero backend. The only custom code is the collection wiring, the page rewiring, and the empty states — all design-locked territory.

## Runtime State Inventory

> This phase migrates content from a code seam (`site.js`) to collections — included per protocol.

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | No database anywhere. Content = `src/data/site.js` exports (`site`, 7 `posts`, 6 `mortos`, 4 `picks`, 5-paragraph `manifesto`) [VERIFIED: src/data/site.js:18-182]. Git history is the only store. | Data migration: posts → `src/content/artigos/*.md` (as drafts, D-10); site/mortos/picks → JSON files + file() collections (D-04); then delete the `site.js` seam and rewire all importers (`index.astro:3`, `publicacoes.astro:4`, `publicacoes/[slug].astro:3`, `layouts/Gazeta.astro:3` — all `import … from '../data/site.js'` this session). |
| Live service config | None in git today [VERIFIED: .planning/codebase/INTEGRATIONS.md map — "no auth/DB/analytics"; confirmed no `.env*` files exist this session]. NEW external state introduced by this phase lives OUTSIDE the repo: Cloudflare Worker (env vars `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `ALLOWED_DOMAINS` in the Cloudflare dashboard) + the GitHub App registration on github.com. | None to export — but the phase docs (D-03) must contain the exact owner-executed setup steps so this external config is reproducible. `ALLOWED_DOMAINS` must include `auroraart35-del.github.io` (+ `localhost`, `cms.netlify.com` for local sign-in testing; no ports) [CITED: sveltia-cms-auth README Step 3 + FAQ]. |
| OS-registered state | None — static site, no daemons, no schedulers, no registered services (verified: no `scripts/` dir, no cron entries in repo, deploy is CI-only). | None. |
| Secrets/env vars | No `.env` files exist (`.gitignore` covers `.env*`; directory listing confirms absence). Only build-time env var is `ASTRO_BASE` (CI-only, non-secret) [VERIFIED: .github/workflows/deploy.yml:31-32]. GitHub App client secret must NEVER enter the repo — it lives only in Worker env vars. | None for the repo. Phase docs should state the secret-handling rule explicitly (D-03 setup steps). |
| Build artifacts | `dist/` and `.astro/` are gitignored [VERIFIED: .gitignore:2,5 — `dist/`, `.astro/`]; no stale artifacts carry old names into the new structure. | Rebuild after migration (`npm run build` green = acceptance); CI rebuilds on push. |

## Common Pitfalls

### Pitfall 1: Legacy content config path (planning-input correction)
**What goes wrong:** Creating `src/content/config.ts` (as 04-CONTEXT.md:86 assumes) makes `astro build` throw `LegacyContentConfigError`.
**Why it happens:** Astro 7 removed legacy content collections by default; `legacy.collectionsBackwardsCompat` is `false` [VERIFIED: node_modules/astro/dist/core/config/schemas/defaults.js:44 — `legacy: { collectionsBackwardsCompat: false }`].
**How to avoid:** Use `src/content.config.ts` (`.ts/.mts/.js/.mjs` all supported [VERIFIED: utils.js:519-526 — search list `"content.config.mjs", "content.config.js", "content.config.mts", "content.config.ts"`]).
**Warning signs:** Build fails immediately with "Found legacy content config file"; or, worse, the file is ignored and every collection silently vanishes.

### Pitfall 2: Loader-less collections are silently skipped
**What goes wrong:** A collection defined without `loader` produces zero entries and NO build error (when backwards-compat is off) — pages render empty states forever.
**Why it happens:** [VERIFIED: node_modules/astro/dist/content/content-layer.js:236-241 — skip when `collection.type !== CONTENT_LAYER_TYPE` and no `"loader" in collection`].
**How to avoid:** Every collection gets `loader: glob({...})` or `loader: file({...})`.
**Warning signs:** `getCollection` returns `[]`; the runtime even warns `"The collection … does not exist or is empty. Please check your content config file for errors."` [VERIFIED: node_modules/astro/dist/content/runtime.js:104-106].

### Pitfall 3: `data` field format is load-bearing
**What goes wrong:** Changing `data` from the display string `'04 dez 2026'` to an ISO date (or vice versa) breaks the home semana header, which parses it with `/^(\d{2}) ([a-z]{3})/i` + a pt-BR month map [VERIFIED: src/pages/index.astro:11-17 — `const m = String(data).match(/^(\d{2}) ([a-z]{3})/i); … return mes ? \`${m[1]}.${mes}.\` : data;`].
**Why it happens:** Design lock means rendering must stay byte-identical; the parser and the stored format are coupled.
**How to avoid:** Keep `data` as the pt-BR display string in the schema (Sveltia `widget: string`, or `datetime` + a format decision made deliberately in one task that also updates the parser). Document the exact expected format in the schema-adjacent comment.
**Warning signs:** Semana header falls back to the raw value; date math in the picks header drifts.

### Pitfall 4: Sveltia writes empty optional fields → zod build errors
**What goes wrong:** Editors leave optional fields empty; Sveltia serializes `""`/`[]`/`null`; Astro's `.optional()` only accepts a MISSING property → "data does not match collection schema" build failure on a CMS commit.
**Why it happens:** Sveltia's default data output does not omit empty optionals [CITED: https://sveltiacms.app/docs/troubleshooting#fixing-build-errors-caused-by-content-data (issue #241); https://sveltiacms.app/docs/data-output].
**How to avoid:** Set `output: { omit_empty_optional_fields: true }` in `config.yml` — the official Astro guide prescribes exactly this [CITED: sveltiacms.app/docs/frameworks/astro#omitting-empty-optional-fields]. Also consider `encode_file_path: true` if uploads may contain special characters [CITED: troubleshooting (issue #404)].
**Warning signs:** First editor save fails CI with a schema mismatch on an optional field.

### Pitfall 5: Absolute `/public/...` image paths in Markdown break under `/Aurora/`
**What goes wrong:** `![](/uploads/x.jpg)` in an article body renders a root-absolute URL that is NOT base-prefixed and NOT processed → 404 on the Pages project site.
**Why it happens:** Verified in installed source — only relative (non-`/`) URLs are collected for processing [VERIFIED: node_modules/@astrojs/markdown-satteri/dist/satteri-processor.js:26-30].
**How to avoid:** Entry-relative media under `src/content/` (Pattern 3) so references are relative; for `public/` images used in templates, always prepend `base` (existing favicon pattern [VERIFIED: src/layouts/Gazeta.astro:32 — `href={\`${base}favicon.svg\`}`]).
**Warning signs:** Images work in dev at root but 404 in the built site under `/Aurora/`; or images render unoptimized/huge.

### Pitfall 6: Non-ASCII slugs for pt-BR titles
**What goes wrong:** New articles created in the CMS get slugs from their titles; default slug encoding is `unicode` with `clean_accents: false` [CITED: https://sveltiacms.app/docs/collections/entries/slugs — defaults `encoding: unicode, clean_accents: false, lowercase: true`], so "A forma energética…" yields accented filenames/URLs — inconsistent with the 7 existing ASCII ids and riskier for URLs/shell tooling.
**Why it happens:** Sveltia's defaults preserve Unicode; existing repo ids are ASCII kebab.
**How to avoid:** Decide deliberately: set `slug: { encoding: ascii, clean_accents: true }` globally (transliteration lib loads from UNPKG when `clean_accents` is on — CDN version caveat [CITED: slugs doc]), OR keep unicode slugs and accept percent-encoded URLs, OR make `slug` an explicit editor-visible field. Migration keeps existing filenames untouched either way (glob id = filename slug [VERIFIED: loaders/glob.js:19-38]).
**Warning signs:** Mixed-encoding URLs in the archive; editors confused by accented filenames.

### Pitfall 7: The migration script cannot `import` site.js in plain Node
**What goes wrong:** A one-off `scripts/migrate.mjs` doing `import { posts } from '../src/data/site.js'` crashes — site.js imports `.jpg`/`.webp` files [VERIFIED: src/data/site.js:11-16 — `import imgCamoes from '../assets/img/camoes.jpg';` …], which bare Node ESM cannot load.
**Why it happens:** The image imports exist for the mortos rotator; Node has no asset loader.
**How to avoid:** Either (a) inline the 7 posts' data in the migration script (they're static sample content — simplest, no dependency), (b) parse `site.js` as text, or (c) run the migration through a tool that resolves assets (overkill). Recommend (a); hand-write the 7 `.md` files if even simpler — 7 files is manual-scale.
**Warning signs:** `ERR_UNKNOWN_FILE_EXTENSION .jpg` on first run.

### Pitfall 8: Home crashes when zero articles are published
**What goes wrong:** Current home does `const destaque = feed.find(f => f.lead);` then reads `destaque.numero` unconditionally [VERIFIED: src/pages/index.astro:9,21 — `<span id="hoje" data-numero={destaque.numero}>…`]. After migration all 7 posts are drafts (D-10) → `destaque` is `undefined` → build error.
**Why it happens:** The empty state (D-10) doesn't exist yet; the destaque card assumes one lead always exists.
**How to avoid:** The rewiring task must add the guarded empty-state branch BEFORE or WITH the collection switch (archive ledger too — `publicacoes.astro:38-45` maps `publicacoes` unconditionally; with zero published it renders an empty `<nav class="ledger">`).
**Warning signs:** `npm run build` fails on the first draft-only tree; or the home renders "nº undefined".

### Pitfall 9: `destaque` uniqueness is cross-entry — zod can't enforce it alone
**What goes wrong:** D-06 wants "exactly one published article" with `destaque`; per-entry zod validates each file in isolation, so 0 or 2+ `destaque: true` among published entries passes schema validation.
**Why it happens:** Collection schemas are per-entry; uniqueness is a global invariant.
**How to avoid:** Add a build-time check (planner's pick, options: a guard in `index.astro` frontmatter that throws when `published.filter(d => d.destaque).length` is not 0-or-1… note day-one state is 0 published → empty state, so the invariant is "at most one, and exactly one whenever published.length > 0"). Keep it simple: one assertion in the home page frontmatter (the only consumer) — no separate CI script needed.
**Warning signs:** Two destaques silently both flagged; home picks the first by sort order with no warning.

### Pitfall 10: OAuth site-domain mismatch (ALLOWED_DOMAINS)
**What goes wrong:** Sign-in fails with an authenticator error because the Worker rejects the site domain.
**Why it happens:** Sveltia sends the site's hostname as `site_id`; on localhost it sends `cms.netlify.com` unless `site_domain` is set [CITED: https://sveltiacms.app/docs/backends#site-domain — "By default, the domain is the current hostname, or `cms.netlify.com` if the CMS is running on `localhost`"]. The Worker checks `ALLOWED_DOMAINS` against it AND against the hostname of the page receiving the token.
**How to avoid:** `ALLOWED_DOMAINS` = `auroraart35-del.github.io` (prod) + `localhost, cms.netlify.com` (dev testing; hostnames only, no ports) [CITED: sveltia-cms-auth README Step 3 + FAQ "How do I sign in from a local development server…"].
**Warning signs:** "Authentication Aborted" or domain-mismatch errors at first sign-in; also check COOP headers if a custom domain is added later (GitHub Pages doesn't send COOP — non-issue today) [CITED: sveltiacms.app/docs/troubleshooting#working-around-an-authentication-error (issues #131, #815)].

### Pitfall 11: GitHub App vs OAuth app (D-03 wording)
**What goes wrong:** The owner registers a classic OAuth app per D-03's wording, but the authenticator's documented flow registers a **GitHub App** (redirect URI `<YOUR_WORKER_URL>/callback`; Contents: Read and write; Metadata: Read-only; Pull requests: Read and write; Workflows: No access; installed on `auroraart35-del` with only-select-repositories → `Aurora`).
**Why it happens:** D-03 predates/paraphrases the setup; the README's Step 2 is explicit. An OAuth app still works with the Worker but is "no longer documented here" (with `GITHUB_ALLOW_WORKFLOW_SCOPE=true` as the only extra knob) [CITED: sveltia-cms-auth README Step 2 + FAQ].
**How to avoid:** Phase docs must contain the README's GitHub-App steps verbatim-adapted (D-03 requires exact setup steps); flag the wording correction to the owner in the plan.
**Warning signs:** Owner can't find "Contents: Read and write" because they're on the OAuth-app registration page.

### Pitfall 12: Empty states must reuse the 404 register exactly (D-10)
**What goes wrong:** Inventing new empty-state copy/markup = visual design change = UI-01 violation.
**Why it happens:** "Designed empty state in the existing design language (the 404's 'sem registro' register)" is a constraint, not a suggestion.
**How to avoid:** Reuse verbatim the extracted tokens (below). Three existing registers in the repo: (1) `404.astro` — the canonical one; (2) the "edições em breve" band+cell pattern already on home/archive [VERIFIED: src/pages/index.astro:77-83 and src/pages/publicacoes.astro:17-23]; (3) reader prev/next `.vazio` placeholders [VERIFIED: src/pages/publicacoes/[slug].astro:60-76].
**Warning signs:** Any new class names, colors, or tone outside these patterns.

**404 register — verbatim tokens [VERIFIED: src/pages/404.astro:6-15]:**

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

Tokens: classes `cell`, `welcome`, `go`; h1 = 15px uppercase letter-spacing `.14em`; body copy `max-width: 46ch`, centered; tone = calm archive metaphors ("não consta no arquivo", "o arquivo está aberto, a consulta é livre"), em-dash cadence, no error-blaming, no exclamation; links use the `→` arrow suffix. Title pattern for new states: `<number-or-word> · sem registro` style compound labels.

## Code Examples

Verified patterns from official sources (all accessed 2026-12-12):

### 1. `public/admin/config.yml` — full skeleton for this phase

```yaml
# Source: structure per https://sveltiacms.app/docs/start#manual-installation +
# https://sveltiacms.app/docs/frameworks/astro (official Astro guide).
# Schema for editor autocomplete/validation:
# yaml-language-server: $schema=https://unpkg.com/@sveltia/cms/schema/sveltia-cms.json
backend:
  name: github
  repo: auroraart35-del/Aurora        # [VERIFIED: git remote -v → https://github.com/auroraart35-del/Aurora.git]
  branch: main                        # default is the repo's default branch; explicit = clearer [CITED: sveltiacms.app/docs/backends]
  base_url: https://sveltia-cms-auth.<SUBDOMAIN>.workers.dev   # D-02/D-03; owner fills real URL [CITED: sveltia-cms-auth README Step 4]

output:
  omit_empty_optional_fields: true    # Pitfall #4 [CITED: sveltiacms.app/docs/frameworks/astro]

media_folder: /src/content/artigos    # internal git storage (D-13); see Pattern 3 for the
public_folder: ''                     # entry-relative variant the Astro guide uses

collections:
  - name: artigos
    label: Artigos
    folder: src/content/artigos
    path: '{{slug}}/index'            # entry-relative media (Pattern 3) [CITED: sveltiacms.app/docs/media/internal#using-entry-relative-folders]
    media_folder: ''
    public_folder: ''
    create: true
    slug: '{{slug}}'
    fields:
      - { name: numero,  label: Número,            widget: string }   # '007'
      - { name: data,    label: Data,              widget: string }   # '04 dez 2026' — Pitfall #3
      - { name: meta,    label: Meta (turno),      widget: string }   # 'turno 03:00 · 04.12.'
      - { name: titulo,  label: Título,            widget: string }
      - { name: resumo,  label: Resumo,            widget: text }
      - { name: tempo,   label: Tempo de leitura,  widget: string }   # '6 min'
      - { name: destaque, label: Destaque da semana, widget: boolean, default: false }  # D-06
      - { name: draft,   label: Rascunho,          widget: boolean, default: true }     # D-10
      - { name: body,    label: Corpo,             widget: markdown } # D-08; markdown widget = richtext without HTML [CITED: sveltiacms.app/docs/fields]

  - name: configuracao-do-site
    label: Configuração do site
    files:                            # file collection = single-file editing (D-04) [CITED: sveltiacms.app/docs/collections/files]
      - name: site
        label: Site (nome, substack, email, protocolo)
        file: src/content/site.json
        format: json
        fields:
          - { name: nome, label: Nome, widget: string }
          - { name: substack, label: URL do Substack, widget: string }
          - { name: email, label: E-mail de contato, widget: string }
          - { name: protocolo, label: Protocolo, widget: string }
          # substackReal/emailReal RETIRED (D-05) — do not include

  - name: mortos
    label: Os nossos mortos
    files:
      - name: mortos
        label: Referências
        file: src/content/mortos.json
        format: json
        fields:
          - name: items
            label: Referências
            widget: list
            fields:
              - { name: name, label: Nome, widget: string }
              - { name: years, label: Anos, widget: string }
              - { name: line, label: Linha, widget: text }
              - { name: url, label: URL da ficha, widget: string }
              - { name: img, label: Imagem (arquivo em public/mortos/), widget: string }

  - name: picks
    label: Indicações da semana
    files:
      - name: picks
        label: Indicações
        file: src/content/picks.json
        format: json
        fields:
          - name: items
            label: Indicações
            widget: list
            fields:
              - { name: tipo, label: Tipo, widget: select, options: [álbum, filme, série, livro] }
              - { name: shape, label: Forma, widget: select, options: [r-sq, r-po] }  # CSS class tokens
              - { name: t, label: Título, widget: string }
              - { name: a, label: Autor/Artista/Direção/Criação, widget: string }
```

Notes: `publish_mode` is OMITTED → simple workflow (direct commits to `main`) = D-11 [CITED: sveltiacms.app/docs/workflows/simple — "It's used when the top-level `publish_mode` option is omitted, set to `simple` or set to an empty string"]. Field names must avoid spaces/colons/dots/asterisks [CITED: sveltiacms.app/docs/troubleshooting#using-proper-naming-conventions (discussion #542)]. The exact JSON-list shape for mortos/picks is planner discretion (CONTEXT.md); an alternative is one entry-collection per item.

### 2. Reader page rewiring (getStaticPaths over published entries + render)

```astro
---
// Source: https://docs.astro.build/en/guides/content-collections/ (getStaticPaths + render pattern)
import { getCollection, render } from 'astro:content';

export async function getStaticPaths() {
  const posts = await getCollection('artigos', ({ data }) => data.draft !== true); // drafts → no page → 404 (D-10)
  posts.sort((a, b) => b.data.numero.localeCompare(a.data.numero));               // Pitfall: sort explicitly
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}

const { post } = Astro.props;
const { Content } = await render(post);   // → replaces p.corpo.map(par => <p>{par}</p>) [VERIFIED: src/pages/publicacoes/[slug].astro:38-40]
const base = import.meta.env.BASE_URL;
---
<article class="leitor">
  <header>
    <h1>{post.data.titulo}</h1>
    <p class="leitor-resumo">{post.data.resumo}</p>
  </header>
  <div class="leitor-prosa">
    <Content />
  </div>
</article>
```

The prev/next nav + "publicação i de N" lines rewire from the sorted published array (current logic at [VERIFIED: src/pages/publicacoes/[slug].astro:11-13,30]). The `substackReal` amostra notice block ([VERIFIED: src/pages/publicacoes/[slug].astro:79-84]) is deleted per D-05.

### 3. Home destaque + empty state (D-06, D-10, Pitfalls #8/#9)

```astro
---
// Source: repo pattern + Astro docs filter example
import { getCollection } from 'astro:content';
const published = await getCollection('artigos', ({ data }) => data.draft !== true);
published.sort((a, b) => b.data.numero.localeCompare(a.data.numero));
const destaques = published.filter((p) => p.data.destaque);
if (destaques.length > 1) throw new Error('destaque: exatamente um artigo publicado por vez (D-06)');
const destaque = destaques[0]; // undefined → empty state (D-10)
---
{destaque ? (
  <div class="ledger feed" aria-label="destaque da semana"> …existing lead card markup… </div>
) : (
  <section class="cell welcome" style="padding: 60px 30px;">
    <h1 style="font-size: 15px; letter-spacing: .14em; text-transform: uppercase; margin-bottom: 18px;">sem registro</h1>
    <p style="max-width: 46ch; margin: 0 auto;">
      O arquivo está aberto. Ainda não há registros publicados — a consulta é livre,
      o turno seguinte chega antes do sol.
    </p>
  </section>
)}
```

(Empty-state copy above is a DRAFT in the 404 register — the executor finalizes wording in-voice; structure/tokens are the binding part.) The dateline `data-numero={destaque.numero}` and picks header `semana nº {destaque.numero}` [VERIFIED: src/pages/index.astro:21,101] need the same guard.

### 4. Owner-executed Worker setup (D-03 — exact steps for the phase docs)

Adapted from the official README [CITED: https://github.com/sveltia/sveltia-cms-auth, Steps 1-4, accessed 2026-12-12]:

1. **Deploy the Worker:** Cloudflare account → "Deploy to Cloudflare Workers" button on the repo (or clone + `wrangler deploy`). Copy the Worker URL `https://sveltia-cms-auth.<SUBDOMAIN>.workers.dev`.
2. **Register the GitHub App** (NOT an OAuth app — Pitfall #11): open the pre-filled registration link from the README; set App name (unique, ≤34 chars, replace `YOUR_SITE`); **Redirect URI = `<YOUR_WORKER_URL>/callback`**; keep "Expire user authorization tokens" checked; permissions: Contents **Read and write**, Metadata **Read-only**, Pull requests **Read and write**, Workflows **No access**; install on the `auroraart35-del` account → **Only select repositories** → `Aurora`. Copy the Client ID; generate + copy the client secret.
3. **Configure the Worker env vars** (Cloudflare dashboard → Settings → Runtime variables and secrets): `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (mark as Secret), `ALLOWED_DOMAINS` = `auroraart35-del.github.io, localhost, cms.netlify.com` (Pitfall #10; no ports). Save + deploy.
4. **Wire the CMS:** `backend.base_url: <YOUR_WORKER_URL>` in `public/admin/config.yml` (already in the skeleton above). Commit.

Token behavior to tell the owner: user access tokens expire after **8 hours** and refresh automatically via the Worker; refresh tokens last **6 months** — re-sign-in only after that long [CITED: README Step 2 Note]. `auth_scope` has no effect with a GitHub App; Open Authoring is unsupported [CITED: README Step 2 Note].

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Netlify CMS → Decap CMS | **Sveltia CMS** (designated successor; same `config.yml` shape, maintained fork lineage) | Sveltia GA at 5.x (version 5.0 skipped the 1.x–4.x numbering) [CITED: sveltiacms.app/docs/faq, /docs/successor-to-netlify-cms] | Owner's choice aligns with the ecosystem's center of gravity; Decap-era docs still mostly apply |
| Astro `src/content/config.ts` + no loaders (content collections v1–v4 style) | **`src/content.config.ts` + mandatory `loader`** (content layer, Astro 5+; legacy removed-by-default in 6/7) | Astro 6 removed legacy collections by default; `legacy.collectionsBackwardsCompat` opt-in, default `false` [VERIFIED: defaults.js:44 + utils.js:479-535 this session] | Pitfall #1/#2; every tutorial older than Astro 5 misleads on file location |
| `loadContent()` (Astro ≤4 API) | `getCollection()` / `getEntry()` / `getEntries()` / `getCollectionsMetadata()` from `astro:content` | Content layer rewrite (Astro 5) [VERIFIED: node_modules/astro/templates/content/module.mjs:26-47 exports this session] | Brief mentioned `loadContent` — it does NOT exist in 7.5.0; don't let it into any plan |
| `getEntryBySlug()` / `getDataEntryById()` | `getEntry()` / `getCollection()` | Deprecated throwers in 7.x [VERIFIED: module.mjs:58-61] | Use the current API only |
| `@astrojs/markdown` / separate remark pipeline for collections | Markdown built into Astro 7 (Sätteri processor, `@astrojs/markdown-satteri` dependency) | Astro 7 generation [VERIFIED: installed tree this session — `node_modules/@astrojs/markdown-satteri` present as astro dependency] | No integration package to install; `render()` handles everything |
| Decap `widget: date`, `allow_multiple`, camelCase options | `widget: datetime` + `type: date`; `multiple`; snake_case only | Sveltia dropped deprecated Decap features [CITED: sveltiacms.app/docs/migration/netlify-decap-cms] | Config-writing task must avoid Decap-only options (unknown options warn, not error — safe but noisy) |
| sveltia-cms-auth with classic OAuth app | **GitHub App** flow (App registration, scoped installation); Additions now recommended over the authenticator itself | README current state [CITED: sveltia-cms-auth README, accessed 2026-12-12] | Pitfall #11; D-03 wording correction |

**Deprecated/outdated:**
- Git Gateway backend: not supported by Sveltia (irrelevant here — we use the `github` backend directly) [CITED: sveltiacms.app/docs/migration/netlify-decap-cms].
- Date widget, Uploadcare jQuery uploader, Netlify Identity: all unsupported [CITED: same].
- `@sveltia/astro`: does not exist (npm 404 this session) — "official Astro integration" means the documented static-bundle setup, not a package.

## Project Constraints (from HERMES.md)

Directives extracted from `.hermes/HERMES.md` this session (247 lines) — same authority as locked decisions:

- **Tech stack:** "Astro 7 static output only, zero client framework" (HERMES.md:13) → Sveltia's admin SPA is client JS, but it lives OUTSIDE the site build (`public/admin/`, separate surface); the public site stays zero-framework. No contradiction, but the plan should state this explicitly.
- **Design lock:** "design system is locked — work is data/wiring/verification, never new visual direction" (HERMES.md:15) → UI-01; empty states only from the extracted 404 register (Pitfall #12).
- **Language:** "pt-BR only" (HERMES.md:16) → all CMS labels, field names, and empty-state copy in pt-BR.
- **Budget:** "free infrastructure only (no paid hosting, no DB)" (HERMES.md:18) → Workers Free tier + Pages + GitHub App: all free. No contradiction.
- **GSD workflow enforcement:** "Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it" (HERMES.md:238) → this research + its commit are inside the workflow (dispatched by `/gsd-plan-phase`); implementation must go through `/gsd-execute-phase`.
- **Dev convention:** `astro dev --background`, port 4324 (HERMES.md:45; AGENTS.md) → verification tasks use this; admin dev URL is `http://localhost:4324/Aurora/admin/index.html` (base + Pitfall: dev server needs the explicit `index.html`).
- **Voice rules stay out of the CMS** (D-07): banned words "prancha"/"gazeta"/"cavaleiros do sol" (HERMES.md:116) remain PRODUCT.md concerns; do NOT add CMS validation for them.
- **⚠️ Stale values in HERMES.md (trust the code instead):** HERMES.md:14,55,63 say base path `/aurora-violeta/` and `retolc.github.io/aurora-violeta`, but the actual config is `base: process.env.ASTRO_BASE ?? '/Aurora/'` [VERIFIED: astro.config.mjs:6], CI builds with `ASTRO_BASE: /Aurora/` [VERIFIED: deploy.yml:32], and the git remote is `auroraart35-del/Aurora` [VERIFIED: `git remote -v` this session]. The planner must use `/Aurora/` + `auroraart35-del/Aurora` everywhere (Sveltia `repo:`, `ALLOWED_DOMAINS`, empty-state link paths). ROADMAP.md:74's `retolc.github.io/aurora-violeta` is stale for the same reason.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The owner will complete the Cloudflare + GitHub App setup as documented (D-03 owner-executed). | Environment Availability, Code Example 4 | Phase stalls at wave B; fallback = access-token sign-in (no Worker) or descoping auth until setup completes. |
| A2 | `@sveltia/cms` 5.7.4 CDN bundle behaves as the 2026-12-12 docs describe (config parsing, media store, simple workflow). Package was published the same day as this research; legitimacy seam returned SUS (too-new only). | Standard Stack, Package Legitimacy Audit | Admin misbehaves; mitigation: the human-verify checkpoint + pinning a version is discouraged but possible as emergency rollback (`@sveltia/cms@5.7.4`). |
| A3 | The planned `config.yml` (entry collections + file collections + JSON format) passes Sveltia's config validation on first sign-in. | Code Examples | Config validation errors surface at the login screen (docs say invalid names/options produce config validation errors there) — cheap to iterate, but adds a debug loop the planner should budget for. |
| A4 | Entry-relative media (Pattern 3) + `image()` helper + Astro 7.5.0 asset pipeline works end-to-end with Sveltia uploads in THIS repo. The official guide documents the combination; it has not been exercised in this repo. | Architecture Patterns, Pitfall #5 | Media images fail to optimize or 404; mitigation: wave C verifies one uploaded article image at `/Aurora/` before the phase closes. |
| A5 | The exactly-one-destaque build guard in home frontmatter (Pitfall #9) is an acceptable enforcement point per D-06's "validated in schema/build". | Code Examples | If the planner wants CI-level enforcement instead, a tiny `scripts/` check or a collection-level transform is needed — small rework, not a redesign. |
| A6 | Sveltia's `widget: markdown` output (body) is plain Markdown that Astro's Sätteri pipeline renders identically to the current `corpo[]` paragraph structure (soft line breaks, no HTML). | Pattern 1, Code Example 1 | Body rendering differs subtly (e.g. soft-break handling); mitigation: visual diff of one migrated draft-promoted article at the phase gate (design lock). The markdown widget is explicitly "an alias of RichText with no HTML support" [CITED: sveltiacms.app/docs/fields], which keeps the XSS/injection surface at zero. |

## Open Questions

1. **D-03 says "GitHub OAuth app"; the official authenticator documents a GitHub App.**
   - What we know: README Step 2 registers a GitHub App (redirect `<Worker URL>/callback`, scoped installation). An OAuth app still works but is undocumented [CITED: sveltia-cms-auth README + FAQ].
   - What's unclear: whether the owner intends specifically an OAuth app or just "whatever the official flow is".
   - Recommendation: phase docs present the GitHub App steps (official path); one-line note that an existing OAuth app also works. Confirm with the owner at plan time — cheap question, prevents a setup dead-end.

2. **04-CONTEXT.md:86 assumes `src/content/config.ts`; Astro 7.5.0 requires `src/content.config.ts`.**
   - What we know: legacy path throws `LegacyContentConfigError` (verified in installed source, verbatim message quoted in Pitfall #1).
   - What's unclear: nothing technically — this is a correction, not a question.
   - Recommendation: planner updates the plan inputs to `src/content.config.ts`; no owner decision needed.

3. **`data` field: display string vs real date.**
   - What we know: current value is `'04 dez 2026'`; index.astro parses it with a pt-BR regex (Pitfall #3); design lock forbids rendering changes.
   - What's unclear: whether editors should get a date picker (better UX, needs a formatter to reproduce the exact display) or a plain string field (zero risk, typo-prone for editors).
   - Recommendation: keep the display string for this phase (design lock + zero rewire risk); revisit if the owner complains about editing dates.

4. **mortos images: move to `public/mortos/` vs keep bundler imports.**
   - What we know: D-04 makes mortos references CMS-managed; bundler-resolved `img.src` values can't be edited from the CMS [VERIFIED: src/data/site.js:153-160].
   - What's unclear: whether the owner expects the *images themselves* to be swappable via CMS or just the text fields.
   - Recommendation: move the 6 images to `public/mortos/`, store filenames, render `${base}mortos/${img}` — full CMS editability, base-safe, no design change. Confirm at plan time (it's a small asset move).

5. **ROADMAP execution order is stale.**
   - What we know: ROADMAP.md:85 says "Phases execute in numeric order: 1 → 2 → 3"; D-09 locks CMS-before-real-content with the production gate last.
   - What's unclear: the final numbering/order the planner should write.
   - Recommendation: planner reconciles per D-09(a) — explicitly assigned to the planner, not research. Flagged here so it isn't missed.

6. **manifesto placement.**
   - What we know: `manifesto` (5 paragraphs, owner's essay text) lives in site.js [VERIFIED: src/data/site.js:176-182]; D-04 lists articles, site config, mortos, picks — manifesto is NOT listed.
   - What's unclear: whether manifesto stays in code (rarely edited owner text) or becomes CMS-editable.
   - Recommendation: include it in `src/content/site.json` (or a sibling file) — it's editorial text and D-04's "full editorial surface" wording leans inclusive; cheapest to make editable now than to migrate later. Owner confirmation nice-to-have.

7. **Sveltia version pinning for a static admin.**
   - What we know: docs discourage pinning (unversioned CDN URL = always latest) [CITED: sveltiacms.app/docs/releases#cdn-usage]; but an unversioned admin can change under the site without any site deploy.
   - What's unclear: owner's risk tolerance for admin UI drift vs maintenance burden.
   - Recommendation: follow the docs (unversioned); the phase's `checkpoint:human-verify` (Package Audit) covers first-use sanity. If drift ever bites, pinning `@5.7.4` is a one-line change.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js >= 22.23.4 | Astro build (local + CI) | ✓ | v25.3.0 local; CI Node 22 [VERIFIED: `node --version` this session; deploy.yml:24] | — |
| npm | Install/build | ✓ | 11.10.0 [VERIFIED: `npm --version`] | — |
| astro 7.5.0 | Everything | ✓ | installed in `node_modules` [VERIFIED this session] | — |
| git + GitHub remote | Commits, CMS flow | ✓ | `auroraart35-del/Aurora`, branch `main` [VERIFIED: `git remote -v`, `git log` this session] | — |
| Cloudflare account + Worker | OAuth (D-02/D-03) | ✗ (owner-executed, external) | — | Access-token sign-in (no Worker) as contingency; phase can complete waves A+C locally first |
| GitHub App registration | OAuth (D-03) | ✗ (owner-executed, external) | — | Same contingency |
| wrangler CLI | Worker deploy (optional path) | ✗ not checked/needed | — | Deploy-to-Cloudflare button (no local tooling) |
| Test runner | Validation | — none exists | — | `npm run build` green + manual UAT; `nyquist_validation: false` in config.json [VERIFIED: .planning/config.json:25] → Validation Architecture section skipped per protocol |

**Missing dependencies with no fallback:** none blocking — the Worker/GitHub-App setup is owner-executed per D-03 and is a wave-B external dependency, not a repo capability. Wave A (collections + migration + rewiring) and the static admin bundle are fully executable now.

**Missing dependencies with fallback:** Cloudflare Worker + GitHub App (fallback: PAT sign-in for interim testing; `sveltia-cms-auth` remains the locked target).

## Security Domain

> `security_enforcement: true` in `.planning/config.json` [VERIFIED: config.json:50] — ASVS Level 1 applies; block on high findings.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | yes | GitHub App OAuth via `sveltia-cms-auth` Worker (official, MIT); editors must have write access to the repo — the App installation scopes access to `Aurora` only [CITED: sveltia-cms-auth README Step 2: "Anyone with write access to the repository can then sign into the CMS"] |
| V3 Session Management | yes (light) | Worker-mediated tokens: access token 8h expiry + auto-refresh, refresh token 6 months [CITED: README Step 2 Note]; Sveltia stores the token client-side (browser storage) — standard for git-based CMS; no site sessions exist (static site) |
| V4 Access Control | yes | GitHub repo permissions are the ACL (write access = edit rights); `ALLOWED_DOMAINS` prevents other sites from abusing the Worker to obtain tokens [CITED: README Step 3: the list "stops them from obtaining an access token through it"]; admin page carries `noindex` + is unlinked (anonymity discipline) |
| V5 Input Validation | yes | Zod collection schemas at build time (malformed CMS commits fail CI, never reach readers); Sveltia config validation warns on unknown options; Markdown bodies rendered through Astro's pipeline (markdown widget = no HTML support → no script injection via article bodies) [CITED: sveltiacms.app/docs/fields] |
| V6 Cryptography | no | No hand-rolled crypto; TLS via GitHub/Cloudflare; no secrets in the repo (Worker env vars only) |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Worker abuse (third-party site using the OAuth client at owner's expense / token theft via the Worker) | Spoofing / Info Disclosure | `ALLOWED_DOMAINS` set (strongly recommended by the README for exactly this); GitHub App scoped to a single repo |
| Secret leakage (GitHub App client secret in repo/CI/logs) | Info Disclosure | Secret lives only in Cloudflare Worker env vars (marked Secret); `.gitignore` covers `.env*`; phase docs state the rule |
| Malformed/malicious CMS commit breaks the site | Denial of Service | Build-time zod validation → Actions fails → Pages keeps last good build; rollback = git revert (D-11 explicitly accepts owner-review-via-history) |
| HTML/script injection via article bodies | XSS | Sveltia `widget: markdown` strips HTML support (alias of richtext without HTML) [CITED: sveltiacms.app/docs/fields]; Astro renders the Markdown; editors are trusted (D-07) but the pipeline stays safe-by-default |
| Admin surface discovery/indexing (anonymity of the collective) | Info Disclosure | `noindex` meta in admin index.html; `/admin` not linked from any public page (CONTEXT discretion); GitHub App sign-in still required to do anything |
| Token replay after editor departure | Elevation of Service | 8h access-token expiry + 6-month refresh ceiling bound the window; revoke via GitHub Settings → Applications; GitHub App can be uninstalled per-repo |

## Sources

### Primary (HIGH confidence)
- Installed `astro@7.5.0` package source, read this session: `node_modules/astro/templates/content/module.mjs` (astro:content export surface), `dist/content/runtime.js:71-107` (getCollection semantics), `dist/content/utils.js:479-535` (config path search), `dist/content/content-layer.js:225-245` (loader-less skip), `dist/content/loaders/glob.js:19-45` (ID generation), `dist/core/config/schemas/defaults.js:44` (backwardsCompat default), `node_modules/@astrojs/runtime/dist/internal/core/errors/errors-data.js:1694-1699` (LegacyContentConfigError), `node_modules/@astrojs/markdown-satteri/dist/satteri-processor.js:15-32` (image URL collection), `node_modules/astro/dist/vite-plugin-markdown/images.js` (image processing)
- Repo files read this session: `src/data/site.js` (all 182 lines), `src/pages/index.astro`, `src/pages/publicacoes.astro`, `src/pages/publicacoes/[slug].astro`, `src/pages/404.astro`, `src/layouts/Gazeta.astro:1-80`, `astro.config.mjs`, `package.json`, `tsconfig.json`, `.github/workflows/deploy.yml`, `.gitignore`, `.planning/config.json`, `.hermes/HERMES.md` (all 247 lines), `.planning/ROADMAP.md`, `.planning/REQUIREMENTS.md`, `.planning/phases/04-4-editorial-cms-sveltia/04-CONTEXT.md` (all 112 lines)
- npm registry via tool (2026-12-12): `npm view @sveltia/cms` → 5.7.4 (modified 2026-12-12T05:14:35Z); `@sveltia/astro`, `sveltia-cms`, `sveltia-cms-auth` → 404; `gsd-tools query package-legitimacy check` → SUS/too-new for `@sveltia/cms`
- git: `git remote -v` → `auroraart35-del/Aurora`; HEAD `91fcd7b`

### Secondary (MEDIUM confidence — official docs, accessed 2026-12-12)
- https://sveltiacms.app/docs/start (manual installation, CDN script, admin folder structure, framework static-folder table)
- https://sveltiacms.app/docs/frameworks/astro (official Astro integration: public/admin setup, dev-server caveat, content.config.ts + glob example, entry-relative media + image() helper, omit_empty_optional_fields)
- https://sveltiacms.app/docs/backends + /docs/backends/github (backend options, repo/branch, site_domain, auth_methods, base_url/auth_endpoint defaults)
- https://sveltiacms.app/docs/workflows/simple (default workflow = direct commits to default branch)
- https://sveltiacms.app/docs/media/internal (internal git media storage, media_folder/public_folder levels, entry-relative folders, Astro `/public` table row)
- https://sveltiacms.app/docs/data-output (omit_empty_optional_fields, encode_file_path)
- https://sveltiacms.app/docs/collections/files (file collections / singletons)
- https://sveltiacms.app/docs/collections/entries/slugs (slug defaults: unicode encoding, clean_accents, transliteration/UNPKG caveat)
- https://sveltiacms.app/docs/migration/netlify-decap-cms (Decap compatibility deltas: camelCase, Date widget, allow_multiple, Git Gateway)
- https://sveltiacms.app/docs/troubleshooting (Rocket Loader #552, COOP #131/#815, naming #542, schema validation #241, image paths #404, non-ASCII slugs #544, long slugs)
- https://sveltiacms.app/docs/fields (widget types; markdown = richtext alias without HTML)
- https://github.com/sveltia/sveltia-cms-auth README (Steps 1-4, GitHub App details, token expiry, ALLOWED_DOMAINS, localhost FAQ, Additions recommendation, OAuth-app migration note)
- https://docs.astro.build/en/guides/content-collections/ (src/content.config.ts, loaders, filter callbacks + draft example, non-deterministic sort warning, render())
- https://docs.astro.build/en/guides/images/ (public/ served as-is vs src/ processed; images in content collections + image() helper)
- https://developers.cloudflare.com/workers/platform/limits (Free plan: 100,000 requests/day)

### Tertiary (LOW confidence)
- none — every claim above traces to primary or secondary sources.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — versions verified against npm registry + installed tree this session; the only soft spot is `@sveltia/cms`'s same-day publication (legitimacy SUS "too-new", flagged with a checkpoint).
- Architecture: HIGH — Astro side read from installed source; Sveltia side from official docs including the framework-specific Astro guide; deploy pipeline verified against the actual workflow file.
- Pitfalls: HIGH for Astro-7 mechanics (source-verified, several contradict older tutorials/CONTEXT.md); MEDIUM for Sveltia runtime behavior (docs-verified, not exercised in this repo — wave C exists precisely to exercise it).

**Research date:** 2026-12-12
**Valid until:** 2026-12-19 (7 days — Sveltia 5.x published its current version the same day; re-check the CDN bundle and docs before execution; Astro-side findings remain valid while the repo stays on 7.5.0).
