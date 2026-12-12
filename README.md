# Spec-driven calculator

A web calculator with four operators, standard precedence and exact decimal arithmetic, built with
TypeScript, React and Vite. Every behaviour is specified in [docs/SPEC.md](docs/SPEC.md) with an ID,
and every test names the IDs it verifies. `0.1 + 0.2` is `0.3`.

This is an MVP: the in-scope features of SPEC §1.3, covered by tests at every level and deployed.
Nice-to-haves are listed as [next steps](#limitations-out-of-scope-and-next-steps).

- **Live:** https://klimanovsky.github.io/spec-driven-calculator/ (deployed from `main` by GitHub
  Actions once the `verify` and `e2e` checks pass; NFR-24)
- **Repository and history:** https://github.com/klimanovsky/spec-driven-calculator (every
  increment is one pull request with its review record)

| Light | Dark |
|---|---|
| ![Calculator, light theme, showing 1,250 × 3.5 + 0.1 = 4,375.1](docs/screenshot-light.png) | ![Calculator, dark theme, showing 1,250 × 3.5 + 0.1 = 4,375.1](docs/screenshot-dark.png) |

## Quick start

**Without installing anything:** open the live URL.

### pnpm

Needs Node 26 and pnpm 12.29.0; details and troubleshooting in [docs/SETUP.md](docs/SETUP.md).

Install dependencies:

```sh
pnpm install --frozen-lockfile
```

Start the dev server at http://localhost:5173:

```sh
pnpm dev
```

Run the unit, property, component and golden tests with coverage:

```sh
pnpm test
```

Run all local gates (typecheck, lint, format, tests, traceability, build):

```sh
pnpm verify
```

Optional, end-to-end: install the Playwright browser once, then run the tests:

```sh
pnpm exec playwright install --with-deps chromium
```

```sh
pnpm test:e2e
```

### Docker

No Node needed.

Serve the app at http://localhost:8080:

```sh
docker compose up
```

Or on another port:

```sh
PORT=3000 docker compose up
```

Run `pnpm verify` in a container:

```sh
docker compose run --rm verify
```

## Using the calculator

- `+ − × ÷` with standard precedence: `×` and `÷` before `+` and `−`, left to right within a level.
  There are no parentheses. `2 + 3 × 4 =` gives `14`.
