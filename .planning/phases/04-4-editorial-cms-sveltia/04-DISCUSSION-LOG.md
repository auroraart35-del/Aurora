# Phase 4: Editorial CMS (Sveltia) - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-12
**Phase:** 4-Editorial CMS (Sveltia)
**Areas discussed:** Hosting & auth proxy; What the CMS edits; Content migration & sequencing; Editor access & publish flow

---

## Hosting & auth proxy

| Option | Description | Selected |
|--------|-------------|----------|
| Move hosting to Vercel | Site + OAuth proxy on one platform; proxy as Vercel serverless function; root URL; Pages stays as redirect | |
| Stay on GitHub Pages | Zero migration; auth = official sveltia-cms-auth on a free Cloudflare Worker; separate CF account/dashboard | |
| Pages now, Vercel later | Build the CMS against Pages with the Cloudflare Worker; migrate hosting in a later phase | ✓ |

**User's choice:** Pages now, Vercel later
**Notes:** Owner's brief assumed Vercel ("GitHub + Vercel"); chose the zero-migration path first. Vercel migration recorded as a deferred idea.

| Option | Description | Selected |
|--------|-------------|----------|
| Owner creates accounts, Hermes documents exact steps | Setup guide in phase docs (GitHub OAuth app: callback = Worker URL; Cloudflare: deploy sveltia-cms-auth, set repo env var) | ✓ |
| Hermes walks owner through during execution | Screen-by-screen guidance when the auth step is reached | |

**User's choice:** Owner creates them, Hermes documents exact steps
**Notes:** —

---

## What the CMS edits

| Option | Description | Selected |
|--------|-------------|----------|
| Articles only for now | Sveltia manages the posts collection; site.js stays code-managed for config | |
| Articles + site config | Sveltia also exposes the site object (Substack URL, email, protocolo) as one editable config file | |
| Full editorial surface | Articles + site config + mortos references + weekly picks all become collections | ✓ |

**User's choice:** Full editorial surface
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| Retire [amostra] notices + flags | CMS era assumes real operations; flags/notices disappear from pages and schema; honesty = owner's responsibility at edit time | ✓ |
| Keep flags as code-managed switches | Notices remain until owner confirms real values; flags not exposed in CMS | |

**User's choice:** Retire them
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| 'destaque' toggle in article schema | Editors pick the home lead; exactly one at a time (validated); preserves current `lead` behavior | ✓ |
| Auto-derive from date | Newest published article is always the destaque | |
| Keep lead in code | Developer-set flag; editors can't change the home lead | |

**User's choice:** 'destaque' toggle in the article schema
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| Field help text + EDITORIAL.md | Brand voice rules embedded as Sveltia help text + one-page guide in repo | |
| Help text + banned-word CI check | Grep-style check fails the build on banned words | |
| Nothing — trust editors | Brand rules stay in PRODUCT.md only | ✓ |

**User's choice:** Nothing — trust editors
**Notes:** Owner declined both guardrail options; brand rules remain in PRODUCT.md.

---

## Content migration & sequencing

| Option | Description | Selected |
|--------|-------------|----------|
| Markdown | One .md per article under src/content/; rich-text body + structured frontmatter | ✓ |
| JSON | One .json per article matching today's posts shape exactly; hostile for writers | |
| Mixed | Markdown bodies, structured frontmatter; reject JSON | |

**User's choice:** Markdown
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| Keep 1→2→3→4 as planned | Phase 2 swaps channels + real posts via site.js; Phase 4 migrates everything mechanically afterwards | |
| Reorder: CMS before real content | Collections + admin first; owner publishes real articles via CMS; Phase 2's "real texts" half becomes "publish via CMS" | ✓ |
| You decide | — | |

**User's choice:** Reorder: CMS before real content
**Notes:** Roadmap rework acknowledged in the option; CONTEXT.md D-09 lists the reconciliation items (order/numbering, HYG-03 redundancy, content source = collections not Substack feed, gate stays last).

| Option | Description | Selected |
|--------|-------------|----------|
| Samples as drafts + honest empty state | 7 samples become draft entries (CMS-visible, never rendered); archive/home get designed empty states in the existing design language | ✓ |
| Seed live collection with samples | Site never empty; samples render without [amostra] notice until replaced | |
| Start fully empty | Samples deleted outright | |

**User's choice:** Migrate samples as drafts + honest empty state
**Notes:** docs/ensaio.md (owner's real essay) noted as candidate seed for the first real article.

---

## Editor access & publish flow

| Option | Description | Selected |
|--------|-------------|----------|
| Direct commit to main | Sveltia default: save → commit → rebuild → live ~30–60s; matches owner's brief; zero PR friction | ✓ |
| PR-based with owner review | Editors commit to branch; owner reviews/merges before live | |
| You decide | — | |

**User's choice:** Direct commit to main
**Notes:** —

| Option | Description | Selected |
|--------|-------------|----------|
| Publish-now only | Publishing commits immediately; live on next rebuild | ✓ |
| Scheduled publishing | Future-dated articles; needs cron-rebuild machinery on Pages | |
| Publish-now v1, scheduling as future idea | — | |

**User's choice:** Publish-now only
**Notes:** Scheduling recorded as a deferred idea.

| Option | Description | Selected |
|--------|-------------|----------|
| Yes — repo-backed media uploads | Sveltia media store commits images into the repo; referenced from articles; no external services | ✓ |
| No — text-only v1 | Images in a later phase | |
| You decide | — | |

**User's choice:** Yes — repo-backed media uploads
**Notes:** —

---

## Claude's Discretion

- Dead post fields (`tag`, `kws`, `dest`) dropped from the new schema (ARCHITECTURE.md anti-pattern; rendering them = design change, locked).
- `/admin` not linked from the public site (anonymity discipline); editors bookmark `/Aurora/admin/`.
- Draft mechanism: `draft: true` frontmatter, filtered at build time.
- Collection layout / file shapes for config, mortos, picks — researcher/planner territory.

## Deferred Ideas

- Hosting migration GitHub Pages → Vercel (later phase).
- Scheduled publishing (needs cron-rebuild on Pages).
- CMS brand guardrails (help text / banned-word CI) — declined for this phase.
- Build-time Substack feed loader — superseded by CMS as content source.
- Edições (EDED-01) and real subscribe form (SUBS-01) — pre-existing v2 deferrals.