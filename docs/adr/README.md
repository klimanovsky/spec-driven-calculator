# Architecture Decision Records

Short records of the decisions that shape the code, the toolchain and the delivery process. Format and rules: [ADR-0001](0001-record-decisions-as-adrs.md).

| ADR | Title | Status | Spec links |
|---|---|---|---|
| [0001](0001-record-decisions-as-adrs.md) | Record decisions as ADRs linked to SPEC decision IDs | Accepted | §0 ID rules |
| [0002](0002-toolchain.md) | Toolchain: Node 26 LTS, pnpm 12, Vite 8, TypeScript 6.0, ESLint 10 | Accepted | D-20, NFR-19, NFR-22 |
| [0003](0003-layered-architecture.md) | Layered architecture: pure TypeScript domain, thin React UI, no backend | Accepted | D-24, NFR-15, NFR-16, NFR-20, NFR-21 |
| [0004](0004-domain-model-reducer.md) | Domain model: a pure reducer over discriminated unions, plus a view function | Accepted | D-24, D-25, §3.9 |
| [0005](0005-decimal-arithmetic.md) | Exact decimal arithmetic with decimal.js behind one adapter | Accepted | D-2, D-3, Q-2 |
| [0006](0006-styling-tailwind.md) | Styling: Tailwind CSS v4, spec tokens as CSS variables | Accepted | D-28, NFR-9 … NFR-13 |
| [0007](0007-testing-double-loop.md) | Testing: double loop with golden evals outside and unit TDD inside | Accepted | D-23, D-13, G-2, G-3, G-5 |
| [0008](0008-guardrails-and-delivery.md) | Guardrails and delivery: agent rules, hooks, PR-only `main` | Accepted | D-22, D-29, G-1, G-5 |
| [0009](0009-docker-path.md) | Docker path: pnpm image to build, unprivileged nginx to serve | Accepted | D-21, NFR-23, Q-6 |
| [0010](0010-golden-evals-runner.md) | Golden evals: every case up front, one runner at two levels, scoped by increment (amends 0007) | Accepted | D-23, G-2, G-3, G-5, FR-1 … FR-32 |
| [0011](0011-theme-switch.md) | Theme switch with `light-dark()`, `color-scheme` and a `data-theme` override (amends 0006) | Accepted | D-31, NFR-11, NFR-27 |
