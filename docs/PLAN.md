# Calculator: delivery plan

| Field | Value |
|---|---|
| Status | Gate G2 (plan approved; implementation starts with Increment 0) |
| Date | 2026-12-11 |
| Inputs | [SPEC.md](SPEC.md) v0.2, [QUALITY-GATES.md](QUALITY-GATES.md), [ADRs](adr/README.md) |

## 1. Decisions made at G2

| Topic | Decision | Record |
|---|---|---|
| Package manager | **pnpm 12** instead of npm | D-20 (amended), [ADR-0002](adr/0002-toolchain.md) |
| Architecture | Pure TS domain (reducer, evaluator, formatter) plus thin React UI, no backend | D-24, [ADR-0003](adr/0003-layered-architecture.md), [ADR-0004](adr/0004-domain-model-reducer.md) |
| Decimal library | decimal.js behind one adapter | D-2, Q-2 closed, [ADR-0005](adr/0005-decimal-arithmetic.md) |
| Styling | Tailwind CSS v4, CSS-first | D-28 (new), [ADR-0006](adr/0006-styling-tailwind.md) |
| Testing | Double loop: golden evals outside, unit TDD inside | D-23, [ADR-0007](adr/0007-testing-double-loop.md) |
| Guardrails and delivery | Six layers; PR-only `main`; public repo | D-29 (new), [ADR-0008](adr/0008-guardrails-and-delivery.md), [QUALITY-GATES.md](QUALITY-GATES.md) |
| Scope | Mutation testing (G-4) and Firefox/WebKit e2e move to the [backlog](#7-backlog-nice-to-have) | SPEC v0.2 |
| Scope (after Increment 4, 2026-12-12) | Accessibility beyond accessible names and the axe gate moves to the backlog; visual design comes from Lovable, styling only | SPEC v0.5, D-13 (amended), D-30 |

## 2. Toolchain (verified 2026-12-11)

Versions come from the npm registry (`npm view <pkg> version peerDependencies engines`) and the official docs linked. Re-check them before Increment 0 if more than a week has passed.

| Tool | Version | Source | Compatibility / outdated-API flags |
|---|---|---|---|
| Node.js | **26.x** (26.15.0 "Lithium", Active LTS since 2026-10-28) | [nodejs.org/dist/index.json](https://nodejs.org/dist/index.json), [Node release schedule](https://github.com/nodejs/Release) | `.nvmrc` = `26`; `engines.node` = `^26`. Node 24 entered maintenance on 2026-10-20 |
| pnpm | **12.29.0** | [pnpm.io/installation](https://pnpm.io/installation), registry | `packageManager: "pnpm@12.29.0"`. No Corepack ([pnpm CI docs](https://pnpm.io/continuous-integration)). CI: `pnpm/setup` v3.1.2 pinned by SHA. **Author's local pnpm is 10.29.3: run `npm i -g pnpm@12` first.** To verify in Inc 0: dependency build-script policy |
| Vite | **8.4.2** | [vite.dev/guide](https://vite.dev/guide/), [migration](https://vite.dev/guide/migration) | Node 20.19+/22.12+. Rolldown and Oxc. **Deprecated, don't use:** `esbuild`, `build.rollupOptions`, `optimizeDeps.esbuildOptions`, `transformWithEsbuild` |
| @vitejs/plugin-react | 6.3.1 | registry | peer `vite ^8` |
| React, React DOM | **19.3.1** | [react.dev/versions](https://react.dev/versions) | **Avoid** `forwardRef` (ref is a prop) and `<Context.Provider>` ([React 19 post](https://react.dev/blog/2024/12/05/react-19)). No Create React App |
| Tailwind CSS, @tailwindcss/vite | **4.3.5** | [Tailwind + Vite guide](https://tailwindcss.com/docs/installation/using-vite), registry | Plugin peer `vite ^5.2 \|\| ^6 \|\| ^7 \|\| ^8`, **compatible with Vite 8**. **Outdated (v3):** `tailwind.config.js`, PostCSS/autoprefixer, `@tailwind base` |
| TypeScript | **6.0.3** (not 7.0.2) | registry, [typescript-eslint dependency versions](https://typescript-eslint.io/users/dependency-versions), [TS 7.0 announcement](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) | **Flag:** npm `latest` is 7.0.2, but typescript-eslint supports `<6.1.0` and TS 7 has no API. **Deprecated in 6.0:** `baseUrl`, `moduleResolution: node`, `target: es5`, `downlevelIteration` |
| ESLint | 10.16.0 | [Migrate to v10](https://eslint.org/docs/latest/use/migrate-to-10.0.0) | **`.eslintrc` removed**; flat config only. `/* eslint-env */` is an error |
| typescript-eslint | 8.75.0 | [typed linting](https://typescript-eslint.io/getting-started/typed-linting) | `strictTypeChecked`, `parserOptions.projectService: true` |
| Prettier | 3.10.2 | registry | |
| Vitest, @vitest/coverage-v8 | **5.1.2** | [guide](https://vitest.dev/guide/), [migration](https://vitest.dev/guide/migration), [projects](https://vitest.dev/guide/projects), [coverage](https://vitest.dev/config/coverage) | Node ≥ 22.12, Vite ≥ 6.4. `test.projects`, root-level coverage, `coverage.include`. **Outdated:** `workspace` files, `environmentMatchGlobs`, `test.sequential`, top-level `bench`, `coverage.all` (undocumented). `clearMocks` now defaults to `true` |
| jsdom | 31.2.0 | registry | |
| React Testing Library, user-event, jest-dom | 16.3.3, 14.6.15, 8.0.0 | registry | RTL peer React `^18 \|\| ^19` |
| fast-check | **4.11.0** | [v4.fast-check.dev](https://v4.fast-check.dev/) | **Flag:** fast-check.dev shows **5.x preview** docs; use the v4 docs |
| @fast-check/vitest | 0.6.2 | [README](https://github.com/dubzzz/fast-check/tree/main/packages/vitest) | Supports Vitest `^4.1 \|\| ^5` |
| Playwright | **1.66.0** | [intro](https://playwright.dev/docs/intro), [webServer](https://playwright.dev/docs/test-webserver), [emulation](https://playwright.dev/docs/emulation#color-scheme-and-media), [CI](https://playwright.dev/docs/ci-intro) | Node 22/24/26. **Deprecated:** `webServer.port` (use `url`). CI: `install --with-deps` |
| @axe-core/playwright, axe-core | 4.14.1 | [accessibility testing](https://playwright.dev/docs/accessibility-testing), registry | Component tests use axe-core directly. **Flag:** `vitest-axe` 0.1.0 (last release 2025-01) is stale and not used |
| decimal.js | 10.6.0 | [docs](https://mikemcl.github.io/decimal.js/) | Precision in significant digits, `ROUND_HALF_UP` (ADR-0005) |
| husky, lint-staged | 9.1.7, 17.7.0 | registry | husky installs from the root `prepare` script |
| GitHub Actions | checkout@v7, upload-artifact@v5, configure-pages@v6, upload-pages-artifact@v5, deploy-pages@v5 (re-checked 2026-12-12 against the tags; docs.github.com still shows v5/v4/v4) | [checkout](https://github.com/actions/checkout), [Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [Playwright CI](https://playwright.dev/docs/ci-intro) | **Flag:** docs.github.com and pnpm.io examples still show `checkout@v6`; the README is at v7 |
| Claude Code | — | [hooks](https://code.claude.com/docs/en/hooks), [permissions](https://code.claude.com/docs/en/permissions), [memory](https://code.claude.com/docs/en/memory), [commands](https://code.claude.com/docs/en/commands) | Stop hook, deny → ask → allow, CLAUDE.md under 200 lines, `/export [filename]` (Q-1) |

## 3. Architecture (summary)

```
 keyboard ──► keymap.toKey ──┐
                              ├──► dispatch(Key) ──► reduce(state, key) ──► state ──► view(state) ──► Display
 buttons  ──► Key ───────────┘          (React useReducer)          (pure domain)         (pure)       (React)
```

- `src/domain/` is pure TypeScript and has no React or DOM. Lint enforces this (NFR-20). The domain is a state machine over discriminated unions (SPEC §3.9), exact decimal arithmetic through `decimal.ts`, and formatting in `format.ts`/`view.ts`.
- `src/ui/` renders `view(state)` and turns input into `Key`s. It holds no calculator logic.
- No backend and no network. The output is a static build served by Vite preview (e2e), Docker or GitHub Pages.

Details: [ADR-0003](adr/0003-layered-architecture.md), [ADR-0004](adr/0004-domain-model-reducer.md).

## 4. Workflow for every increment

**Branching.** One increment = one branch (`feat/NN-slug`, `chore/…`, `docs/…`) = one PR to `main`. The PR title cites the spec IDs. The author squash-merges after CI is green. The agent never merges.

**Double loop.**

```
 ┌─ OUTER (golden evals, acceptance) ───────────────────────────────────────────┐
 │ 1. Set the increment In progress (PLAN §5): its rows in acceptance.json now  │
 │    run in pnpm test and are RED (all rows exist since ADR-0010)              │
 │  ┌─ INNER (unit TDD) ─────────────────────────────────────────────┐          │
 │  │ 2. red: one small failing unit test, titled [FR-n] …           │ repeat   │
 │  │ 3. green: the minimal domain code                              │ until    │
 │  │ 4. refactor: tests still green; Stop hook keeps types and lint │ outer is │
 │  │    clean                                                       │ green    │
 │  └────────────────────────────────────────────────────────────────┘          │
 │ 5. UI wiring + component test (RTL, user-event, axe helper)                  │
 │ 6. e2e: golden rows marked "e2e": true replay in Playwright (light and dark) │
 │    `pnpm evals` (any time): pass rate per FR over every case and invariant   │
 │ 7. pnpm verify green → push → PR → CI green → author merges                  │
 └──────────────────────────────────────────────────────────────────────────────┘
```

**Commits.** Conventional Commits citing IDs, e.g. `feat(domain): [FR-11] replace trailing operator`. Small commits on the branch. Red commits are allowed on the branch (pre-commit runs no tests), but the branch must be green before the PR is ready for review.

**Definition of done (every increment).**

- [ ] The increment's golden rows pass; every new test title starts with its IDs.
- [ ] `pnpm verify` is green locally (G-1, G-2 thresholds, G-3, build).
- [ ] The e2e rows for the increment pass in both color schemes with zero axe violations.
- [ ] No gate was weakened. Any gate file change is called out in the PR description.
- [ ] Spec gaps found while working are raised with the author, not decided silently. Any SPEC change gets a change-log row.
- [ ] CI is green and the author has merged.

## 5. Increments

| # | Branch | Goal | Spec IDs | Status |
|---|---|---|---|---|
| 0 | `chore/00-bootstrap` | Repo, toolchain, gates, walking skeleton, Docker path | D-20, D-21, D-29, G-1, G-2, G-3, G-5, NFR-15, NFR-19, NFR-20, NFR-22, NFR-23; Q-6 | Done |
| 1 | `feat/01-number-entry` | Type a number and see it formatted | FR-5, FR-6, FR-7, FR-26 (Editing), FR-27; NFR-2 (digits, point) | Done |
| 2 | `feat/02-add-subtract` | `+`, `−`, `=` with exact decimals | FR-1 (+ −), FR-3 (+ −), FR-8, FR-10, FR-11, FR-12, FR-13, FR-14, FR-26 (Result), FR-28 (fixed); NFR-2 (operators) | Done |
| 3 | `feat/03-multiply-divide` | `×`, `÷`, precedence, rounding | FR-1, FR-2, FR-3 (÷), FR-4 | Done |
| 4 | `feat/04-after-result` | Continue or restart after `=` | FR-15, FR-16, FR-17 (D-26) | Done |
| 5 | `feat/05-sign-clear-backspace` | `±`, `AC`, `⌫` | FR-9, FR-18, FR-19, FR-20, FR-21, FR-22; NFR-2 (function keys) | Done |
| 6 | `feat/06-errors-and-ranges` | Division by zero, range, scientific notation | FR-23, FR-24, FR-25, FR-26 (Error), FR-28 (scientific) | Done |
| 7 | `feat/07-keyboard` | Physical keyboard | FR-30, FR-31, FR-32; NFR-20 (same path test) | Done |
| 8 | `feat/08-lovable-styling` | Apply the Lovable styling and layout (SPEC v0.5, v0.7) | D-30, NFR-12, NFR-17 (Chromium), NFR-18, NFR-26 | Done |
| 9 | `feat/09-docker` | Docker path: done in Increment 0 (author, 2026-12-11) | — | Done |
| 10 | `feat/10-pages-deploy` | Live URL | NFR-24 (D-22) | Done |
| 11 | `docs/11-submission` | README; submission decisions (SPEC v0.12) | DL-1 … DL-4, NFR-25, NFR-14; Q-7, Q-8 | In progress |
| 12 | `feat/12-c-key` | Show the clear key as `C` (SPEC v0.9) | FR-15, FR-19, FR-25, FR-30, NFR-2, D-10, D-12, D-30 | Done |
| 13 | `feat/13-theme-switch` | Light · System · Dark theme switch, remembered (SPEC v0.10) | NFR-11, NFR-27, D-31 | Done |

### Increment 0: bootstrap (`chore/00-bootstrap`)

1. **Prerequisite (author):** `npm i -g pnpm@12`; confirm `pnpm -v` shows 12.x.
2. **On `main`, direct and once:** `.gitignore`, `docs/`, `CLAUDE.md` → bootstrap commit.
3. **Author confirms**, then: create the public GitHub repo, push `main`, set the repo to squash-only merges, apply the ruleset (`.github/rulesets/main.json`, [QUALITY-GATES §7](QUALITY-GATES.md#7-l5-ruleset-on-main)). Stop and ask if the API refuses.
4. **Branch `chore/00-bootstrap`** (PR #1, the first change under the ruleset):
   - `package.json` (`packageManager`, `engines`, scripts per ADR-0002), `.nvmrc`, `pnpm-lock.yaml`, `tsconfig*.json`.
   - Vite 8 + React 19 + Tailwind 4: a minimal `App` showing `0`. Created from the `react-ts` template in a scratch folder; only the needed files are copied.
   - ESLint flat config with the NFR-15/NFR-20/ADR-0005 import and syntax rules, and `noInlineConfig`; Prettier.
   - Vitest projects `domain` (node) and `ui` (jsdom), coverage thresholds, axe helper.
   - `tests/golden/{acceptance.json, golden.test.ts, parseKeys.ts}`: runner with an empty table, `parseKeys` covered by its own tests.
   - `scripts/trace.ts` (G-3) with its own tests. It parses SPEC IDs and statuses and scans test titles.
   - Playwright config (Chromium light/dark, `webServer.url`) with a smoke test: the page loads, shows `0`, axe finds 0 violations.
   - husky + lint-staged (L3); `.claude/settings.json` + Stop hook (L1, L2); `.github/workflows/ci.yml` (L4).
   - Check the pnpm 12 dependency build-script policy (which packages need approval to run install scripts) against pnpm docs; record it in ADR-0002.
   - **Added by the author on 2026-12-11:** the Docker path from Increment 9 (multi-stage `Dockerfile`, `compose.yaml` with a configurable host port, a `docker` CI job, [ADR-0009](adr/0009-docker-path.md), Q-6); `.gitattributes` with LF line endings; [docs/SETUP.md](SETUP.md) for a native install; a `Status` column in §5 that scopes G-3.
5. **Exit criteria:** PR #1 shows `verify` and `e2e` as required checks, both green. A test PR or local commit on `main` is refused. The Stop hook blocks on a deliberate type error, then is reverted.

### Increments 1–8 (feature increments)

**Status column.** `Planned`, `In progress` or `Done`. `pnpm trace` (G-3) requires tagged tests only for the IDs of increments that are `In progress` or `Done`, and lists the rest as planned (author's decision, 2026-12-11; SPEC v0.3). The branch that starts an increment sets it to `In progress`; the PR that finishes it sets `Done`.

Each follows §4. The golden rows are the acceptance-table rows of the listed FRs in SPEC §3. Only additions specific to an increment are noted here.

- **1. Number entry.** First real domain modules: `keys`, `state`, `entry`, `format` (typed-entry grouping), `view`, `reducer` (digits and point only; other keys leave the state unchanged until their increment). The UI renders the full key layout from SPEC §4.2 from one `KEY_LAYOUT` table, with accessible names (NFR-2). Golden rows: FR-5, FR-6, FR-7, FR-27 tables.
- **2. Add and subtract.** `decimal.ts` adapter (ADR-0005), `evaluate` (`+ −` only), result formatting in fixed notation. Golden rows: FR-8, FR-11 (`+`/`−` rows), FR-12, FR-13, FR-14, FR-3 (`0.1 + 0.2`, `0.3 − 0.1`).
- **3. Multiply and divide.** Precedence (two-pass over tokens), `÷` to 20 significant digits, final rounding to 12. Property tests: precedence matches a reference evaluation, `a + b − b = a`, result never exceeds 12 significant digits. Golden rows: FR-2, FR-3, FR-4, FR-11 (rest).
- **4. After a result.** Result-derived operands (D-26). Golden rows: FR-15 … FR-17 rows of the §3.5 table (FR-18 rows come in 5).
- **5. Sign, clear, backspace.** Golden rows: FR-9, FR-18, the §3.6 table (FR-19 … FR-22).
- **6. Errors and ranges.** Error state, scientific notation, range check after rounding. The live region and `role="alert"` of NFR-3 are in the backlog since SPEC v0.5. Golden rows: the §3.7 table (with the `T`/`S` macros) and the FR-28 table.
- **7. Keyboard.** `keymap.toKey` (pure, table-driven test per FR-30 row), the `useKeyboard` hook (FR-31 Enter, FR-32 modifiers and `preventDefault`). A component test proves that buttons and keys dispatch the same `Key` (NFR-20). e2e: a keyboard-only run of selected golden rows.
- **8. Lovable styling (SPEC v0.5, v0.7).** The Lovable design (`docs/design/lovable/`) is applied: the §4.2 key layout in `KEY_LAYOUT`, token values in `src/index.css` and Tailwind utilities on the named tokens (D-28, D-30). JetBrains Mono is self-hosted as font files, with no font dependency. No Lovable code, components or dependencies (NFR-21). Behavior, accessible names and the display strings of `view(state)` stay as they are; `view` gains `activeOperator` for NFR-26 (ADR-0004), with a component test for `aria-pressed`. The main-line font size (2.5 → 1.5 rem by length) is a pure, unit-tested function, not computed inline in the component. e2e: 320 px with no horizontal scroll and the main line shrinking then wrapping (NFR-12), axe still at zero violations in both schemes (NFR-8, so the colors must pass its contrast check), Chromium (NFR-17 MVP part). Unit benchmark for NFR-18 (1,000 keys under 16 ms) as an ordinary timed test.

### Increments 9–11 (running and packaging)

- **9. Docker.** Moved into Increment 0 at the author's request. Q-6 answered in [ADR-0009](adr/0009-docker-path.md): build on `ghcr.io/pnpm/pnpm`, serve with `nginx/nginx-unprivileged`. The `docker` CI job builds both images, runs `pnpm verify` in the container and serves the app (NFR-23).
- **10. GitHub Pages.** `deploy` job in `ci.yml`: `needs: [verify, e2e]`, only on push to `main`. `base` comes from `VITE_BASE` set in CI only (`/<repo>/`), so local and Docker builds keep `/`. The README gets the live URL (NFR-24). **Prerequisite (author, before the merge; review R1):** Settings → Pages → Source = **GitHub Actions**. That setting creates the `github-pages` environment; without it `configure-pages` fails and `main` goes red. **Closing step (review R4):** after the first green `deploy` run, a small docs PR proposes the SPEC change-log row for D-22 → Accepted (citing the run) and sets this increment to `Done`.
- **11. Submission.** README per SPEC §7.2, with a short "How AI was used" and a link to the GitHub repository. The README lists the full key map of FR-30, including `F9` for `±` (D-14; Increment 7 review R3). Author's decisions (SPEC v0.12): Q-7, no `.git/` in the ZIP; Q-8, `TRANSCRIPT.txt` is never committed and the README does not point into it; no packaging script: the author takes GitHub's ZIP of `main` and adds the transcript, the questionnaire and a cover letter (NFR-25 by inspection). Work through the §7.4 checklist.

## 6. Coverage of the spec by increment

| Spec item | Increment |
|---|---|
| FR-1 … FR-4 | 2, 3 |
| FR-5 … FR-9 | 1, 2 (FR-8), 5 (FR-9) |
| FR-10 … FR-14 | 2 |
| FR-15 … FR-18 | 4, 5 (FR-18) |
| FR-19 … FR-22 | 5 |
| FR-23 … FR-25 | 6 |
| FR-26 … FR-29 | 1, 2, 6 |
| FR-30 … FR-32 | 7 |
| NFR-1 … NFR-13 | 1 (NFR-2), 0 and every UI PR (NFR-8, NFR-11), 8 (NFR-12, D-30); NFR-1, NFR-3 … NFR-7 in the backlog, NFR-9, NFR-10, NFR-13 superseded (SPEC v0.5) |
| NFR-14 | 11 (inspection) |
| NFR-15, NFR-19, NFR-20 | 0 (lint rules), 7 (NFR-20 test) |
| NFR-16 … NFR-18 | 8 |
| NFR-21 | every PR (`pnpm add` is an ask action); inspection in 11 |
| NFR-22 … NFR-24 | 0 (NFR-22, NFR-23), 10 |
| NFR-25 | 11 |
| NFR-26 | 8 |
| NFR-27 (and NFR-11 amended) | 13 |

## 7. Backlog (nice-to-have)

Not scheduled and not detailed. Picked up only after Increment 11, with the author's approval.

- **Mutation testing (G-4):** Stryker on `src/domain/`, score ≥ 90%.
- **Firefox and WebKit e2e:** the rest of NFR-17.
- **TypeScript 7:** move once typescript-eslint supports it.
- **Full WCAG 2.2 AA (SPEC v0.5):** NFR-1, NFR-3 (live region, `role="alert"`), NFR-4 (focus ring), NFR-5 (contrast), NFR-6 (48 px keys), NFR-7 (reduced motion), and a manual keyboard and screen-reader pass. NFR-2 and the axe gate (NFR-8) stay in the MVP.

## 8. Open questions after G2

| ID | Status | Next step |
|---|---|---|
| Q-1 | Answered: `/export [filename]` exports a session as plain text | Combining sessions: the author's step outside the repo (SPEC v0.12) |
| Q-2, Q-3, Q-4 | Closed (ADR-0005, ADR-0007, ADR-0002) | — |
| Q-5 | Answered: public repo; Pages from Actions; `base` = `/<repo>/` | Increment 10 |
| Q-6 | Answered in Increment 0 (ADR-0009) | Closed: D-21 Accepted after the `docker` CI job passed on PR #1 |
| Q-7, Q-8 | Answered (SPEC v0.12): no `.git/` in the ZIP; transcript only in the ZIP, added by the author | Increment 11 |
