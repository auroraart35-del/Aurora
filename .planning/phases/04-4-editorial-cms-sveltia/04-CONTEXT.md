# Phase 4: Editorial CMS (Sveltia) - Context

**Gathered:** 2026-12-12
**Status:** REPURPOSED 2026-12-12 — engine changed to Pages CMS; planning text retained (owner decision)

> **⚠ REPURPOSED — READ THIS FIRST (owner decision, 2026-12-12).**
> The original plan below builds a **Sveltia** admin at `/admin` with a sveltia-cms-auth OAuth Worker.
> That engine decision is **superseded**: the repo already runs a live **Pages CMS** (`.pages.yml`,
> hosted admin UI, no `/admin` route) managing `src/data/indicacoes.json` + `public/uploads`.
> The owner's call: *"most of the plan for phase 4 can be re-utilized for Pages CMS. Do it instead of
> dropping all the planning text."*
>
> **What carries over (reuse):** the editorial content model (D-04/D-08), publish-to-`main` flow
> (D-11), destaque/lead discipline (D-06), draft-vs-published handling (D-10), repo-backed media
> (D-13), empty-state register, and the "no brand enforcement inside the CMS" stance (D-07).
> **What changes (engine):** Sveltia → Pages CMS; the OAuth Worker (D-02/D-03) is not needed (Pages
> CMS handles auth); content stays as repo files (git = source of truth) — Pages CMS commits to the
> repo exactly as Sveltia would. **This phase is owner-gated** — confirm scope before planning/build.
> Re-plan with `/gsd-plan-phase 4` after the owner confirms; the planner must reconcile the Sveltia
> specifics below against Pages CMS.

<domain>
## Phase Boundary

Deliver a git-based editorial CMS for Aurora: a Sveltia admin at `/admin` that lets non-programmer editors edit site content and publish posts/articles, with content living as files in the repo (Astro content collections) — no backend, no DB, no hosted service. Sveltia (the designated successor to Netlify/Decap CMS) reads a `config.yml`, authenticates via GitHub OAuth through the official `sveltia-cms-auth` Cloudflare Worker, and commits to `main`, triggering the existing GitHub Actions rebuild (~30–60s to live). The locked design system is untouched — the admin page is a separate static surface.

Locked by the owner's decision brief (2026-12-12): Sveltia as the CMS, git = source of truth, purpose = "give access for non programers to edit the site content and also publish posts and articles".
</domain>

<decisions>
## Implementation Decisions