- Exact decimal arithmetic (decimal.js, like Java's `BigDecimal`): `+ − ×` are exact, `÷` is
  computed to 20 significant digits, and the result is rounded half-up to 12 significant digits.
- Entries hold up to 12 digits and are shown with thousands separators. Results switch to
  scientific notation at 10¹² and above or below 10⁻⁶ (`1e+12`, `1e-7`).
- While typing, the main line shows the whole expression (`0` when empty) and the secondary line
  is empty. After `=` the main line shows the result and the secondary line the expression followed
  by `=`. An error shows its message with the expression above it (FR-26).
- After a result: a digit starts over, an operator continues from the result.
- Errors: `Can't divide by zero`, and `Out of range` for `|x| ≥ 10¹⁰⁰` or `0 < |x| < 10⁻¹⁰⁰`. `C`
  resets, and `⌫` goes back to the expression.
- Theme: a Light · System · Dark switch at the top of the calculator, remembered on the device.
  System follows the operating system setting.

### Keyboard (FR-30)

| Physical key | Calculator key |
|---|---|
| `0`–`9` (main row or numeric keypad) | digit |
| `.` and `,` | `.` |
| `+` | `+` |
| `-` | `−` |
| `*`, `x`, `X` | `×` |
| `/` | `÷` |
| `Enter`, `=` | `=` |
| `Backspace` | `⌫` |
| `Escape`, `Delete` | `C` |
| `F9` | `±` (as in the Windows calculator) |

`Enter` always means `=`, even when a button has focus. `Space` still activates the focused
button. Keys pressed with `Ctrl`, `Meta` or `Alt` are left to the browser.

## Design direction

The look of the calculator was art-directed by the author. Lovable was used as a design tool, not as
a code generator.

1. **References and taste.** The author picked two public references and wrote down what to keep and
   what to leave out ([design-questionnaire.md](docs/design/design-questionnaire.md)). From the pastel
   calculator: the palette, calm contrast that is pale but not "crying", and a retro-futuristic feel.
   From the 8-bit-style page: the monospace type and the hard, pseudo-3D shadows, but only the keys,
   outlines and shadows, because the page as a whole is overloaded. The author also flagged a doubt
   up front: whether the first reference's light and dark themes meet the accessibility bar. That
   became a measured requirement, not an assumption.
2. **A written direction.** Mood (calm, tactile, retro-futuristic, playful), must-haves and
   must-avoids, a single coral accent, rounded-square keys with a thick outline, and one press
   behaviour: the key moves down by its shadow offset and the shadow disappears, with no scaling.
3. **Layout decisions.** All keys are the same size. `=` sits in the operator column, which makes
   that column continuous, and there is a deliberate empty cell between the clear key and `⌫`, so
   that a slip of the thumb does not wipe the calculation.
4. **Lovable rounds.** The brief, the fixed constraints from the SPEC and a token vocabulary went into
   one prompt ([lovable-prompt.md](docs/design/lovable-prompt.md)). Lovable returned mockups of six
   states (typing, result, error, a very long value, a pressed key, keyboard focus) in light and
   dark at 375 px. The author reviewed each round against the brief and sent corrections until the
   palette, outlines, shadows and type read as one system. A later round added the Light · System ·
   Dark switch (ADR-0011). The deliverables of both rounds are kept in
   [docs/design/lovable/](docs/design/lovable/) and
   [docs/design/lovable-with-theme-slider/](docs/design/lovable-with-theme-slider/).
5. **Only the styling crossed over.** The token values live in `src/index.css` under Tailwind v4
   `@theme`, and components use Tailwind utilities with no one-off colours. No Lovable code,
   component library or icon set was imported, and JetBrains Mono is self-hosted, with no font CDN.
   Contrast is checked by axe in both themes on every PR, not judged by eye.

## Architecture

```
 keyboard ──► keymap.toKey ─┐
                            ├─► Key ──► dispatch ──► reducer(state, key) ──► state ──► view(state) ──► React components
 buttons ──► KEYPAD_CELLS ──┘                          │
                                                       └─► evaluate ─► decimal.ts (decimal.js)
```

- **`src/domain/`** is pure TypeScript: a reducer `(state, key) → state` over a discriminated
  union (Editing, Result, Error), an evaluator, a formatter and `view(state)`, which builds every
  display string. It has no React, DOM or I/O, which lint rules enforce. It is like a plain Java domain
  package with no framework dependency (D-24, ADR-0003, ADR-0004).
- **`src/ui/`** is a thin React layer that renders `view(state)`. Buttons and the keyboard produce
  the same `Key` and call the same `dispatch` (NFR-20).
- All arithmetic goes through `decimal.ts`. Operands never become a JS `number` (ADR-0005).
- Runtime dependencies: `react`, `react-dom`, `decimal.js`. Nothing else (NFR-21).

## Testing and quality gates

| Layer | What | Where |
|---|---|---|
| Unit | domain modules, test-first | `src/domain/*.test.ts` |
| Golden | all 80 SPEC acceptance-table rows plus 13 keyboard replays, from one executable copy of the tables (`tests/golden/acceptance.json`) | `tests/golden/`, `e2e/golden.spec.ts` |
| Property | precedence against a reference oracle, `a + b − b = a`, result digit limits (fast-check) | `tests/properties/` |
| Component | React Testing Library with axe | `src/ui/*.test.tsx` |
| UI helpers | theme preference, main-line font size | `src/ui/*.test.ts` |
| Tooling | traceability, evals report, architecture lint rules | `scripts/*.test.ts`, `tests/lint/` |
| End-to-end | Playwright on Chromium, light and dark, axe at zero violations, 320 px layout | `e2e/` |

491 tests in 23 files run in `pnpm test`, plus the e2e suite. Each test title starts with the IDs it
verifies, for example `[FR-11] replaces a trailing operator`.

| Gate | Threshold | Command |
|---|---|---|
| G-1 Static checks | strict typecheck, ESLint and Prettier: zero errors, zero warnings | `pnpm typecheck` · `pnpm lint` · `pnpm format:check` |
| G-2 Tests and coverage | all pass; domain 100% lines and branches, project ≥ 90% | `pnpm test` |
| G-3 Traceability | every FR, and every NFR verified by a test, has a tagged test; no test cites an unknown ID | `pnpm trace` |
| G-5 CI | `verify` and `e2e` on every PR and push to `main`; `main` accepts only PRs with green checks; Pages deploys only after both pass | GitHub Actions |

`pnpm verify` runs G-1, G-2, G-3 and the production build, the same as the CI `verify` job.
`pnpm evals` prints the golden pass rate per requirement (a report, not a gate). G-4 (mutation
testing) is in the backlog. Details: [docs/QUALITY-GATES.md](docs/QUALITY-GATES.md).

## How AI was used

All code, tests and documents were written by **Claude Code** (Claude Opus 5.5). The author
reviewed and approved every decision, and the visual design was art-directed by the author in **Lovable** (styling only, no Lovable code;
see [Design direction](#design-direction)).

1. **Plan before code.** A requirements interview with Claude produced [docs/SPEC.md](docs/SPEC.md)
   (IDs for every requirement, decision, gate and open question), then [docs/PLAN.md](docs/PLAN.md)
   (increments, toolchain verified against current docs) and the ADRs. The author approved them at
   two review gates before any code was written.
2. **Spec-driven TDD.** Each increment: a branch, its golden rows turned red, then unit tests →
   code → refactor until green, then UI wiring and e2e. Spec changes went through the author with a
   change-log row (12 versions so far).
3. **Checking model output.** Tests came before code. Guardrails didn't rely on the model behaving:
   `CLAUDE.md` rules, permission deny rules, a Stop hook (typecheck and lint), pre-commit hooks, CI and a
   GitHub ruleset with no bypass ([ADR-0008](docs/adr/0008-guardrails-and-delivery.md)). Tool
   versions and APIs were checked against official docs, cited in commits and ADRs. Before every
   merge a read-only `code-reviewer` subagent reviewed the PR. The author accepted or rejected each
   finding, accepted ones were fixed test-first, and the record is posted on the PR. The golden
   rows also caught contradictions in the spec itself, which the author resolved (e.g. SPEC v0.6).
   The author also corrected or overrode the model's proposals, for example: the gap in
   result-derived entry found in the Increment 4 review was settled by the author (SPEC v0.5), the
   Docker path moved into Increment 0 (ADR-0009), and review finding R2 on the theme switch was
   accepted only in a narrower form (PR #20).

## Project structure

```
src/domain/     pure calculator logic (reducer, evaluate, format, view, keymap, decimal)
src/ui/         React components and hooks (App, Display, Keypad, ThemeSwitch, useKeyboard)
tests/golden/   acceptance tables as data, and the runner used by Vitest and Playwright
tests/          property tests, architecture lint test, setup and axe helper
e2e/            Playwright specs
scripts/        traceability (G-3) and evals report
docs/           SPEC, PLAN, QUALITY-GATES, SETUP, adr/, design/ (Lovable deliverables)
.claude/        agent settings, hooks and the code-reviewer subagent
.github/        CI workflow and the ruleset for main
Dockerfile, compose.yaml   Docker path
```

## Limitations, out of scope and next steps

Out of scope by design (SPEC §1.4; D-6, D-10, D-19): parentheses, percent, memory keys,
clear-entry (CE), repeating the last operation with `=`, history, free-text expressions,
scientific functions, copy and paste, and right-to-left layout or a Hebrew UI.

Next steps (nice-to-have, PLAN §7):

- Full WCAG 2.2 AA conformance, beyond the accessible names and automated axe checks of the MVP.
- End-to-end tests on Firefox and WebKit (Chromium only for now).
- Mutation testing on the domain (G-4).
- TypeScript 7, once typescript-eslint supports it.
