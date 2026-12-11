# Setup: native install

How to run the calculator and its quality gates on your own machine, without Docker or the dev
container. Versions follow [PLAN.md §2](PLAN.md#2-toolchain-verified-2026-12-11) and
[ADR-0002](adr/0002-toolchain.md).

## 1. Prerequisites

| Tool | Version | Check |
|---|---|---|
| Node.js | 26 (Active LTS), pinned in `.nvmrc` and `engines` | `node -v` → `v26.x` |
| pnpm | 12.29.0, pinned in `package.json` `packageManager` | `pnpm -v` → `12.29.0` |
| Git | any recent version | `git --version` |

**Node 26.** Use a version manager that reads `.nvmrc` (e.g. `nvm install && nvm use`, or
`fnm use`), or the installer from [nodejs.org](https://nodejs.org/).

**pnpm 12.** Either of the methods on [pnpm.io/installation](https://pnpm.io/installation):

```sh
npm install -g pnpm@12.29.0       # with the npm that ships with Node
# or the standalone installer described on pnpm.io/installation
```

Corepack is not used (ADR-0002).

## 2. Install

```sh
git clone <repository-url> calculator
cd calculator
pnpm install                       # installs dependencies and the git hooks (husky)
pnpm exec playwright install --with-deps chromium   # only needed for the e2e suite
```

`pnpm install` uses the committed `pnpm-lock.yaml`; CI runs it frozen. On Linux,
`--with-deps` installs Chromium's system libraries and may ask for `sudo`.

## 3. Commands

| Task | Command | Notes |
|---|---|---|
| Dev server | `pnpm dev` | http://localhost:5173 |
| All local gates (= CI `verify`) | `pnpm verify` | typecheck, lint, format check, tests with coverage, traceability, build |
| Unit, golden and component tests | `pnpm test` | with coverage thresholds (G-2) |
| Inner TDD loop | `pnpm exec vitest --project domain` | watch mode |
| End-to-end | `pnpm test:e2e` | builds, serves on http://localhost:4173, Chromium light and dark |
| Production build | `pnpm build` | output in `dist/` |
| Preview the build | `pnpm preview` | http://localhost:4173 |

## 4. Docker instead

If you'd rather not install Node, see the Docker path (NFR-23): `docker compose up` serves the
production build on http://localhost:8080. Set `PORT` to change the host port, e.g.
`PORT=3000 docker compose up`. `docker compose run --rm verify` runs `pnpm verify` in a container.

## 5. Troubleshooting

- **`ERR_PNPM_IGNORED_BUILDS`.** pnpm 12 blocks dependency install scripts unless they are listed
  under `allowBuilds` in `pnpm-workspace.yaml`. No current dependency needs one. If a new
  dependency does, the change goes through review (ADR-0002).
- **"commits on main are not allowed".** The pre-commit hook refuses commits on `main`. Create a
  branch first (`git switch -c feat/NN-slug`), see [PLAN.md §4](PLAN.md#4-workflow-for-every-increment).
- **Line endings on Windows.** `.gitattributes` forces LF. If files show as modified right after
  cloning, run `git add --renormalize .` once.
- **Port in use.** Vite's dev server picks the next free port. The e2e server uses
  `--strictPort 4173` and fails instead; stop whatever is using 4173.
