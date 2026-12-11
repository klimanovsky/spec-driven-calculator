# ADR-0010: Golden evals: every case up front, one runner at two levels, scoped by increment

- **Status:** Accepted (design choices approved by the author on 2026-12-11)
- **Date:** 2026-12-11
- **Spec links:** D-23, D-24, G-2, G-3, G-5, FR-1 … FR-32, NFR-2, NFR-3, SPEC §6 (test tagging)
- **Amends:** [ADR-0007](0007-testing-double-loop.md) (golden file schema, when rows are added, how the e2e rows run)

## Context

The author asked for golden evals drafted from every SPEC acceptance table at once, one runner used at two levels (Vitest against the reducer, Playwright against the UI), the property invariants with fast-check, and a `pnpm evals` command that prints the pass rate per SPEC id while the evals are still red.

ADR-0007 already defines the golden file (`tests/golden/acceptance.json`), and G-3 reads it. ADR-0007 also adds an increment's rows at the start of that increment. If all rows were added now and run in the gates, `verify` and `e2e` would stay red until Increment 8 and block every PR.

The author decided, when asked on 2026-12-11:

1. Keep the JSON file and extend it (not a second `evals/golden.yaml`): one copy of the SPEC tables, no YAML dependency, G-3 unchanged.
2. `pnpm evals` is a report, not a gate. The gates run only the cases of started increments.
3. FRs without an acceptance table are covered by tagging existing rows with several IDs, plus FR-30 keyboard replays of existing rows. FR-31 and FR-32 get no golden case. No expected value is invented.
4. The property invariants are the three that SPEC §3 names (FR-2, FR-3, FR-28). SPEC §4 is the NFRs and names none.

## Decision

**Golden file.** `tests/golden/acceptance.json` holds every SPEC §3 acceptance-table row (80) and 13 FR-30 keyboard cases. A row is:

```json
{ "case": "FR-2/01", "id": "FR-2", "also": ["FR-1", "FR-13", "FR-29"], "increment": 3,
  "keys": "2 + 3 × 4 =", "main": "14", "secondary": "2 + 3 × 4 =", "e2e": true }
```

- `case` is unique, `<id>/<NN>`. `id` is the FR whose table the row comes from; G-3 counts it (`goldenIds` in `scripts/trace.ts`, unchanged).
- `also` lists other FRs the row verifies. `pnpm evals` reports them; G-3 does not count them, so those FRs still need their own tagged unit tests.
- `increment` is the PLAN §5 increment whose code makes the row pass, taken from the "Golden rows" notes in PLAN §5. A row that needs a key from a later increment gets the later one (e.g. `0.5 ± ⌫ +`, an FR-8 row, is increment 5).
- `secondary` is present only where the SPEC table has that column (`∅` → `""`). The two "(9 factors)"/"(8 factors)" cells of the FR-25 table describe rather than state a value, so those rows assert the main line only.
- `input: "keyboard"` marks an FR-30 case. Its keys are `KeyboardEvent.key` names (`tests/golden/physicalKeys.ts`) and its expected display is copied from the SPEC row it replays. Keyboard cases run at the UI level only.

**One runner, two drivers.** `tests/golden/runner.ts` parses a case, presses its keys through a `Driver` and returns the lines the case asserts. It's a port interface with two adapters, like a Java test template:

| Level | Driver | Runs in | Presses | Reads |
|---|---|---|---|---|
| reducer | `tests/golden/reducerDriver.ts`: `reduce` from `initialState`, then `view` | Vitest `domain` (`golden.cases.test.ts`) | `Key`s | `view(state)` |
| ui | `uiDriver` in `e2e/golden.spec.ts` | Playwright on the production build | buttons by their NFR-2 accessible name, or physical keys | `data-testid="display-main"` and `data-testid="display-secondary"` |

The test ids are the display contract the UI must meet from Increment 1. They're used because the main line's role changes from `status` to `alert` in the Error state (NFR-3) and the secondary line has no role. A missing button or display element fails the case at once with a clear message.

**Scope.** `GOLDEN_SCOPE` selects the cases, read by Vitest through `import.meta.env` and by Playwright through `process.env`:

- `active` (default, used by `pnpm test`, `pnpm verify` and `pnpm test:e2e`): cases whose increment is In progress or Done in PLAN §5, which is the same rule G-3 uses. The UI level replays only `e2e: true` rows (one per SPEC table, plus all keyboard cases), as ADR-0007 specifies.
- `all` (set by `pnpm evals`): every case and every invariant.

Cases outside the scope are not registered at all. Nothing uses `.skip`. Starting an increment (setting it In progress) turns its rows on, red, which replaces "copy the rows into the JSON" as step 1 of the double loop.

**Property invariants** (`tests/properties/invariants.test.ts`, `@fast-check/vitest`), driven as key sequences through the reducer driver and each scoped by its increment:

| Invariant | SPEC | Increment |
|---|---|---|
| The result equals a reference evaluation (× ÷ before + −, ÷ to 20 digits, final 12, range check) | FR-2 | 3 |
| `a + b − b = a` for typed `a`, `b` | FR-3 | 3 |
| A result never has more than 12 significant digits | FR-28 | 3 |
| The notation matches the range of the reference result | FR-28 | 6 |

The reference evaluator (`tests/properties/oracle.ts`) writes the SPEC semantics with exact BigInt rationals: no floats, and not decimal.js, so the oracle shares no code with the product. Its own tests reproduce values from the SPEC tables. Generated operands obey FR-7 (at most 12 digits). Divisors are non-zero.

**`pnpm evals`** (`scripts/evals.ts`) runs the reducer level and the invariants in Vitest and the UI level in Playwright (Chromium, light), with `GOLDEN_SCOPE=all` and JSON reporters (raw reports in `reports/evals/`, git-ignored). It prints one row per FR from the SPEC with pass/total per level (Reducer, Property, UI) and a pass rate. A test counts under every FR its title cites. FRs with no case show "no cases". It exits 0 when cases fail and 1 only when a runner writes no report.

**Domain skeleton.** The reducer driver needs `initialState`, `reduce` and `view` (ADR-0004), so this change adds them in their smallest tested form: an empty Editing state that shows `0` (FR-26), `AC` returning the initial state (FR-19), and every other key leaving the state unchanged until its increment. Increment 1 replaces them.

## Consequences

- The whole SPEC is executable from day one, and `pnpm evals` shows progress per FR across increments.
- The gates stay green between increments, and each increment's rows still go red first when it starts.
- Some rows pass vacuously on the skeleton because their expected main line is `0` (e.g. `0 0`, `⌫`, `=`), and so does the significant-digits invariant (a constant `0` has no excess digits). The report counts them as passing, which is accurate.
- `also` tags are not counted by G-3, so FR-1, FR-10, FR-19, FR-26 and FR-29 need their own tagged unit tests in their increments. FR-31 and FR-32 are covered by the Increment 7 component tests, not by golden cases.
- A UI that doesn't expose the two display test ids fails every UI case.
