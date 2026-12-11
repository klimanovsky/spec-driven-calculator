# ADR-0007: Testing: double loop with golden evals outside and unit TDD inside

- **Status:** Accepted; amended by [ADR-0010](0010-golden-evals-runner.md) (row schema, all rows up front, scope by increment, `pnpm evals`)
- **Date:** 2026-12-11
- **Spec links:** D-23, D-13, G-2, G-3, G-5, SPEC §6 (test tagging); closes Q-3 (test tools)

## Context

The SPEC gives acceptance tables (keys → main line, secondary line) for most FRs, and it requires tagged tests, high coverage and traceability. Development is test-first. The tests need to show two things: that the spec is met (outside view) and that each unit is correct (inside view).

## Decision

**Outer loop: golden evals (acceptance).**

- `tests/golden/acceptance.json` holds one entry per SPEC acceptance-table row: `{ "id": "FR-2", "keys": "2 + 3 × 4 =", "main": "14", "secondary": "2 + 3 × 4 =", "e2e": true }`. `∅` becomes `""`. The macros `T` and `S` (FR-25 table) are expanded by the key parser.
- `tests/golden/golden.test.ts` runs every row with `it.each` (like JUnit `@ParameterizedTest`): `parseKeys(keys).reduce(reduce, initialState)` → `view`. The title is `[FR-n] keys`.
- Rows with `"e2e": true` are replayed by Playwright through real buttons (and through the keyboard for FR-30 rows).
- The golden file is a **copy of the spec**. It changes only together with `docs/SPEC.md`, and Claude Code asks before editing it (QUALITY-GATES L1).
- At the start of an increment, its rows are added and fail (red). The increment is done when they pass.

**Inner loop: unit TDD.** Red → green → refactor on domain modules. Every test title starts with the IDs it verifies, e.g. `[FR-11] replaces a trailing operator`.

**Tools** (versions in [PLAN.md](../PLAN.md#2-toolchain-verified-2026-12-11)):

| Layer | Tool | Environment |
|---|---|---|
| Domain unit and golden | Vitest 5 project `domain` | `node` |
| Property-based | fast-check 4 + `@fast-check/vitest` (`test.prop`) | `node` |
| Component | Vitest 5 project `ui`, React Testing Library, user-event, jest-dom | `jsdom` |
| Component a11y | axe-core with a small helper (`color-contrast` off, since jsdom can't compute it) | `jsdom` |
| End-to-end | Playwright 1.66, Chromium, light and dark projects, `@axe-core/playwright` | real browser |
| Coverage | `@vitest/coverage-v8`, thresholds at the root | |
| Traceability | `scripts/trace.ts` (G-3) | Node |

- `vitest-axe` is **not** used: its last release is 0.1.0 from 2025-01.
- Vitest uses `test.projects`. The outdated `workspace` files and `environmentMatchGlobs` are not used.
- Coverage thresholds: global 90 for lines, branches, functions and statements, plus a `src/domain/**` glob at 100.
- Mutation testing (G-4) and Firefox/WebKit e2e are in the backlog (SPEC v0.2).

## Consequences

- The spec tables become executable as they are, so a reviewer can diff the JSON against SPEC §3.
- A red outer test can sit in the tree for a while during an increment. The Stop hook and pre-commit therefore skip tests (ADR-0008), and CI decides at the PR.
- G-3 checks that every FR has at least one tagged test, which golden rows and unit tests both count toward.
