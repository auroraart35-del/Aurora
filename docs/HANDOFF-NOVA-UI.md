# HANDOFF — Nova UI port (`revisao/nova-ui`)

**For:** the next agent picking up the Aurora Nova UI port.
**Date:** 2026-12-27 · **Branch:** `revisao/nova-ui` (pushed to `origin` = `auroraart35-del/Aurora` in this session) · **Live site:** still the OLD UI — `ligaurora.com.br` builds from `main`, which does **not** contain this branch.

**Read first:** `docs/PRE-MERGE-AUDIT.md` (**pre-merge report — what was built, compatibility findings, concerns; read this before merging**), `docs/NOVA-UI-PORT.md` (living checklist + implementation log), skill `aurora-reader-pipeline`, `docs/leitor.md` (writer contract), `docs/DEVELOPMENT.md` (CMS collections/pipelines).

---

## State

- The owner reviewed the preview and said **ALL DONE** (2026-12-27). The work is functionally complete on the branch.
- **NOT merged, NOT deployed.** Merging to `main` is the owner-gated step (§6-13 of the port doc). Do not merge without an explicit go.
- The branch was **local-only until this handoff**; it is now pushed. Push procedure (binding): `gh auth switch --user auroraart35-del` → push → `gh auth switch --user Retolc`. The default `Retolc` account gets 403 on the Aurora repo; the `auroraart35-del` fine-grained token pushes to Aurora but 403s on every other repo.
- `dist/` = **plain build** (canonical). The mirror build (`--base /Aurora`) was verified separately (0 glued paths, prefixed assets) and then overwritten by the plain rebuild.
- Preview `retolc.github.io` = last republished build, **1 commit stale** (missing the `[^11]` fix below). It is a throwaway surface (deleted in §6-14); skip republishing unless the owner asks.

## Done (§6 items 1–12)

Token map into the sheet, chrome re-skin, Amanhecer hero (unconditional loop), all pages re-skinned, reader re-skin, theme persistence, mobile pass (320–768), full function checklist, dual build verification, preview published + owner-reviewed. Evidence: port doc §6 (ticked) and §9 (dated log).

## Pending (§6 items 13–14, owner-gated)

