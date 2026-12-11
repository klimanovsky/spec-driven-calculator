# ADR-0003: Layered architecture: pure TypeScript domain, thin React UI, no backend

- **Status:** Accepted
- **Date:** 2026-12-11
- **Spec links:** D-24, NFR-15, NFR-16, NFR-20, NFR-21

## Context

Nearly all the behavior in the SPEC (FR-1 … FR-29) is a state machine plus arithmetic and formatting. Only FR-30 … FR-32 and the NFRs on accessibility and layout concern the browser. Logic inside React components would be hard to test in isolation and hard to trace back to FR IDs.

## Decision

Two layers with one dependency direction, **ui → domain**:

```
src/
├── domain/          pure TypeScript: no React, no DOM, no I/O
│   ├── keys.ts      Key union (the calculator's input alphabet)
│   ├── state.ts     State union: Editing | Result | Error
│   ├── reducer.ts   reduce(state, key) → state
│   ├── entry.ts     number-entry rules (FR-5 … FR-9)
│   ├── evaluate.ts  precedence, division, rounding, range (FR-2 … FR-4, FR-23, FR-24)
│   ├── format.ts    grouping, fixed/scientific notation, symbols (FR-27 … FR-29)
│   ├── decimal.ts   the only module that imports decimal.js (ADR-0005)
│   ├── view.ts      view(state) → display model
│   └── keymap.ts    physical key → Key | null (FR-30, FR-32), plain data in, no DOM types
├── ui/              React: App, Display, Keypad, useKeyboard
├── main.tsx         bootstrap
└── index.css        Tailwind and design tokens (ADR-0006)
```

- **Domain purity** is enforced by ESLint `no-restricted-imports` on `src/domain/**` (no `react`, `react-dom` or `../ui`) plus `no-restricted-globals` (no `window`, `document`). In Java terms, a domain package that imports no Spring or Servlet classes.
- **One input path (NFR-20).** Buttons and the keyboard both produce a `Key` and call the same `dispatch`.
- **No backend, no network (NFR-16).** Static files only. No `fetch` in `src/`, enforced by lint and checked by an e2e test.
- **No dynamic code (NFR-15).** `no-eval`, `no-implied-eval` and `no-new-func` are errors. Expressions are evaluated by `evaluate.ts`.
- **Runtime dependencies (NFR-21):** `react`, `react-dom`, `decimal.js`. Everything else is a dev dependency.

## Consequences

- About 90% of the tests run in Node with no DOM, which is fast and can reach 100% coverage (G-2).
- Golden evals (ADR-0007) drive `reduce` and `view` directly, with no browser.
- The UI layer stays small enough to cover with component tests and a thin e2e suite.
