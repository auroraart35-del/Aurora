# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro (user's answer — same stack as the incumbent `website aurora` repo), deployed at the root of https://www.ligaurora.com.br — Vercel (primary) plus a GitHub Pages mirror that binds the same domain via `public/CNAME`.

## Users

Primary: readers of Brazilian art/literature — writers, students, curators, curious outsiders — arriving from links (Instagram, X, word of mouth). They are deciding in under a minute: what is this collective, what does it publish, do I subscribe. Secondary: people who already know the collective's work and want to know who is behind it.

## Product Purpose

The institutional site of Aurora Coletivo — an anonymous, digital-first experimentalist, arqueo-futurist art collective (no physical identity, no "sede"). Core surfaces: **home** (the manifesto/identity surface), **publicações** (the group's archive, readable in-site), **contato** (email only, simple and clean), plus ensaios/edições/acervo and the **/assine pre-lista**. Success = a visitor understands the collective's temperament and leaves knowing where to subscribe (the /assine pre-lista).

## Positioning

A publication-as-institution, not a portfolio: the site behaves like a printed bulletin/ledger of a working editorial collective (ata, arquivo, horário de fechar), not like a startup landing page. Single-ink print discipline at Remilia's craft bar, in violet.

## Operating Context

GitHub Pages static deploy at the domain root (no base path; `ASTRO_BASE=/Aurora/` was deleted in `2ff2087`). Publications page is the collective's own archive, edited in-browser through Pages CMS (the `ensaios` collection). The old Substack import (`scripts/substack.mjs` → `src/data/substack.json`) was removed on 2026-12-16; its two posts were migrated into `ensaios`, and subscription moved to the site's own `/assine` pre-lista (email + consent capture).

## Capabilities and Constraints

- Three core surfaces — home, publicações, contato — extended by ensaios, edicoes, acervo, the /assine pre-lista, a 404 page and `rss.xml` (19 HTML files). "Maintain everything simple."
- Contact page = email only. No form, no social embeds, nothing excessive.
- Publications = the collective's archive (`ensaios` collection); site content edited in-browser through Pages CMS (`.pages.yml`, 11 collections).
- Portuguese (BR) only. No language switcher.
- Images: stock/footage or generated (canvas/CSS 1-bit dither) — samples, replaceable.

## Brand Commitments

- Owner round 2026-12-11 (binding): the collective is ANONYMOUS and DIGITAL-FIRST — no physical Rio identity, no "sede", no printed-gazette props. Copy voice: cold, digital, technical, cryptic; never corporate, never poetic-marketing, never sales copy. Banned words: "prancha", "gazeta" (print framing), "cavaleiros do sol" and other ornamental phrases. Publications readable IN-SITE (details reader), subscription runs through the site's own /assine pre-lista (email + consent), not an external platform. References = owner round 2026-12-12: Pessoa, Camões, Marinetti, Jünger, Deleuze, Nietzsche (exactly these six, in this order; Oswald, Cioran, Mattoso dropped).
- Structure follows the owner's preview model ( Downloads `Aurora — prévia_com_indicações_da_semana.html`): bordered hairline cells, pinned 10-line ticker, rotator, emblem-spin, 1-bit dither — single-ink print discipline. World model (owner-bound): cream paper ground `#fff8f7`, single deep-purple ink `#200069`, amber `#ffb703` as the ONLY highlight fill (destaque chips, selected tab, aria-current, brand sun), coral `#ff6b4a` + green `#2fbf71` as micro-accents on hairlines/protocol dot. Display font Trebuchet MS, body Verdana. Header = flat full-width top bar (56px, gradient hairline underneath), burger hidden on desktop / returned ≤680px; hero = skewed headline over dithered media with warm plate wash.
- Owner rules: nav = flat bar with topnav links + one quiet "assine" button (no crest, no bold brand); hero = full-bleed media canvas with overlay copy on a full-width scrim. Protocol voice: turno 03:00 / publicação 05:00 BRT; times always carry BRT.

## Evidence on Hand

- The group essay (provided by owner, quoted in full in `docs/ensaio.md`).
- Incumbent prototype (retolc.github.io/aurora-violeta) — retired, now 404.
- Live facts: the real contact email (`contato@ligaurora.com.br`), the X account (`x.com/orgaoaurora`), and a real media archive (`public/uploads`).

## Product Principles

1. Print discipline: one ink, hairline rules, no shadows/gradients/cards.
2. The site is an artifact of the collective, not advertising for it.
3. Every page is a document; simple beats clever.
4. Copy is authored at production fidelity, labeled synthetic where it stands in for real facts.

## Accessibility & Inclusion

`prefers-reduced-motion` disables marquee/filters/reveals/rotator; visible focus outlines; AA contrast (deep-purple ink on cream paper ≈15.8:1, dim ink ≈5.9:1). Auto-motion has visible stop controls (marquee pause, rotator pause).