### Hosting & auth
- **D-01:** Hosting stays on GitHub Pages for this phase; migration to Vercel is deferred to a later phase (closes PROJECT.md's pending "hosting for the CMS era" Key Decision for now).
- **D-02:** Auth = GitHub OAuth via the official `sveltia-cms-auth` Cloudflare Worker (free tier); the Sveltia config's `base_url` points at the Worker. The admin itself is a static bundle under `public/admin/`, served at `/Aurora/admin/` (base-path discipline applies).
- **D-03:** One-time setup is owner-executed: the owner creates the GitHub OAuth app (callback URL = Worker URL) and the Cloudflare account/Worker. The phase docs must contain the exact setup steps.

### CMS scope
- **D-04:** Full editorial surface is CMS-managed: articles, site config (Substack URL, contact email, protocolo), mortos references, and weekly picks all become content collections / editable files.
- **D-05:** `[amostra]` sample notices and the `substackReal`/`emailReal` flags are retired — the CMS era assumes real editorial operations; sample-vs-real honesty becomes the owner's responsibility at edit time. — **Reversibility:** costly — the notices/flags are consumed across index, reader pages, and the layout; reinstating the honest-sample mechanism means re-adding it everywhere.
- **D-06:** The home destaque (lead article) is controlled by a `destaque` toggle in the article schema — exactly one published article at a time (validated in schema/build), preserving the current `lead` behavior under CMS control.
- **D-07:** No brand enforcement inside the CMS — no field help text, no banned-word CI check. Brand rules (voice, banned words, BRT times) stay in PRODUCT.md; editors are trusted. (Owner declined both guardrail options.)

### Content model & sequencing
- **D-08:** Articles are Markdown — one `.md` file per article under `src/content/`; Sveltia rich-text writes the body; frontmatter carries the structured fields (numero, data, meta, titulo, resumo, tempo, destaque, draft). — **Reversibility:** costly — every article file, the collection schema, and the Sveltia config depend on the format; switching later is a content migration.
- **D-09:** Reorder locked: the CMS lands BEFORE real content. Build collections + admin first; the owner publishes real articles through the CMS, so Phase 2's "real texts" half becomes "publish via CMS". Consequences the planner MUST reconcile: (a) final phase order/numbering — CMS before Real channels & content, production gate stays last (verifies the final CMS-era tree); (b) Phase 1's HYG-03 (consolidate editorial arrays into `site.js`) becomes partially redundant — arrays go straight to collections; (c) the content source is the CMS collection, not a build-time Substack feed — Substack remains an outbound subscription channel. — **Reversibility:** costly — reordering changes roadmap dependencies and every phase's plan inputs.
- **D-10:** Day one: the 7 sample posts migrate as DRAFT collection entries (visible in the CMS, never rendered); archive and home get a designed empty state in the existing design language (the 404's "sem registro" register). Nothing fake renders, nothing is lost; the owner promotes/edits/deletes drafts via the CMS.

### Editor access & publish flow
- **D-11:** Publish flow = direct commit to `main` (Sveltia default): save → commit → GitHub Actions rebuild → live in ~30–60s. No PR gate; the owner reviews/rolls back via git history.
- **D-12:** Publish-now only — no scheduled/future-dated publishing in this phase.
- **D-13:** Articles support images via repo-backed media uploads — Sveltia's media store commits images into the repo (uploads folder in the content directory), referenced from the article. No external storage.

### Claude's Discretion
- Dead post fields (`tag`, `kws`, `dest`) are dropped from the new schema — ARCHITECTURE.md anti-patterns flag them as misleading to editors, and rendering them would be a design change (design locked).
- `/admin` is NOT linked from the public site — anonymity discipline (the collective is deliberately anonymous); editors bookmark `/Aurora/admin/`.
- Draft mechanism: `draft: true` frontmatter; the build filters drafts (collection query / `getStaticPaths`), so drafts exist only in the CMS.
- Collection layout (folder names; the config/mortos/picks file shape) is researcher/planner territory.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Planning & requirements
- `.planning/ROADMAP.md` — phase definitions; Phase 4 entry created this session; D-09 reordering pending planner reconciliation
- `.planning/PROJECT.md` — binding constraints (free infra only, no DB, static-only, design locked, pt-BR only); Key Decisions (CMS choice resolved by this discussion; Pages-vs-Vercel resolved as "Pages now, Vercel later")
- `.planning/REQUIREMENTS.md` — CMS-01 (v2, promoted to active by this phase), UI-01 design lock, CHAN-01/02 + CONT-01 affected by the D-09 reordering
- `.planning/STATE.md` — deferred-items table (CMS decision resolved here)

### Codebase maps (2026-12-12, commit e069483)
- `.planning/codebase/ARCHITECTURE.md` — the `site.js` single-seam architecture, post schema, BASE_URL discipline, anti-patterns (dead fields, hardcoded URLs)
- `.planning/codebase/STACK.md` — Astro 7.5.0 single dependency, no UI framework, Node >= 22.23.4, GitHub Actions deploy
- `.planning/codebase/INTEGRATIONS.md` — no auth/server/env today; deploy pipeline; subscribe form intentionally backend-less

### Content & brand
- `docs/ensaio.md` — the owner's real essay; the editorial voice source (referenced by D-10)
- `PRODUCT.md` — binding brand rules (voice cold/technical/cryptic, banned words "prancha"/"gazeta"/"cavaleiros do sol", BRT times); D-07 keeps these out of the CMS

### External
- No external specs yet — Sveltia / sveltia-cms-auth behavior (official Astro integration, `config.yml` schema, media store, GitHub backend) must be verified against current official docs by the phase researcher.
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/data/site.js` — the migration source: `site` object + `posts` array (shape: id, numero, tag, data, meta, titulo, resumo, tempo, kws, lead?, dest?, corpo[]) → collection schema mapping + one-off migration script
- `src/pages/publicacoes/[slug].astro` — `getStaticPaths()` over posts; the pattern to rewire to content collections (draft filtering lands here)
- `src/pages/404.astro` — "sem registro" design-language precedent for the empty states (D-10)
- `.github/workflows/deploy.yml` — push-to-main build + Pages deploy; the pipeline every CMS commit triggers (no changes expected)

### Established Patterns
- Single data seam (`src/data/site.js`) — this phase replaces the posts seam with collections; config arrays move to editable files; "pages never change when content goes real" becomes "content never lives in pages"
- BASE_URL discipline (`import.meta.env.BASE_URL`) — `/admin` and all asset paths must work under `/Aurora/`
- Honest states — `[amostra]` notices retire (D-05); designed empty states replace them (D-10)
- One layout + slot composition; no `src/components/` — the admin UI is external (Sveltia); site UI untouched

### Integration Points
- `public/admin/` — new static Sveltia admin (index.html + config.yml); must not alter the site build's design output
- `src/content/` — new collections (articles + config + mortos + picks); `src/content/config.ts` would be the repo's first `.ts` file (strict tsconfig already present)
- `src/pages/index.astro`, `publicacoes.astro`, `contato.astro`, `publicacoes/[slug].astro`, `src/layouts/Gazeta.astro` — rewire from `site.js` imports to collections/config
- External services: GitHub OAuth app + sveltia-cms-auth Worker (owner-created, D-03); OAuth callback URL must match the Worker URL; Sveltia `base_url` points at the Worker
</code_context>

<specifics>
## Specific Ideas

- Owner's CMS brief (invocation message, 2026-12-12): Sveltia chosen for its git-based zero-backend fit ("GitHub + Vercel, no DB"), free/open-source status, Decap successor, same `config.yml` as Decap, official Astro integration, lightweight static admin; flow = admin page → GitHub sign-in → edit → commit to main → rebuild → live. Purpose verbatim: "give access for non programers to edit the site content and also publish posts and articles".
- Owner's brief flagged the auth-proxy hosting question ("Cloudflare Worker vs Vercel serverless function — your call"); resolved by D-01/D-02: Cloudflare Worker now, Vercel later.
- `docs/ensaio.md` holds the owner's real essay — a candidate seed for the first real article published via the CMS.
</specifics>

<deferred>
## Deferred Ideas

- **Hosting migration GitHub Pages → Vercel** — later phase; would also allow the OAuth proxy as a Vercel function (owner's brief alternative). Resolves PROJECT.md's open "hosting for the CMS era" decision permanently.
- **Scheduled publishing** — future-dated articles (on Pages this needs a cron-rebuild workflow; owner chose publish-now for this phase).
- **CMS brand guardrails** — field help text / banned-word CI check (owner declined for this phase; rules stay in PRODUCT.md).
- **Build-time Substack feed loader** — superseded as a content source by the CMS (D-09); revisit only if the owner wants Substack→site sync.
- **Edições section (EDED-01) and real subscribe form (SUBS-01)** — pre-existing v2 deferrals, unchanged by this phase.
</deferred>

---

*Phase: 4-Editorial CMS (Sveltia)*
*Context gathered: 2026-12-12*