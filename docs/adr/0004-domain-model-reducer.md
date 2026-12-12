# ADR-0004: Domain model: a pure reducer over discriminated unions, plus a view function

- **Status:** Accepted
- **Date:** 2026-12-11
- **Spec links:** D-24, D-25, SPEC §3.9 (state model)

## Context

SPEC §3.9 is a full state × key table with three states and six key groups. The display (FR-26) is a function of the state. React's `useReducer` hook expects exactly this shape: `(state, action) → state`.

## Decision

- **`Key`** is a discriminated union:
  `{ type: 'digit', digit: '0'…'9' } | { type: 'point' } | { type: 'operator', op: '+' | '−' | '×' | '÷' } | { type: 'equals' } | { type: 'sign' } | { type: 'backspace' } | { type: 'clear' }`.
- **`State`** is a discriminated union on `kind` (`'editing' | 'result' | 'error'`). Every field is `readonly` and every transition returns a new object. Java analogy: a `sealed interface State permits Editing, Result, Error` with `record` implementations.
- **Expressions** are stored as tokens with the operand text **exactly as typed** (FR-8 and FR-27 need trailing zeros kept), plus a flag for result-derived operands (FR-16, FR-20). *Amended 2026-12-12 (author's decision, Increment 4 review R1):* the flag is a discriminated union, `Operand = { kind: 'typed', text } | { kind: 'derived', value: Dec }`, read with exhaustive `switch`es. A derived operand keeps its value, so it is never re-parsed and stays atomic.
- **`reduce(state, key): State`** is total. A `switch` on `state.kind` and then on `key.type` lists every case and has no `default`. Adding a variant without handling it fails twice: `@typescript-eslint/switch-exhaustiveness-check` (with `considerDefaultExhaustiveForUnions: false`) and `noImplicitReturns` (TS2366). This is the TypeScript version of an exhaustive `switch` over a sealed type. *Amended 2026-12-11 (author's decision, Increment 2):* this replaces an `assertNever(x: never)` default, which can never run and so could never meet the 100% domain coverage gate (G-2).
- **`view(state): DisplayModel`** returns `{ main, secondary, status, activeOperator }`. It is pure, and it is the only place display strings are built (FR-26 … FR-29).
- `initialState` is a constant. `AC` returns it (FR-19).

## Consequences

- The §3.9 table maps one-to-one to `switch` branches, so a reviewer can check the code against the spec.
- The golden runner is `keys.reduce(reduce, initialState) → view`, with no mocks.
- The UI never formats numbers itself. It renders `view(state)`.
