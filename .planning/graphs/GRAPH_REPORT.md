# Graph Report - Aurora  (2026-12-13)

## Corpus Check
- 90 files · ~71,502 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 4, .woff2 4, .ico 1)

## Summary
- 615 nodes · 693 edges · 45 communities (36 shown, 9 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cd1b7caf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- index.astro
- HERMES.md
- arquivar-indicacoes.mjs
- Gazeta.astro
- Aurora Coletivo
- package.json
- deploy.yml
- fields
- Coding Conventions
- zerar-contador.yml
- Architecture
- Implementation Decisions
- Product
- Testing
- Aurora
- v1 Requirements
- Project State
- Codebase Concerns
- Testing Patterns
- Quick Task 261213-60f: Full CMS editing capacity — Summary
- steps
- Debug Session: mobile-safari-blank-render
- Development
- Aurora — window report for the documentation / re-map agent
- External Integrations
- Tasks
- Amanhecer.astro
- Plan 01-01: Derive + consolidate
- Technology Stack
- Onboarding Summary
- Phase 1 (plan 01): Derive issue numbers + consolidate editorial content
- Phase 1 (plan 02): Cleanup pass + build/visual gate
- Roadmap: Aurora
- tsconfig.json
- Surface brief — Aurora Coletivo (v2, owner-pinned 2026-12-11)
- Surface brief — Aurora Coletivo (v2, owner-pinned 2026-12-11)
- AGENTS.md
- ensaio.md
- GEMINI.md

## God Nodes (most connected - your core abstractions)
1. `getCatalogoEnsaios()` - 16 edges
2. `Architecture` - 12 edges
3. `Product` - 12 edges
4. `Coding Conventions` - 11 edges
5. `fields` - 10 edges
6. `Codebase Concerns` - 10 edges
7. `Testing Patterns` - 10 edges
8. `content` - 9 edges
9. `site` - 9 edges
10. `Debug Session: mobile-safari-blank-render` - 9 edges

## Surprising Connections (you probably didn't know these)
- `Bypassing the data layer` --references--> `getCatalogoEnsaios()`  [INFERRED]
  .planning/codebase/ARCHITECTURE.md → src/data/ensaios.js
- `Primary Request Path (build-time)` --references--> `getCatalogoEnsaios()`  [INFERRED]
  .planning/codebase/ARCHITECTURE.md → src/data/ensaios.js
- `Naming Conventions` --references--> `slugifyEdicao()`  [INFERRED]
  .planning/codebase/STRUCTURE.md → src/data/ensaios.js
- `Key Abstractions` --references--> `initChrome()`  [INFERRED]
  .planning/codebase/ARCHITECTURE.md → src/layouts/Gazeta.astro
- `Un-guarded element listeners under view transitions` --references--> `initChrome()`  [INFERRED]
  .planning/codebase/ARCHITECTURE.md → src/layouts/Gazeta.astro

## Import Cycles
- None detected.

## Communities (45 total, 9 thin omitted)

### Community 0 - "index.astro"
Cohesion: 0.06
Nodes (35): Entry Points, Key Abstractions, Frameworks, Codebase Structure, Directory Layout, Directory Purposes, Key File Locations, Naming Conventions (+27 more)

### Community 1 - "HERMES.md"
Cohesion: 0.05
Nodes (38): Anti-Patterns, Architectural Constraints, Architecture, Code Style, Comments, Component Responsibilities, Configuration, Constraints (+30 more)

### Community 2 - "arquivar-indicacoes.mjs"
Cohesion: 0.05
Nodes (26): name, on, push, schedule, workflow_dispatch, permissions, contents, branches (+18 more)

### Community 3 - "Gazeta.astro"
Cohesion: 0.07
Nodes (20): Naming Patterns, Un-guarded element listeners under view transitions, Quick Task 261213-8je — Summary: Dark Mode Noturno, atualizado, initChrome(), initRot(), show(), tick() (+12 more)

### Community 4 - "Aurora Coletivo"
Cohesion: 0.07
Nodes (27): Config files, Configuration, Defaults, Environment variables, Per-environment overrides, Required vs optional, Build pipeline, Deployment (+19 more)

### Community 5 - "package.json"
Cohesion: 0.07
Nodes (28): dependencies, astro@^7.5.0, @astrojs/rss@^4.0.20, fast-xml-parser@^4.5.7, sanitize-html@^2.18.2, engines, node, name (+20 more)

### Community 6 - "deploy.yml"
Cohesion: 0.06
Nodes (32): runs-on, steps, concurrency, cancel-in-progress, group, environment, needs, runs-on (+24 more)

### Community 7 - "fields"
Cohesion: 0.08
Nodes (30): actions, confirm, label, name, workflow, button, message, title (+22 more)

### Community 8 - "Coding Conventions"
Cohesion: 0.08
Nodes (23): Architectural constraints, Architecture, Build-time request path, CMS content flow (config-only today), Component diagram, Data flow, Directory structure rationale, Key abstractions (+15 more)

### Community 9 - "zerar-contador.yml"
Cohesion: 0.11
Nodes (18): ABACUS_TOKEN, payload, jobs, zerar, name, on, workflow_dispatch, description (+10 more)

### Community 10 - "Architecture"
Cohesion: 0.11
Nodes (18): Absolute internal URLs, Anti-Patterns, Architectural Constraints, Architecture, Bypassing the data layer, CMS editing flow, Component Responsibilities, Cross-Cutting Concerns (+10 more)

### Community 11 - "Implementation Decisions"
Cohesion: 0.11
Nodes (17): Claude's Discretion, Contact email (HYG-02), Dead code & assets (HYG-04), Decided autonomously, Deferred Ideas, Editorial arrays (HYG-03), Established Patterns, Existing Code Insights (+9 more)

### Community 12 - "Product"
Cohesion: 0.15
Nodes (12): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product (+4 more)

### Community 13 - "Testing"
Cohesion: 0.17
Nodes (12): 1. Build after every change, 2. Manual + visual review, 3. Data-swap invariants (manual but critical), CI integration, Coverage requirements, Related docs, Running tests, Test framework + setup (+4 more)

### Community 14 - "Aurora"
Cohesion: 0.17
Nodes (11): Active, Aurora, Constraints, Context, Core Value, Evolution, Key Decisions, Out of Scope (+3 more)

### Community 15 - "v1 Requirements"
Cohesion: 0.17
Nodes (11): Channels, Content, Editorial Operations, Hygiene, Out of Scope, Requirements: Aurora, Traceability, UI (constraint) (+3 more)

### Community 16 - "Project State"
Cohesion: 0.17
Nodes (11): Accumulated Context, Blockers/Concerns, Current Position, Decisions, Deferred Items, Pending Todos, Performance Metrics, Project Reference (+3 more)

### Community 17 - "Codebase Concerns"
Cohesion: 0.18
Nodes (10): Codebase Concerns, Dependencies at Risk, Fragile Areas, Known Bugs, Missing Critical Features, Performance Bottlenecks, Scaling Limits, Security Considerations (+2 more)

### Community 18 - "Testing Patterns"
Cohesion: 0.18
Nodes (10): Common Patterns, Coverage, Fixtures and Factories, Mocking, Test File Organization, Test Framework, Test Structure, Test Types (+2 more)

### Community 19 - "Quick Task 261213-60f: Full CMS editing capacity — Summary"
Cohesion: 0.18
Nodes (10): Deferred Issues, Deviations from Plan, Known Stubs, O que foi construído, Quick Task 261213-60f: Full CMS editing capacity — Summary, Self-Check, Self-Check: PASSED, Task 1 — Semente de dados + rewire do site.js (commit 98356d7) (+2 more)

### Community 20 - "steps"
Cohesion: 0.20
Nodes (10): runs-on, steps, jobs, arquivar, name, run, uses, with (+2 more)

### Community 21 - "Debug Session: mobile-safari-blank-render"
Cohesion: 0.20
Nodes (9): Current Focus, Debug Session: mobile-safari-blank-render, Eliminated, Evidence, Key discriminator (evidence, gathered by orchestrator), Resolution, Specialist Review, Symptoms (+1 more)

### Community 22 - "Development"
Cohesion: 0.22
Nodes (9): Branch conventions, Build commands, Code style, Content command (not an npm script), Dev server, Development, Local setup, PR process (+1 more)

### Community 23 - "Aurora — window report for the documentation / re-map agent"
Cohesion: 0.22
Nodes (8): 0. Facts to trust (independently verified), 1. Change log by feature area (128 commits), 2. Refs, stash, untracked, 3. Staleness inventory, 4. Gap list for the next agent (priority order), 5. Suggested GSD sequence for the remap, Aurora — window report for the documentation / re-map agent, Mobile fix (verified live, byte-level)

### Community 24 - "External Integrations"
Cohesion: 0.22
Nodes (8): APIs & External Services, Authentication & Identity, CI/CD & Deployment, Data Storage, Environment Configuration, External Integrations, Monitoring & Observability, Webhooks & Callbacks

### Community 25 - "Tasks"
Cohesion: 0.22
Nodes (8): Done when, Plan 01-02: Cleanup + gate, T1 — HYG-04: dead code & assets, T2 — HYG-05: X stamp, T3 — HYG-06: project metadata, T4 — UI-01 gate, Tasks, Verification (automated)

### Community 26 - "Amanhecer.astro"
Cohesion: 0.39
Nodes (8): iniciar(), atualizarEstado(), desenhar(), podeRodar(), mix(), quadro(), ruido(), suave()

### Community 27 - "Plan 01-01: Derive + consolidate"
Cohesion: 0.25
Nodes (7): Done when, Plan 01-01: Derive + consolidate, T1 — HYG-01: derive issue numbers (3 sites), T2 — HYG-02: contact page renders `site.email`, T3 — HYG-03: move editorial arrays into `src/data/site.js`, Tasks, Verification (automated)

### Community 28 - "Technology Stack"
Cohesion: 0.29
Nodes (6): Configuration, Key Dependencies, Languages, Platform Requirements, Runtime, Technology Stack

### Community 29 - "Onboarding Summary"
Cohesion: 0.29
Nodes (6): Codebase Context, Content Data Spot-Check, Docs Context, Onboarding Summary, Project State, Recommended Next Step

### Community 30 - "Phase 1 (plan 01): Derive issue numbers + consolidate editorial content"
Cohesion: 0.29
Nodes (6): Accomplishments, Decisions Made, Deviations from Plan, Files Created/Modified, Next Phase Readiness, Phase 1 (plan 01): Derive issue numbers + consolidate editorial content

### Community 31 - "Phase 1 (plan 02): Cleanup pass + build/visual gate"
Cohesion: 0.29
Nodes (6): Accomplishments, Decisions Made, Deviations from Plan, Files Created/Modified, Next Phase Readiness, Phase 1 (plan 02): Cleanup pass + build/visual gate

### Community 32 - "Roadmap: Aurora"
Cohesion: 0.29
Nodes (6): Dropped (2026-12-13), Overview, Phases, Progress, Reality check (what is shipped at a439090), Roadmap: Aurora

### Community 33 - "tsconfig.json"
Cohesion: 0.40
Nodes (4): astro/tsconfigs/strict, exclude, extends, include

### Community 34 - "Surface brief — Aurora Coletivo (v2, owner-pinned 2026-12-11)"
Cohesion: 0.50
Nodes (3): Constraints, Direction (owner-pinned, binding), Surface brief — Aurora Coletivo (v2, owner-pinned 2026-12-11)

### Community 35 - "Surface brief — Aurora Coletivo (v2, owner-pinned 2026-12-11)"
Cohesion: 0.50
Nodes (3): Constraints, Direction (owner-pinned, binding), Surface brief — Aurora Coletivo (v2, owner-pinned 2026-12-11)

## Knowledge Gaps
- **1 isolated node(s):** `astro/tsconfigs/strict`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 413 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `fmt()` connect `Coding Conventions` to `index.astro`?**
  _High betweenness centrality (0.150) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `getCatalogoEnsaios()` (e.g. with `Bypassing the data layer` and `Key Abstractions`) actually correct?**
  _`getCatalogoEnsaios()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `astro/tsconfigs/strict` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.astro` be split into smaller, more focused modules?**
  _Cohesion score 0.059227921734531994 - nodes in this community are weakly interconnected._
- **Why does `Architecture` connect `Coding Conventions` to `Aurora Coletivo`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Should `HERMES.md` be split into smaller, more focused modules?**
  _Cohesion score 0.05128205128205128 - nodes in this community are weakly interconnected._
- **Should `arquivar-indicacoes.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._