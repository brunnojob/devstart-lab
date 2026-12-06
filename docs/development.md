# Development notes

DevStart Lab is a static TypeScript application built with Vite. The learning
content lives in `src/data/`; filtering, progress storage, Git commands and
translation helpers live in `src/lib/`. `src/ui/page.ts` contains the page
markup, while `src/main.ts` connects the controls and renders dynamic content.

## Local checks

Use Node.js 22.12+ and Python 3. The CI workflow runs on Node.js 24.

```sh
npm ci --ignore-scripts
npm run typecheck
npm test
npm run test:security
npm run build
npm run preview
```

The build checks TypeScript, bundles the application, applies the Content
Security Policy and checks HTML and asset budgets. The main application has a
150 KiB gzip budget; the complete site has a 50 MiB budget.

The CI workflow also runs `scripts/test-app-browser.mjs` in Chromium. It covers
language and theme switching, progress persistence, Git command validation,
imports, mobile overflow and unavailable browser storage.

## Catalog build

The Pages workflow generates the separate project catalog before building the
site. A local `npm run build` builds the learning application without fetching
or compiling catalog sources. See [proofs/README.md](../proofs/README.md) for the
catalog data and execution records.

## Execution evidence

The [catalog](https://brunnojob.github.io/devstart-lab/proofs/) contains snapshots for 60 repositories and 59 execution reports. Each report links to its source commit and original GitHub Actions run. Reports demonstrate the recorded scenarios, not every possible input or physical hardware operation.

The full Pages workflow runs `python3 scripts/build-proofs.py`, compiles six original C programs to WebAssembly and checks their scenarios. JavaScript demonstrations use source files from recorded commits. It then verifies generated links, runs Chromium tests for the application and demos, and deploys only after the checks pass. A plain local `npm run build` builds the learning application; it does not fetch or compile all external demo sources.

WebAssembly demos run in a worker with a parent-controlled eight-second timeout, a 128 MiB linear-memory cap, a 64 KiB input limit and a 128 KiB captured-output limit. These limits do not describe total browser memory. Demos do not connect to industrial equipment. The game demonstration uses fictional credits only.


## Security and privacy

Source code is public under the MIT license. Browser JavaScript and WebAssembly are downloadable; minification is an optimization, not encryption. Progress and exported JSON are unencrypted and must not contain sensitive information. HTTPS protects transport on the published site.

The published HTML allows local scripts and the resources needed by each page. WebAssembly compilation is enabled only on WebAssembly demo pages; JavaScript string evaluation and inline scripts remain blocked. Google Fonts requests go to Google. An explicit evidence-status lookup goes to GitHub. Read [SECURITY.md](../SECURITY.md) for scope, limitations and vulnerability reporting.

GitHub Pages is a static host with usage limits. This architecture avoids a per-visitor backend and database bottleneck, but it does not promise unlimited traffic, zero vulnerabilities or guaranteed availability.


## Development troubleshooting

These checks follow the diagnostic suggestions in [discussion #149](https://github.com/brunnojob/devstart-lab/discussions/149)
and [discussion #184](https://github.com/brunnojob/devstart-lab/discussions/184).
Neither report includes a failing reproduction, so they do not establish a root cause.

### Styles missing in production

This application uses plain CSS, not Tailwind. `src/main.ts` imports
`src/styles.css`; Vite emits the stylesheet and links it from `dist/index.html`.
There is no Tailwind content scan, purge or configuration to fix in this project.
Do not add Tailwind directives to the existing stylesheet to troubleshoot it.

Run `npm run build`, then `npm run preview` and open the printed URL with the
`/devstart-lab/` path. In the browser Network panel, check that the stylesheet
linked from the HTML returns 200 with CSS content. Inspect the affected element's
computed style to distinguish an absent rule from a rule overridden by the cascade.
The Chromium check verifies that production CSS loads and applies to rendered cards.
If a deployed page requests an old hashed asset, reload with the browser cache
disabled and compare against the current `dist/index.html`.

For a separate Tailwind project, include the installed major version, CSS entry,
source-scanning configuration, a missing class and a minimal reproduction in the
report. Tailwind v3 and v4 configuration should not be mixed.

### Vite and Docker Compose

Run `docker compose up` from the repository root and open
`http://localhost:5173/devstart-lab/`. The container listens on all container
interfaces while the published port is restricted to host loopback. Dependencies
are installed with `npm ci --ignore-scripts` in a named volume so host dependencies
do not replace Linux packages. Restart the service after changing the lockfile.
Stop it with `docker compose down`.

Port 5173 is fixed: an occupied port causes an explicit error instead of Vite
silently switching to a port Docker has not published. Stop the conflicting
process before restarting. Keep the browser on the same port for HMR.
If edits on a Windows/WSL bind mount are not detected, set `VITE_USE_POLLING=true`
in the repository's ignored `.env` file and recreate the service with
`docker compose up --force-recreate`. Polling costs more CPU, so it is opt-in.

For errors, collect `docker compose logs dev`, browser console/overlay output,
`docker compose exec dev npm ls vite`, the URL and reproduction steps. For local
Node.js use, run `npm ls vite`. Stop Vite and run `npm ci --ignore-scripts` to
restore dependencies and clear its dependency cache, then restart.

The production CSP is applied during `npm run build`; do not serve `dist` as a
substitute for the Vite development entry or loosen the production CSP to enable
HMR. This app has no framework plugin, custom alias or backend proxy. Add such
configuration only when a reproduction shows it is necessary.
