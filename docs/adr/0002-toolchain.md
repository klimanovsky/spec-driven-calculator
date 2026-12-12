# ADR-0002: Toolchain: Node 26 LTS, pnpm 12, Vite 8, TypeScript 6.0, ESLint 10

- **Status:** Accepted
- **Date:** 2026-12-11
- **Spec links:** D-20 (amended in SPEC v0.2), NFR-19, NFR-22; closes Q-3 (tool part) and Q-4

## Context

The SPEC asked for a pinned Node LTS, one `verify` command (like `mvn verify`), and tool versions checked against official sources rather than taken from memory. The full version table with sources is in [PLAN.md § Toolchain](../PLAN.md#2-toolchain-verified-2026-12-11).

## Decision

| Concern | Choice | Why |
|---|---|---|
| Runtime | **Node.js 26** (Active LTS "Lithium" since 2026-10-28) | Current Active LTS per the Node release schedule. Pinned in `.nvmrc` and `engines` |
| Package manager | **pnpm 12.29.0**, pinned with `packageManager` | Author's choice: strict dependency isolation (no phantom dependencies) and frozen lockfile in CI by default. No Corepack, as pnpm's own docs advise |
| Build | **Vite 8** + `@vitejs/plugin-react` 6 | Vite is React's recommended build tool now that Create React App is deprecated |
| Language | **TypeScript 6.0.x, not 7.x** | TS 7 (the native Go port) ships no compiler API, and typescript-eslint supports `>=4.8.4 <6.1.0`. Typed lint rules need 6.0 |
| Lint | **ESLint 10**, flat config (`eslint.config.ts`, loaded by Node's type stripping with the `unstable_native_nodejs_ts_config` flag, so no `jiti`; every ESLint caller passes it, including the dev container's editor via `eslint.options`; was `.mjs` until 2026-12-12), typescript-eslint `strictTypeChecked` with `projectService` | `.eslintrc` was removed in ESLint 10 |
| Format | Prettier 3 | |

Rules for config:

- `tsconfig`: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, `moduleResolution: "bundler"`. None of the options TS 6 deprecates (`baseUrl`, `moduleResolution: node`, `target: es5`, `downlevelIteration`).
- Vite: no deprecated `esbuild`, `build.rollupOptions` or `optimizeDeps.esbuildOptions` options. Use the `oxc` and `rolldownOptions` names.
- Scripts: `typecheck`, `lint`, `format`, `format:check`, `test`, `trace`, `build`, `verify`, `test:e2e`.

## Consequences

- Reviewers need pnpm 12 (`npm i -g pnpm@12`), or they can use the Docker path (D-21). The README says so.
- The author's local pnpm (10.29.3) must be upgraded before Increment 0.
- When typescript-eslint supports TS 7, moving to it is a backlog item.
- Any version or config change is checked against official docs first, and the URL goes in the commit or ADR (CLAUDE.md rule).

## Findings in Increment 0 (2026-12-11)

- **Dependency build scripts.** pnpm 12 blocks dependency lifecycle scripts unless `allowBuilds` in `pnpm-workspace.yaml` approves them, and `strictDepBuilds` (default `true`) fails the install on any unreviewed one ([pnpm build settings](https://pnpm.io/settings/build)). The install of the approved dependencies reported no ignored builds, so `allowBuilds` is empty. A future entry is a reviewed change to `pnpm-workspace.yaml`.
- **Release age.** pnpm 12 defaults `minimumReleaseAge` to 1440 minutes ([dependency resolution](https://pnpm.io/settings/dependency-resolution)). Four pinned packages were published less than a day before installation (`@playwright/test`, `playwright`, `playwright-core` 1.66.0, `jsdom` 31.2.0), so pnpm wrote them to `minimumReleaseAgeExclude`. The entries can go once those versions are older than a day.
- **Running `scripts/trace.ts`.** Node 26 strips TypeScript types natively and stably, so the script runs with plain `node` and needs no `tsx` ([Node TypeScript docs](https://nodejs.org/api/typescript.html)). `tsconfig.node.json` sets `erasableSyntaxOnly`, `verbatimModuleSyntax` and `allowImportingTsExtensions` so that `tsc` rejects what Node can't strip.
- **Extra lint plugin.** `eslint-plugin-react-hooks` 7 (`configs.flat.recommended`) was approved by the author in Increment 0. It enforces the Rules of Hooks.
