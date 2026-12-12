# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro (user's answer — same stack as the incumbent `website aurora` repo), deployed to GitHub Pages at `retolc.github.io/aurora-violeta`.

## Users

Primary: readers of Brazilian art/literature — writers, students, curators, curious outsiders — arriving from links (Instagram, Substack shares, word of mouth). They are deciding in under a minute: what is this collective, what does it publish, do I subscribe. Secondary: people who already read the Substack and want to know who is behind it.

## Product Purpose

The institutional site of Aurora Coletivo — an anonymous, digital-first experimentalist, arqueo-futurist art collective (no physical identity, no "sede"). Exactly three pages: **home** (the manifesto/identity surface), **publicações** (a simple wrapper around the group's Substack posts, readable in-site), **contato** (email only, simple and clean). Success = a visitor understands the collective's temperament and leaves knowing where to subscribe.

## Positioning

A publication-as-institution, not a portfolio: the site behaves like a printed bulletin/ledger of a working editorial collective (ata, arquivo, horário de fechar), not like a startup landing page. Single-ink print discipline at Remilia's craft bar, in violet.

## Operating Context

GitHub Pages static deploy (base path `/aurora-violeta`). Publications page wraps a Substack — the real Substack does not exist yet, so the build ships a clearly-labeled placeholder endpoint the owner swaps later. All present site copy is sample/fictional and replaceable.

## Capabilities and Constraints

- Exactly 3 pages: home, publicações, contato. "Maintain everything simple."
- Contact page = email only. No form, no social embeds, nothing excessive.
- Publications = simple wrapper for Substack posts (no custom CMS).
- Portuguese (BR) only. No language switcher.
- Images: stock/footage or generated (threejs) — samples, replaceable.

## Brand Commitments

- Owner round 2026-12-11 (binding): the collective is ANONYMOUS and DIGITAL-FIRST — no physical Rio identity, no "sede", no printed-gazette props. Copy voice: cold, digital, technical, cryptic; never corporate, never poetic-marketing, never sales copy. Banned words: "prancha", "gazeta" (print framing), "cavaleiros do sol" and other ornamental phrases. Publications readable IN-SITE (details reader), Substack stays the subscription channel. References = owner round 2026-12-12: Pessoa, Camões, Marinetti, Jünger, Deleuze, Nietzsche (exactly these six, in this order; Oswald, Cioran, Mattoso dropped).
- Structure follows the owner's preview model ( Downloads `Aurora — prévia_com_indicações_da_semana.html`): bordered hairline cells, pinned 10-line ticker, rotator, emblem-spin, 1-bit dither — single-ink print discipline. World model (owner-bound): cream paper ground `#fff8f7`, single deep-purple ink `#200069`, amber `#ffb703` as the ONLY highlight fill (destaque chips, selected tab, aria-current, brand sun), coral `#ff6b4a` + green `#2fbf71` as micro-accents on hairlines/protocol dot. Display font Archivo Black, body Arimo. Header = flat full-width top bar (56px, gradient hairline underneath), burger hidden on desktop / returned ≤680px; hero = skewed headline over dithered media with warm plate wash.
- Owner rules: nav = flat bar with topnav links + one quiet "assine" button (no crest, no bold brand); hero = full-bleed media canvas with overlay copy on a full-width scrim. Protocol voice: turno 03:00 / publicação 05:00 BRT; times always carry BRT.

## Evidence on Hand

- The group essay (provided by owner, quoted in full in `docs/ensaio.md`).
- Inspiration dossier with full Remilia readout: `../website aurora/inspiration/` (notes, screenshots, source CSS).
- Incumbent site (sample copy only): retolc.github.io/aurora-violeta.
- Absences: no real Substack, no real email/address/photo archive → all such content is authored sample, labeled replaceable.

## Product Principles

1. Print discipline: one ink, hairline rules, no shadows/gradients/cards.
2. The site is an artifact of the collective, not advertising for it.
3. Every page is a document; simple beats clever.
4. Copy is authored at production fidelity, labeled synthetic where it stands in for real facts.

## Accessibility & Inclusion

`prefers-reduced-motion` disables marquee/filters/reveals/rotator; visible focus outlines; AA contrast (deep-purple ink on cream paper ≈15.8:1, dim ink ≈5.9:1). Auto-motion has visible stop controls (marquee pause, rotator pause).
