<!-- generated-by: gsd-doc-writer -->
# Deployment

**Project:** Aurora · **Date:** 2026-12-12

Aurora Coletivo is a pure Astro static site deployed **exclusively to GitHub Pages** through the GitHub Actions workflow `.github/workflows/deploy.yml`. There is no server, no runtime, and no manual deploy step: pushing to `main` (or a scheduled run) rebuilds the site and publishes the `dist/` output. For how the build-time data flow works end-to-end, see [ARCHITECTURE.md](./ARCHITECTURE.md); for local development and the build commands used in CI, see [DEVELOPMENT.md](./DEVELOPMENT.md).

## Deployment targets

| Target | Config | Notes |
| :--- | :--- | :--- |
| GitHub Pages (project site) | `.github/workflows/deploy.yml` | Served from the `main` branch of `origin` (`https://github.com/auroraart35-del/Aurora.git`) under the base path `/Aurora/`. <!-- VERIFY: live site URL https://auroraart35-del.github.io/Aurora/ — inferred from the git remote and base path; the live Pages deployment is not verifiable from the repo contents alone --> |

Supporting configuration:

- `astro.config.mjs` — sets Astro's `base` from `ASTRO_BASE` (default `/Aurora/`). The base path is mandatory for the Pages project site; every internal link is built from `import.meta.env.BASE_URL`.
- `.github/workflows/deploy.yml` — the only CI/CD pipeline; also the only place the deploy is configured.

No other deployment targets exist: there is no `Dockerfile`, `docker-compose.yml`, `vercel.json`, `netlify.toml`, `fly.toml`, `railway.json`, or `serverless.yml` in the repository, and no manual/second host is referenced anywhere.

## Build pipeline

Single workflow, `Deploy to GitHub Pages` (`.github/workflows/deploy.yml`), two jobs: `build` → `deploy`.

**Triggers:**

- Push to `main`
- Manual run (`workflow_dispatch`)
- Schedule: cron `17 */6 * * *` — every 6 hours, which re-polls the Substack feed on a timer (a scheduled run with no new posts produces no new commit and simply redeploys identical content)

**Workflow-level settings:**

- `permissions`: `contents: write`, `pages: write`, `id-token: write` (the `contents: write` grant lets the bot commit the refreshed feed back to the repo; `pages`/`id-token` are required by the Pages deploy action)
- `concurrency`: group `pages`, `cancel-in-progress: false` — overlapping runs queue instead of cancelling each other

**`build` job steps (in order):**

1. `actions/checkout@v4`
2. `actions/setup-node@v4` with `node-version: 22` (the repo requires Node `>=22.23.4` via `package.json` → `engines`)
3. Install dependencies: `npm ci`
4. **Substack feed refresh:** `node scripts/substack.mjs` — fetches `https://orgaoaurora.substack.com/feed` (with a CORS-proxy fallback), sanitizes the post HTML, and merges new items into `src/data/substack.json`. On total failure it emits a `::warning::` annotation and exits `0`, so a broken feed never blocks a deploy; the site keeps its previously committed texts.
5. **Commit new texts:** if `src/data/substack.json` changed, the workflow commits it to `main` as `github-actions[bot]` (`substack: textos novos`) and pushes, using the implicit `GITHUB_TOKEN`.
6. **Build:** `npm run build` (`astro build` → static output in `dist/`) with `ASTRO_BASE: /Aurora/` set in the step's `env:` block.
7. `actions/upload-pages-artifact@v3` uploads `dist/`.

**`deploy` job:**

- `needs: build`; runs `actions/deploy-pages@v4` against the `github-pages` environment, publishing the uploaded artifact. The environment URL is taken from the deployment output (`steps.deployment.outputs.page_url`).

There are no lint, test, or format steps in CI (no such tooling is configured in the repo either).

## Environment setup

The production build needs **no secrets and no environment configuration beyond what CI already sets**:

- `ASTRO_BASE` — optional; CI passes `/Aurora/` explicitly in the Build step, and `astro.config.mjs` defaults to the same value. It is the only variable the build reads (see [CONFIGURATION.md](./CONFIGURATION.md)).
- `GITHUB_TOKEN` — provided implicitly by GitHub Actions from the workflow's `permissions` block; never set manually.
- **No `.env` files exist** in the repository (`.gitignore` reserves `.env` / `.env.production` patterns), and there is **no secret-manager configuration in-repo** — no API keys, tokens, or credentials are read by the site or its scripts. The Substack RSS feed is public and unauthenticated.

If you ever add secret-dependent steps, GitHub Actions repository/environment secrets would be the mechanism; nothing of the sort is configured today. <!-- VERIFY: any future secret-manager values (none exist in-repo today) -->

## Rollback procedure

The workflow contains no rollback commands, so rollback is done through git and the same pipeline:

1. **Revert the offending commit** on `main` (e.g. `git revert <sha>`, or revert `src/data/substack.json` to a known-good revision) and push. The push-to-`main` trigger redeploys the reverted state automatically.
2. **Or re-run a previous successful workflow** from the Actions tab (`workflow_dispatch` re-runs the latest commit; for an older commit, use "Re-run jobs" on that run) to republish the artifact that run produced.
3. GitHub Pages keeps deployment history per environment; the `github-pages` environment's deployment list shows which artifact is live. <!-- VERIFY: GitHub Pages deployment history retention for this repository -->

Note: since the build job can push a `substack: textos novos` commit itself, rolling back feed content means reverting `src/data/substack.json` — the next scheduled run (every 6 hours) will re-fetch and may re-introduce newer posts, so revert the feed only if the upstream feed itself is the problem.

## Monitoring

**No monitoring or analytics dependencies exist** — the site has no error tracking (no Sentry), no APM (no Datadog/New Relic/OpenTelemetry), and no analytics scripts of any kind.

Observability is limited to:

- **GitHub Actions run logs** — the workflow run log is the primary signal for deploy health (install, feed refresh, build, deploy steps).
- **Workflow annotations** — `scripts/substack.mjs` signals feed-fetch failure via a `::warning::` annotation rather than failing the build, so a red-free run can still carry a feed warning.
- **GitHub Pages deployment status** — the `deploy` job's `github-pages` environment records each deployment and its URL.

<!-- VERIFY: GitHub Actions run history / Pages deployment dashboard URLs are account- and repository-specific; not verifiable from the repo -->
