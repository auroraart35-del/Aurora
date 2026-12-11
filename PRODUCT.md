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

- Owner round 2026-12-11 (binding): the collective is ANONYMOUS and DIGITAL-FIRST — no physical Rio identity, no "sede", no printed-gazette props. Copy voice: cold, digital, technical, cryptic; never corporate, never poetic-marketing, never sales copy. Banned words: "prancha", "gazeta" (print framing), "cavaleiros do sol" and other ornamental phrases. Publications readable IN-SITE (details reader), Substack stays the subscription channel. References = Camões, Pessoa + fringe/Nietzschean (Nietzsche, Deleuze, Cioran, Mattoso).
- Structure stays 1:1 with remilia.org's system (bordered hairline cells, 12px bold grotesque, single ink, print-wobble filter, pinned ticker, rotator, emblem-spin, 1-bit dither) — but the register is nocturnal: ground `#211354`, ink `#edebe7`, electric violet accent/borders `#643AFC`, band fills `#4427AB` (owner's violet theme; red-on-cream tested and rejected as "print gazette").
- Owner rules: nav = pill (burger + brand + one quiet button; no crest, no bold brand); hero = full-bleed media canvas with overlay copy on a full-width scrim.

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