- **13 · Merge + deploy.** Rebase onto latest `main` first — Pages CMS commits land on `main` while you work (`git fetch`, inspect `HEAD..origin/main`, `git pull --rebase`, never force-push). Merge → triggers Vercel + Pages deploy. Verify live with **content markers, not status codes**: curl the live HTML and grep for the new design present / old chrome gone, `/Aurora/` mirror paths intact, `rss.xml` parity (`<link>` not `<loc>`), theme persistence live, redirect stubs serving.
- **14 · Cleanup.** Delete the `retolc.github.io` preview repo and the `teste/novo-ui` branch; the orphan repo `auroraart35-del/auroraart35-del.github.io` can only be deleted by the owner via the web UI (the token can't); docs/skill touch-ups if anything changed.

---

## OPEN finding — sidenote alignment regression (dense articles)

**Not owner-reported.** The owner's review screenshots covered the article top, where notes 1–4 roughly align. Found by a geometry probe on the densest article (`ensaios/ernst-junger-a-fuga-da-seguranca-1895-1920`, now 72 refs):

| build | engine | misaligned | pushed-DOWN | pushed-UP | maxDelta |
|---|---|---|---|---|---|
| live (`ligaurora.com.br`, `main`) | `LeitorTools.astro` | 11 | 11 | **0** | 538px |
| port (dev + `retolc.github.io`) | `public/assets/site.js` | 66 | 2 | **64** | 7816px |

- **Diagnosis:** *pushed-up* notes are positioned against a **collapsed layout** (lazy figures not yet spaced, refs bunched near the top) and never re-positioned after the figures get their space. Pushed-down is the by-design anti-overlap stacking (`top = max(desiredTop, lastBottom + gap)`); pushed-up should be impossible from that formula, so it means a **stale render**.
- **Root cause locus:** the port's rail engine is a **new reconstruction** — `public/assets/site.js` ("aurora coletivo — chrome behaviors (onlook rebuild), portado do layout Gazeta.astro + LeitorTools"). On `main` that file does not exist (chrome is inline in `Gazeta.astro` + `LeitorTools.astro`), and `main`'s engine aligns correctly. So the regression is in the **ported engine's render timing/triggers**, NOT the frozen data layer (CMS wiring, `src/data/*`, `prosa.js`, GTM, `base.js` — all untouched and correct).
- **Investigate:** compare `site.js` `initLeitor`/`renderSidenotes` triggers against `git show main:src/components/LeitorTools.astro`. Ensure a re-render fires after layout settles — image `load` capture on `.leitor-prosa`, a `window.load` pass, or a ResizeObserver on the prose. Keep the engine DATA layer frozen; this is chrome/reader JS.
- **Repro:** build + serve dist (or use retolc), open the article at ≥1100px, probe `getBoundingClientRect().top + scrollY` of each `a[data-footnote-ref]` vs its rail `.sidenote`; expect delta 0 (skill: "Sidenote alignment").
- **Decision needed:** fix before merge, or merge and fix after. The owner approved the port as-is and never flagged it, so it is **not a merge blocker** — but flag it to the owner, because on the live site (post-merge) deep sidenotes would render misaligned where today they align.

## Fixed in this handoff session

- **`[^11]` literal leak.** Source line 240 of the Jünger ensaio carried an **escaped** `\[^11\]` — the backslashes made markdown render it as literal text `[^11]` in the body instead of a footnote reference. Unescaped → the reference converts, note 11 (which exists in the 121-line `notas` box) lifts into the rail. Verified: 72 refs / 0 literal `[^` in dist. Sweep: **no other article** has an escaped footnote ref. (Committed with this handoff.)
- **Redirect stubs restored** (`a4734f6`). Commit `8e1b10b` had removed `public/publicacoes/<slug>/index.html` by mistake. Those stubs are **intentional old-URL redirects** (meta-refresh + `location.replace` to `/ensaios/<slug>`); deleting them makes old URLs 404 — a regression. They were restored from `main`. **Never delete them as port cleanup.**

## Constraints (binding — full detail in skill `aurora-reader-pipeline`)

- **Engine DATA layer frozen:** CMS wiring, `src/data/*`, reader canonicalizer (`src/data/prosa.js`), GTM, `src/utils/base.js`. Chrome/reader JS on the branch = `public/assets/site.js` (a ported reconstruction) — editable, but diff against `main`'s inline scripts before big changes.
- **Copy rule:** never alter or invent visible strings; anything genuinely new goes in as a `[bracketed placeholder]` the owner replaces.
- **Articles are CMS-owned.** Pages CMS writes `src/content/ensaios/*.md` on `main`. A repo `.md` edit is canonical until the next CMS save of that field.
- `gazeta.css` is **dead legacy** on the branch; `nova.css` is the only stylesheet `Gazeta.astro` imports. Check the layout's import before grepping any style rule.
- Preserve owner-set chrome behaviors: sticky `.cabeca` auto-hides on scroll-down / reveals on scroll-up (`.retrai`); the ticker must **never** retract and must **not** render on reader pages (`.page-leitura .ticker{display:none}`).
- Root font flipped with the port: pre-port engine ran 20px root; `nova.css` runs **16px root** (`--folha: 64rem` = 1024px). On the ported sheet, reference px map 1:1 into rem.
- **Verification that works here:** `npm run build` + dist probes (`grep -o 'pat' | wc -l`, not `grep -c`; flatten newlines for cross-tag greps); browser geometry probes at **both** narrow (≤768) and wide (≥1280); theme value is `aurora_tema` = `claro`/`escuro` (Portuguese) — the head script guard rejects `light`/`dark`. Editing a processing module needs both `.astro/data-store.json` caches removed before rebuild; editing a content `.md` does not.