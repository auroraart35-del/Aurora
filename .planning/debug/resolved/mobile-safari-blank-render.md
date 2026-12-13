---
slug: mobile-safari-blank-render
status: resolved
trigger: "Mobile: rendering looks strange, one part of the site loads while another doesn't. Article pages stay completely blank. Lag between each part of the site as it loads; going back to a part that already loaded sometimes re-loads it. Clicking menu -> publicacoes took ~4s. Theme dark<->light toggle is very slow on mobile."
created: 2026-12-13
updated: 2026-12-13
specialist_dispatch_enabled: true
goal: find_and_fix
---

# Debug Session: mobile-safari-blank-render

## Trigger
> Mobile: rendering looks strange, one part of the site loads while another doesn't. Article pages stay completely blank. Lag between each part of the site as it loads; going back to a part that already loaded sometimes re-loads it. Clicking menu -> publicacoes took ~4s. Theme dark<->light toggle is very slow on mobile.

## Symptoms
- expected: Site loads fully and quickly on a phone; article pages render their (server-rendered) text; navigating back does not re-fetch; theme toggle is instant.
- actual: Partial rendering ("one part loads, another doesn't"); individual article pages stay completely blank; visible lag between page regions; back navigation sometimes reloads from scratch; `publicacoes` took ~4s to open; dark<->light theme switch is very slow on mobile.
- error: none reported (no console capture from the phone).
- timeline: Current live site (ligaurora.com.br on Vercel base `/`, GH Pages mirror base `/Aurora/`). Reproduced by owner on iPhone 16 in Safari AND in Chrome on the same iPhone; a friend's Android + Chrome is fine.
- repro: iPhone 16 -> Safari -> ligaurora.com.br -> menu -> publicacoes (~4s) -> click an article -> blank. Owner directive: the website must be MOBILE FIRST.

## Key discriminator (evidence, gathered by orchestrator)
Chrome on iOS is WebKit, not Blink. "Android Chrome fine / iPhone Chrome AND iPhone Safari broken" => WebKit-specific defect, not "Safari vs Chrome".

## Current Focus
hypothesis: CONFIRMED multi-cause AND-gate H1+H2+H3 (H4 downstream of H2). Fix = (1) head is:inline WebKit guard neutralizing document.startViewTransition before the router module + `<ClientRouter fallback="swap" />`; (2) `.layer-wrap` filter disabled under (pointer: coarse)/(max-width) and footer inline filter style removed; (3) hero JPEGs delivered as resized build-time assets + lazy/width attrs, upload PNGs/JPGs >400KB downsized in place.
test: Apply fix, `npm run build`, grep built dist HTML for guard-script position vs router module + fallback meta content=swap; re-measure per-page KB; confirm filter:none rule in built CSS; confirm persist elements + astro:before/after-swap radio persistence intact.
expecting: All dist pages ship the guard script before the router module, fallback meta = swap, no referenced raster >400KB unmitigated, .layer-wrap filter off on coarse/small paths, build green.
next_action: ""
reasoning_checkpoint:
  hypothesis: "iOS WebKit (Safari + Chrome/Firefox on iPhone) renders blank/partial pages because Astro 7.5.0 ClientRouter takes the native startViewTransition path (no UA guard, router.js:5/:433) whose Safari-18 implementation swaps DOM without compositing styles (withastro/astro#15727); the 2-pass feTurbulence+feDisplacementMap filter on the full <main> (.layer-wrap) forces software rasterization of the entire article surface (slow/failed paint, slow theme toggle); and 3-3.6MB hero JPEGs per page amplify the swap/paint cost."
  confirming_evidence:
    - "router.js:5 `supportsViewTransitions = inBrowser && !!document.startViewTransition`, :433 native call, no vendor sniff (direct read)"
    - "dist HTML ships astro-view-transitions-enabled + fallback content='animate' on every page (grep, 5 pages)"
    - "gazeta.css:87 filter on .layer-wrap = main (Gazeta.astro:108), #radio-box.amp (:112), footer.foot (:136 inline style) (direct read)"
    - "dist payload: index 5.1MB (press 3044KB + 1179KB cover PNG), publicacoes 3302KB, contato 3594KB, china article ~4.1MB; img tags have no width/height/srcset/loading (measured, grep)"
  falsification_test: "If built pages on an iOS WebKit device still blank after guard+filter+payload fixes, the swap path itself (history.scrollRestoration/swap timing) is implicated — not just native VT; a partial fix leaving any single cause intact should NOT clear the owner's repro (AND-gate)."
  fix_rationale: "Addresses each confirmed cause at its mechanism: neutralizes the broken API entry condition (H1), removes whole-surface software rasterization on phone rendering paths (H2/H4), caps per-image transfer bytes with build-time resized delivery (H3) — not symptom masking."
  blind_spots: "No WebKit device on this host: owner's iPhone repro cannot be executed here; signals are static (dist grep, KB measurement, CSS rule presence). Safari 18 issue number mapping taken from orchestrator-cited issues, not independently re-read beyond titles."
  candidate_causes:
    - "code: unguarded native view-transition path in layout (Gazeta.astro ClientRouter)"
    - "code: full-main SVG turbulence filter in gazeta.css + inline filter on footer"
    - "data: multi-MB source JPEGs/PNGs emitted at original resolution, unconstrained img attrs"
    - "environment: iOS WebKit software rasterizer + Safari-18 startViewTransition defect (vendor-side)"
  and_gate: "yes — each cause independently degrades paint on iOS WebKit; removing one leaves the others (filter alone, payload alone, VT alone) sufficient to reproduce partial/blank paint and 4s lag, so all three fixed together."
