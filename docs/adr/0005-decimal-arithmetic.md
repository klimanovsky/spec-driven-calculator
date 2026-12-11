# ADR-0005: Exact decimal arithmetic with decimal.js behind one adapter

- **Status:** Accepted
- **Date:** 2026-12-11
- **Spec links:** D-2, D-3, FR-3, FR-4, FR-24, FR-28, NFR-21; closes Q-2

## Context

FR-3 needs exact `+ − ×` in base 10, `÷` to **20 significant digits** rounded half-up, and no binary floating point. FR-4 needs final rounding to **12 significant digits**, half-up (ties away from zero). Q-2 named two candidates.

Checked 2026-12-11:

| | decimal.js 10.6.0 | big.js 7.0.1 |
|---|---|---|
| Division precision | `precision` = **significant digits** ([docs](https://mikemcl.github.io/decimal.js/)) | `Big.DP` = **decimal places** ([docs](https://mikemcl.github.io/big.js/)) |
| Half-up, ties away from zero | `ROUND_HALF_UP` (4), the default | `roundHalfUp` (1), the default |
| Round to n significant digits | `toSignificantDigits(n, rm)` | `prec(n, rm)` |
| Last release | 2025-07 | 2025-06 |

With big.js, a division like `1e-90 ÷ 3` would need a decimal-places setting that depends on the operands to get 20 significant digits. decimal.js does that natively.

## Decision

- Use **decimal.js**, a runtime dependency allowed by NFR-21.
- `src/domain/decimal.ts` is the **only** module that imports it (ESLint `no-restricted-imports` everywhere else). It exports a configured class made with `Decimal.clone({ precision: 20, rounding: Decimal.ROUND_HALF_UP })`. It never calls the global `Decimal.set`, so there is no shared mutable configuration. Java analogy: a private `MathContext(20, RoundingMode.HALF_UP)` used by every `BigDecimal.divide`.
- The adapter exposes only what the domain needs: parse from typed text, `plus`, `minus`, `times`, `div`, `toSignificantDigits(12)`, `isZero`, `abs`, `cmp`, exponent and digits for formatting.
- Operands never pass through JavaScript `number`. A lint rule bans `Number(` and `parseFloat` in `src/domain/`.

## Consequences

- `0.1 + 0.2 = 0.3` and `1 ÷ 3 × 3 = 1` hold by construction (FR-3 table). Property tests check `a + b − b = a`.
- Switching libraries later touches one file.
- The library is mature but released rarely. Its last release (2025-07) is accepted as stable.
