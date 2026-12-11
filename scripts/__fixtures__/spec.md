# Fixture spec

| SRC-1 | Build a calculator. | FR-1 … FR-3 |

**FR-1 — Operators.** Text.
*Derives from:* D-1. *Verified by:* unit tests.

**FR-2 — Precedence.** Text.
*Derives from:* D-2.

**FR-3 — Old.** **Withdrawn.** Text.

### Next section

| ID | Requirement | Derives from | Verified |
|---|---|---|---|
| NFR-1 | Tested thing. | D-3 | T (NFR-2…3), I |
| NFR-2 | Inspected thing with `|x|` inside. | D-4 | I |
| NFR-3 | Gate thing. | D-1 | G (G-1), T |
| NFR-4 | Withdrawn. | — | T |

| ID | Decision | Alternatives | Rationale | Status | Realized by |
|---|---|---|---|---|---|
| D-1 | One. | — | Fixed notation for `10⁻⁶ ≤ |x| < 10¹²`. | Accepted | FR-1 |
| D-2 | Two. | — | — | Proposed | FR-2 |
| D-3 | Three. | — | — | Pending verification | NFR-1 |
| D-4 | Four. | — | — | Accepted | NFR-2 |
| D-5 | Five, unreferenced. | — | — | Accepted | — |
| D-6 | Six, rejected. | — | — | Rejected | — |

| G-1 | Static checks, see D-1. | 0 | `pnpm lint` | CI |
| Q-1 | A question? | D-5 | Ask. |
