# CLAUDE.md

A web calculator (four operators, standard precedence, exact decimals) built with TypeScript, React and Vite for an AI-assisted development exam. **The process is graded as much as the code:** decisions, iterations and verification must be visible in the conversation and traceable to spec IDs.

Read before working:

- `docs/SPEC.md`: requirements (FR/NFR), decisions (D), gates (G). The source of truth. Read the sections you need, not the whole file.
- `docs/PLAN.md`: increments, workflow, definition of done, toolchain versions.
- `docs/QUALITY-GATES.md`: guardrail layers and gate config.
- `docs/adr/`: why things are the way they are.

## Source of truth

- The SPEC wins. If code, tests or this file disagree with it, stop and ask.
- IDs (`FR-n`, `NFR-n`, `D-n`, `G-n`, `Q-n`) are never reused or renumbered.
- Never change an acceptance value to make a test pass. `tests/golden/acceptance.json` is an executable copy of the SPEC tables and changes only together with the SPEC.
- SPEC changes need the author's approval and a change-log row. Propose them; don't make them on your own.
- A gap or ambiguity in the SPEC goes to the author as a question with a recommendation. Don't resolve it silently in code.

## Workflow

- One increment = one feature branch (`feat/NN-slug`) = one PR. Never commit or push to `main`: pre-commit and pre-push refuse, deny rules block it, and the GitHub ruleset (`.github/rulesets/main.json`) accepts changes only through a PR whose `verify` and `e2e` checks are green.
- A PR is merged (squash, by the author) only after CI is green.
- Double loop (PLAN §4):
  1. Set the increment In progress in PLAN §5. Its golden rows (already in `acceptance.json`, ADR-0010) now run and fail (red).
  2. Inner TDD: one failing unit test → minimal code → refactor. Repeat until the golden rows pass.
  3. UI wiring with a component test, then the e2e rows.
  4. `pnpm verify` green → push (ask first) → PR.
  5. Before every merge: run the `code-reviewer` subagent (`.claude/agents/code-reviewer.md`) on the PR. Present each finding (R1, R2, …) to the author, who accepts or rejects it. Fix the accepted ones test-first, then post the findings and the decisions to the PR with `gh pr comment`.
- Test titles start with the IDs they verify: `[FR-11] replaces a trailing operator`. Acceptance tables become `it.each`.
- Commits: Conventional Commits citing IDs, e.g. `feat(domain): [FR-5] replace leading zero`.
- A failing test at the end of a turn is fine during TDD. Type errors and lint errors are not (the Stop hook enforces this).

## Commands (pnpm only, never npm or npx)

| Task | Command |
|---|---|
| Install | `pnpm install` |
| Dev server | `pnpm dev` |
| Inner loop | `pnpm exec vitest --project domain` |
| Static checks | `pnpm typecheck` · `pnpm lint` · `pnpm format:check` (`pnpm format` to fix) |
| Unit, component, golden + coverage | `pnpm test` |
| Traceability (G-3) | `pnpm trace` |
| Golden evals report: pass rate per FR, every case at both levels (not a gate) | `pnpm evals` |
| All local gates (= CI `verify`) | `pnpm verify` |
| End-to-end | `pnpm test:e2e` |
| Production build | `pnpm build` |

## Architecture rules

- `src/domain/` is pure TypeScript: no React, no DOM, no `window`/`document`, no I/O. The UI depends on the domain, never the reverse.
- One input path: buttons and keyboard both produce a `Key` and call the same `dispatch` (NFR-20).
- All arithmetic goes through `src/domain/decimal.ts` (decimal.js). Operands never become a JS `number`. No `Number()`, `parseFloat` or float maths in the domain.
- Display strings are built only in `format.ts`/`view.ts`. Components render `view(state)`.
- No `eval`, `new Function` or dynamic code. No network calls (NFR-15, NFR-16).
- Runtime dependencies: `react`, `react-dom`, `decimal.js`. Nothing else (NFR-21).

## TypeScript and React conventions

- `strict`. No `any`, no non-null `!`, no `as` casts except at a parsing boundary, with a comment.
- Model alternatives as discriminated unions. A `switch` over them lists every case and has no `default`: `@typescript-eslint/switch-exhaustiveness-check` and `noImplicitReturns` reject a missing case at compile time (like a Java 21 `switch` over a sealed type), and no unreachable line blocks 100% domain coverage (ADR-0004, amended).
- `readonly` data. Reducers return new objects.
- Named exports. Function components only. No `forwardRef` (React 19: `ref` is a prop), no `<Context.Provider>`.
- Tailwind v4 utilities that map to the SPEC tokens (`bg-key`, `text-accent`). No raw palette classes, no inline colors.

## Tooling and versions

- Versions are pinned in ADR-0002 and PLAN §2. Before adding or upgrading a dependency, or changing a tool config, check the **current official docs** (not memory). Put the URL in the commit message or ADR.
- TypeScript stays on 6.0.x until typescript-eslint supports 7.
- Avoid APIs flagged as outdated in PLAN §2 (e.g. Vitest `workspace`, Vite `esbuild` options, Tailwind v3 config, `.eslintrc`).

## Guardrails (never, without the author's explicit approval)

- Bypass hooks (`--no-verify`), or force-push, reset or rewrite pushed history.
- Weaken a gate: lower coverage thresholds, relax lint or tsconfig rules, add `eslint-disable`, `@ts-ignore`, `@ts-expect-error`, `.skip` or `.only`, or exclude files from checks.
- Edit gate files: `.claude/`, `.github/`, `.husky/`, `eslint.config.*`, `vitest.config.*`, `playwright.config.*`, `tsconfig*.json`, `scripts/trace.ts`, `tests/golden/`.
- Add or remove dependencies.
- Push, open a PR or call the GitHub API. Exception: the review record from workflow step 5 (`gh pr comment`), once the author has decided on every finding. **Never merge a PR**: the author merges.
- Commit personal data: the questionnaire, a raw transcript, local paths, emails.

## Collaboration

- The author is a senior JVM engineer. Explain non-obvious TypeScript or React idioms in one line, with a Java analogy where one fits.
- In replies, say what was decided, why, and how it was checked (test output, gate results, doc URL). Report failures as they are.
- Ask when a decision belongs to the author (scope, spec meaning, visibility, anything outward-facing). Otherwise choose the conventional option and say so.

## Definition of done (per increment)

1. The increment's golden rows pass, and every new test is tagged with its IDs.
2. `pnpm verify` is green, and the e2e rows pass in light and dark with zero axe violations.
3. No gate was weakened. Gate-file changes are called out in the PR description.
4. Any SPEC change has a change-log row. Open questions are raised, not guessed.
5. The code-reviewer ran on the PR, the author decided on every finding, accepted findings are fixed test-first, and the review record is posted as a PR comment.
6. CI is green on the PR. The author merges.