tdd_checkpoint:

## Evidence
- timestamp: 2026-12-13T22:22Z — `npm run build` green, 12 pages. All article routes exist: /ensaios/* (4), /publicacoes/* (2). Build is output:"static".
- timestamp: 2026-12-13T22:22Z — article pages are server-rendered with full prose: dist/publicacoes/e-a-verdade-vos-libertara/index.html (81KB, `<div class="leitor-prosa"><p>Um povo que crê...`) and dist/ensaios/* (70-94KB) all contain the prose body. => blank page is NOT a missing-content bug.
- timestamp: 2026-12-13T22:23Z — src/styles/gazeta.css:83-88 `.layer-wrap { ... filter: url(#print-fx); }` and Gazeta.astro:108 `<main class="layer-wrap"><slot/></main>`; #radio-box.amp and footer.foot also carry `.layer-wrap`. Filter def at Gazeta.astro:58-63 = feTurbulence(0.013,1oct) + feDisplacementMap + feTurbulence(0.008,2oct) + feDisplacementMap. Reduced-motion escape hatch exists (gazeta.css:89) but there is no mobile/coarse-pointer escape.
- timestamp: 2026-12-13T22:23Z — `url(#...)` filters also on: gazeta.css:202 (.stamp), :220 (.plate img.hero-img + mix-blend-mode:screen), :332 (.inspo .face img), :494 (.lead-fig img).
- timestamp: 2026-12-13T22:24Z — payload measured from dist: index 8 imgs / 5096KB local (press.jpg 2973KB); publicacoes 2 imgs / 3227KB (metodo.jpg 3225KB) — matches owner's "~4s to open publicacoes"; contato 2 imgs / 3511KB (rio-night 3510KB); ensaios/china-schmitt-punicao 19 imgs / 4095KB. `dist/_astro` JS+CSS = 9830KB total. dist/audio = 88.9 MB of mp3 (not all loaded per page).
- timestamp: 2026-12-13T22:25Z — installed astro 7.5.0 (package-lock + require check). node_modules/astro/dist/transitions/router.js:5 `export const supportsViewTransitions = inBrowser && !!document.startViewTransition;` and :430 `if (supportsViewTransitions && !hasUAVisualTransition) { ... document.startViewTransition(...) }` — NO WebKit/Safari guard, no `navigator.vendor` sniff.
- timestamp: 2026-12-13T22:25Z — external corroboration: withastro/astro#15727 "Safari 18: View Transitions break CSS rendering" — Bug 1 root cause = supportsViewTransitions true on Safari 18, new visual state not composited => renders without styles (FOUC) and without canvas content; workaround = shadow `document.startViewTransition = undefined` before the router module loads to force the fallback path. withastro/astro#16058 = blank page snapshot on iOS Safari swipe-back (history.scrollRestoration='manual').
- timestamp: 2026-12-13T22:25Z — Gazeta.astro:52 `<ClientRouter />` with `transition:persist` on #telemetria, #radio-box, .foot-recibo, #anel (4 persist elements; #anel + #radio-box are canvas/audio/host-adjacent hosts).
- timestamp: 2026-12-13T22:52Z — re-verified H1 on installed astro 7.5.0: router.js:5 no guard, :433 native call, no vendor sniff; dist HTML of 5 sampled pages ships `astro-view-transitions-enabled` + `astro-view-transitions-fallback content="animate"` => native VT path taken on iOS.
- timestamp: 2026-12-13T22:53Z — re-verified H2: gazeta.css:83-89 filter url(#print-fx) on .layer-wrap; footer.foot carries an ADDITIONAL inline style="filter:url(#print-fx)" (Gazeta.astro:136) which beats any media-query escape; only the prefers-reduced-motion escape exists.
- timestamp: 2026-12-13T22:54Z — re-verified H3 across full dist: 10 referenced rasters >400,000 B: press 3044KB, metodo 3302KB, rio-night 3594KB (2688x1512 sources), china-17 898KB, china-16 781KB, china-14 559KB, china-2 555KB, china-15 405KB, cover 125821778 1179KB, cover 150137788 496KB; zero width/height/srcset/loading attrs on any of these img tags; article images are markdown `![](/uploads/...)` rendered plain.
- timestamp: 2026-12-13T22:55Z — toolchain: sharp 0.35.6 present in node_modules (Astro's image-service dep); scripts/optimize-images.mjs run: press 2973->229KB, metodo 3225->253KB, rio-night 3510->325KB (1600w), china-17 878->248KB, china-16 764->217KB, china-14 547->111KB, china-15 396->73KB (jpg siblings, PNGs kept), covers 1152->126KB, 485->86KB, china-2 542->320KB (1050w q74). All under the 400KB cap.
- timestamp: 2026-12-13T22:56Z — S5 plumbing check: router.js:137 reads the fallback meta; fallback="swap" resolves swap immediately (router.js:299-300 comment "For other fallback modes (e.g. 'swap'), resolve immediately — no animation needed"); transition:persist + astro:before-swap/astro:after-swap fire on the swap path, not only on native VT (swap-functions/events in @astrojs/runtime consumed by router.js imports).

## Eliminated
- hypothesis: Article content is not generated (getStaticPaths filter dropping entries) — eliminated by evidence: all article HTML exists in dist with full prose.
- hypothesis: Blink-vs-WebKit "Chrome supports X, Safari doesn't" feature gap in plain CSS — eliminated by discriminator: Chrome on iOS is WebKit and is also broken, so the defect is WebKit-wide, not a Safari-only feature absence.

## Specialist Review
specialist_hint: general (no TS/React/ios specialist skill in leaf toolset; self-review per session-manager rule)
verdict: SUGGEST_CHANGE (both improvements applied before fix)
- Confirmed idiom: is:inline guard before <ClientRouter> in <head> is the documented mitigation for withastro/astro#15727; classic inline scripts execute at parse time, i.e. before the router module's `!!document.startViewTransition` check (router.js:5). fallback="swap" valid (router.js:137, 296-300).
- Improvement applied: `navigator.vendor === 'Apple Computer, Inc.'` alone can miss Firefox iOS and iPadOS-13+ desktop-mode UA; guard additionally tests /iP(hone|od|ad)/ in UA and MacIntel+maxTouchPoints.
- Improvement applied: markdown.remarkPlugins is rejected by Astro 7 (Sätteri default processor; build error demanding legacy @astrojs/markdown-remark). Replaced with explicit raw HTML <img> tags in markdown via scripts/md-img-lazy.mjs — no new dependency.
- Pitfall checked: footer carried an inline style filter that would defeat a media-query escape — inline style removed so the CSS rule controls it; PNG->JPG siblings keep originals (no content deletion).

## Resolution
root_cause: AND-gate — iOS WebKit (Safari and Chrome/Firefox on iPhone) takes Astro 7.5.0's unguarded native startViewTransition path, whose Safari-18 implementation swaps the DOM without compositing stylesheets/canvas (withastro/astro#15727, #16058), while the .layer-wrap full-sheet feTurbulence+feDisplacementMap filter forces WebKit to software-rasterize the entire article surface (re-rasterized on every theme flip), and 0.5-3.6 MB unresized rasters per page multiply the swap+paint cost — producing partial/blank paint, ~4s navigation, reload-on-back and a multi-second theme toggle.
fix: is:inline head guard neutralizes document.startViewTransition on every Apple-WebKit browser before the router module loads, with <ClientRouter fallback="swap">; the .layer-wrap turbulence filter is disabled under (pointer: coarse),(max-width:680px) and the footer's inline filter removed (desktop texture, prefers-reduced-motion escape, theme tokens and the aurora_tema localStorage contract untouched); every referenced raster is downsized under the 400 KB cap (heroes at 1600w, heavy uploads as .jpg siblings, originals kept) with lazy/decoding/width/height added to heroes, covers and all markdown body images.
verification: S1 PASS (12/12 dist pages: guard script bytes ~1.5-1.6K precede router chunk ~1.9-2.0K; fallback meta content="swap"); S2 PASS (0 referenced rasters >400,000 B; per-page image payload index 5096->925 KB, publicacoes 3227->253 KB, contato 3594->324 KB, china 4095->1935 KB); S3 PASS (built CSS contains @media (pointer:coarse),(width<=680px){.layer-wrap{filter:none}}; base url(#print-fx), reduced-motion escape, stamps/dither rules intact; footer inline filter count 0); S4 PASS (npm run build, 12 pages, clean); S5 PASS (4 data-astro-transition-persist markers in dist/index.html; astro:before-swap/after-swap listeners + aurora_radio_state present; astro:after-swap fires unconditionally on the swap path router.js:296, persist via PERSIST_ATTR router.js:252, astro:page-load via @astrojs/runtime events.js). No WebKit device on this host: the owner's iPhone repro must be confirmed on-device.
files_changed: src/layouts/Gazeta.astro; src/styles/gazeta.css; src/pages/index.astro; src/pages/publicacoes.astro; src/pages/contato.astro; src/content/ensaios/china-schmitt-punicao.md; src/content/ensaios/meiwaku-japao-arte.md; src/content/ensaios/carta-aos-pretensiosos-desambiciosos.md; src/content/ensaios/pare-de-mentir-as-criancas.md; src/data/indicacoes.json; src/assets/img/press.jpg; src/assets/img/metodo.jpg; src/assets/img/rio-night.jpg; public/uploads/china-2.jpg; public/uploads/china-14.jpg; public/uploads/china-15.jpg; public/uploads/china-16.jpg; public/uploads/china-17.jpg; public/uploads/imagem_2026-12-12_150137788.jpg; public/uploads/imagem_2026-12-13_125821778.jpg; scripts/optimize-images.mjs; scripts/md-img-lazy.mjs
prevention: "why not caught: no build-time payload budget and no WebKit render-path check (no gate existed for this class); guard: scripts/optimize-images.mjs + scripts/md-img-lazy.mjs (re-runnable payload guards), the (pointer: coarse) filter-escape rule in gazeta.css, and the head guard script in Gazeta.astro"
guardrail_verdict: verified
