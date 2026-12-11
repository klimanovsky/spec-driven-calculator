# ADR-0008: Guardrails and delivery: agent rules, hooks, PR-only `main`

- **Status:** Accepted
- **Date:** 2026-12-11
- **Spec links:** D-22, D-29 (new in SPEC v0.2), G-1, G-3, G-5, NFR-24

## Context

All the code is written by an AI agent (SRC-4). Quality can't rest on the agent following instructions. It needs checks that run whatever the agent does, at the points where mistakes become expensive: end of a turn, commit, merge. Strict TDD adds a constraint: a failing test must be allowed between steps.

## Decision

Six layers, from advisory to enforcing. Details and exact config are in [QUALITY-GATES.md](../QUALITY-GATES.md).

1. **CLAUDE.md:** project rules. Context only, not enforcement ([Claude Code memory docs](https://code.claude.com/docs/en/memory)).
2. **Permissions** in `.claude/settings.json`: allow the routine commands, ask before anything that changes gates, the spec, dependencies or remote state, and deny bypasses (`--no-verify`, force push, `gh pr merge`). Precedence is deny → ask → allow ([permissions docs](https://code.claude.com/docs/en/permissions)).
3. **One Stop hook:** `typecheck` + `lint`, **no tests**, so a TDD red step can end a turn. It exits 2 to send errors back to Claude and respects `stop_hook_active` to avoid loops ([hooks docs](https://code.claude.com/docs/en/hooks)).
4. **Pre-commit** (husky + lint-staged): refuse commits on `main`; lint and format staged files; typecheck. **No tests**, for the same reason.
5. **CI on pull requests:** `verify` (G-1, G-2, G-3, build) and `e2e` (G-5 MVP scope).
6. **Ruleset on `main`:** PR required, `verify` and `e2e` must pass, squash only, no force push or deletion, **no bypass actors**, not even the owner.

Delivery: one increment = one feature branch = one PR. The author merges. The agent never merges (deny rule).

Repository: **public** on GitHub. On GitHub Free, protected branches and Pages are documented only for public repos ([plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans)). Personal data (questionnaire, raw transcript) is never committed. The first push waits for the author's explicit confirmation (D-22).

## Consequences

- Tests are enforced at the PR, not at every turn or commit. A red commit on a feature branch is allowed, and a red merge is not.
- Permissions match command text and can be worked around. Layers 5 and 6 are the real enforcement, and they run on GitHub, outside the agent's control.
- Changing a gate (thresholds, lint rules, hook, workflow, ruleset) is itself an "ask" action and shows up in the PR diff.
