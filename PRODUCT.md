# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro (user's answer — same stack as the incumbent `website aurora` repo), deployed to GitHub Pages at `retolc.github.io/aurora-coletivo`.

## Users

Primary: readers of Brazilian art/literature — writers, students, curators, curious outsiders — arriving from links (Instagram, Substack shares, word of mouth). They are deciding in under a minute: what is this collective, what does it publish, do I subscribe. Secondary: people who already read the Substack and want to know who is behind it.

## Product Purpose

The institutional site of Aurora Coletivo — "revista noturna do Rio de Janeiro," an experimentalist, arqueo-futurist art collective. Exactly three pages: **home** (the manifesto/identity surface), **publicações** (a simple wrapper around the group's Substack posts), **contato** (email only, simple and clean). Success = a visitor understands the collective's temperament and leaves knowing where to subscribe.

## Positioning

A publication-as-institution, not a portfolio: the site behaves like a printed bulletin/ledger of a working editorial collective (ata, arquivo, horário de fechar), not like a startup landing page. Single-ink print discipline at Remilia's craft bar, in violet.

## Operating Context

GitHub Pages static deploy (base path `/aurora-coletivo`). Publications page embeds/wraps a Substack — the real Substack does not exist yet, so the build ships a clearly-labeled placeholder endpoint the owner swaps later. All present site copy is sample/fictional and replaceable.

## Capabilities and Constraints

- Exactly 3 pages: home, publicações, contato. "Maintain everything simple."
- Contact page = email only. No form, no social embeds, nothing excessive.
- Publications = simple wrapper for Substack posts (no custom CMS).
- Portuguese (BR) only. No language switcher.
- Images: stock/footage or generated (threejs) — samples, replaceable.

## Brand Commitments

- Reference sites pin the craft bar: remilia.org (primary aesthetic inspiration: single ink, bordered grid, print texture, marquee, institutional voice), cult.inc (secondary).
- Owner rules (2026-12-10): nav = pill (burger + brand + one quiet button; no crest, no bold brand); hero = full-bleed media canvas, overlay copy on full-width scrim.
- Palette authority: the owner's violet theme (dossier `inspiration/collor pallet.jpeg`): deep ground `#211354`, ink/accent `#643AFC`, ramp `#5431D4` `#4427AB` `#341E82`; paper `#edebe7` (never full white) for day-edition surfaces.
- Group temperament (from the owner's essay): nocturnal, luso-archaist, anti-techno-optimist — "só o amor explosivo entre os opostos ... pode vir a Aurora."

## Evidence on Hand

- The group essay (provided by owner, quoted in full in `docs/ensaio.md`).
- Inspiration dossier with full Remilia readout: `../website aurora/inspiration/` (notes, screenshots, source CSS).
- Incumbent site (sample copy only): retolc.github.io/aurora-coletivo.
- Absences: no real Substack, no real email/address/photo archive → all such content is authored sample, labeled replaceable.

## Product Principles

1. Print discipline: one ink, hairline rules, no shadows/gradients/cards.
2. The site is an artifact of the collective, not advertising for it.
3. Every page is a document; simple beats clever.
4. Copy is authored at production fidelity, labeled synthetic where it stands in for real facts.

## Accessibility & Inclusion

`prefers-reduced-motion` disables marquee/filters/reveals; visible focus outlines; AA contrast (violet ink on paper, paper on indigo ground).
