# Calculator — Specification

## 0. Document control

| Field | Value |
|---|---|
| Status | Approved at G1; amended at G2, in Increment 0, after Increment 4, in Increment 6, before Increment 8, after Increment 10, in Increment 12, in Increment 13 and in Increment 11 |
| Version | 0.12 |
| Date | 2026-12-12 |
| Source assignment | https://ai-course-premium-exam.vercel.app/ (Hebrew) |
| Method | Requirements interview with an AI assistant (Claude Code, Opus 5.5); every decision approved by the author |

**ID rules**

- ID families: `SRC-n` source requirement, `DL-n` deliverable, `FR-n` functional requirement, `NFR-n` non-functional requirement, `D-n` decision, `G-n` quality gate, `Q-n` open question.
- IDs are never reused or renumbered. A dropped item stays in place, marked **Withdrawn**, so references from tests, commits and the transcript stay valid.
- Every FR and NFR states what it derives from (`D-n` and/or `SRC-n`) and how it is verified.

**Change log**

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-11 | First version, from the requirements interview. |
| 0.2 | 2026-12-11 | G2 decisions: pnpm 12 replaces npm and Node 26 is the LTS (D-20, NFR-22, G-1…G-3, G-5, §7); decimal.js chosen (D-2); test tools fixed (D-13, D-23, ADR-0007); new D-28 (Tailwind CSS v4) and D-29 (guardrails, PR-only `main`, public repository); G-4 withdrawn from the MVP and Firefox/WebKit end-to-end moved to the backlog (NFR-17, G-5); Q-1…Q-5 answered. See `docs/PLAN.md` and `docs/adr/`. |
| 0.3 | 2026-12-11 | Increment 0 decisions: G-3 requires tagged tests only for requirements of increments that are In progress or Done in `docs/PLAN.md` §5 (the others are listed as planned); Q-6 answered and the Docker path moved into Increment 0 (NFR-23, ADR-0009); D-21 Accepted after the `docker` CI job passed on PR #1. |
| 0.4 | 2026-12-11 | NFR-2: the `AC` button's accessible name becomes "AC, all clear" (was "all clear"), so the name contains the visible label (WCAG 2.5.3; axe `label-content-name-mismatch` failed NFR-8 in Increment 1). Author's decision. |
| 0.5 | 2026-12-12 | Author's decisions after Increment 4. **Accessibility** beyond accessible names and automated axe checks moves to the backlog: NFR-1, NFR-3 … NFR-7 Withdrawn from the MVP; NFR-2 and NFR-8 stay (D-13 amended, §1.3, §7.4). **Visual design** comes from a Lovable design, styling only (new D-30): NFR-9, NFR-10, NFR-13 Withdrawn, D-15 and D-16 Superseded, the §4.2 token values become initial values; NFR-11, NFR-12 and the key layout stay. **Result-derived entry** (gap found in the Increment 4 review): a digit or `.` replaces it, `±` negates it (glossary, FR-5, FR-6, FR-9, FR-20). D-26 Accepted. |
| 0.6 | 2026-12-12 | §3.7 table: the secondary line of `…then ÷ 10000 =` becomes `1e-96 ÷ 10,000 =`. The row contradicted FR-27 (typed operands are grouped in thousands); found by golden row FR-24/04 in Increment 6. `tests/golden/acceptance.json` changes with it. Author's decision. |
| 0.7 | 2026-12-12 | Author's decisions on the Lovable deliverables (`docs/design/lovable/`). The Lovable design becomes the source of truth for the **key layout** as well as the styling (D-30 amended): `±` moves to the bottom-left, `0` is one column wide, and row 1 has an empty cell (§4.2). The **token table** is replaced by Lovable's values, with new tokens `display-bg`, `key-op-bg`, `key-sign-bg`, `body-outline`, `hard-shadow` and `display-shade`; contrast ratios recomputed. **Font:** JetBrains Mono, self-hosted (no new dependency, NFR-16, NFR-21). New **NFR-26**: the active operator key carries `aria-pressed`. |
| 0.8 | 2026-12-12 | D-22 Accepted after the first `deploy` run on `main` passed (PR #16, Increment 10): the live site serves this build under `/spec-driven-calculator/`, checked by the job's smoke step and confirmed by the author. |
| 0.9 | 2026-12-12 | Author's design decision (Increment 12): the clear key shows `C` instead of `AC`, and its accessible name becomes "C, clear" (NFR-2; it still starts with the visible label, WCAG 2.5.3). The notation token, FR-19 (title "Clear"), FR-15, FR-25, §3.7, §3.9, the FR-30 key map, §4.2, D-10 and D-12 use `C`; behaviour is unchanged. `tests/golden/acceptance.json` changes with it. |
| 0.10 | 2026-12-12 | Author's decision (Increment 13): a manual **theme switch**, Light · System · Dark, remembered on the device (new D-31, which supersedes D-17; new NFR-27). System is the default and follows `prefers-color-scheme` as before; NFR-11 is amended, §1.3 and §1.4 and the §4.2 token note change with it. No change to behaviour, golden rows or dependencies. |
| 0.11 | 2026-12-12 | Author's design decision (Increment 13): the theme switch takes the **slider** design from `docs/design/lovable-with-theme-slider/` (D-30 amended): a recessed track with a raised knob and the marks ☀ ◐ ☾, in a row inside the calculator body above the display, so the calculator grows by that row. Only the slider elements and the body height come from the new folder; the rest of the design is unchanged (the clear key stays `C`, v0.9). NFR-27 reworded; §4.2 gains the `toggle-text`, `toggle-track-bg` and `toggle-thumb-bg` tokens and the slider sizes. The positions stay native radio inputs, so the design's Home and End keys are not added (D-31). |
| 0.12 | 2026-12-12 | Author's decisions on the submission (Increment 11). **Q-7:** `.git/` is not in the ZIP; the README links to the GitHub repository for the history. **Q-8:** `TRANSCRIPT.txt` is never committed and the README does not point into it; the author assembles it and adds it to the ZIP, with the questionnaire and a cover letter that points to the transcript and the decisions. **No packaging script:** the ZIP is GitHub's download of `main` plus the files the author adds, so NFR-25 is verified by inspection (was T) and §7.1, §7.2 (items 1 and 6), §7.3, §7.4, DL-3 and Q-1 change with it. |

---

## 1. Source requirements and scope

### 1.1 Source requirements (English restatement of the assignment)

| ID | Requirement | Realized by |
|---|---|---|
| SRC-1 | Build a calculator application. | FR-1 … FR-32 |
| SRC-2 | It performs addition, subtraction, multiplication and division. | FR-1 … FR-4 |
| SRC-3 | It ships with a suitable set of tests (mandatory). | D-23, G-1 … G-5 |
| SRC-4 | All work is done with AI tools. | DL-3, §7.3 |
| SRC-5 | Language, AI tool, scope and approach are the candidate's choice; these choices are part of the evaluation. | §5 (decision log) |
| SRC-6 | The whole AI workflow (prompts and model feedback, start to finish) is documented and submitted. | DL-3, §7.3 |

### 1.2 Deliverables

| ID | Deliverable | Where specified |
|---|---|---|
| DL-1 | Application code, tests and run instructions. | NFR-22 … NFR-24, §7.2 |
| DL-2 | `README.md`: what was built, how to run it, how AI was used. | §7.2 |
| DL-3 | `TRANSCRIPT.txt`: one text file with all prompts and model responses, start to finish. Assembled by the author and added to the ZIP; never committed (v0.12). | §7.3 |
| DL-4 | Candidate questionnaire saved as PDF (filled in by the author, not by AI). | §7.1 |

Submission: one ZIP file, at most 5 MB, emailed to the address on the assignment page (NFR-25).

**Grading criteria (from the assignment):** working code and tests that meet the requirements; clear prompts, iteration on feedback and checking of model output; a complete and reliable transcript; complete, organized, runnable documentation; a single ZIP ≤ 5 MB.

### 1.3 In scope

Four binary operators with standard precedence, decimal numbers, sign toggle, backspace, all-clear, error handling, keyboard support, accessible button names with automated axe checks (full WCAG 2.2 AA conformance is in the backlog since v0.5), light/dark theme from system settings with a manual Light · System · Dark switch remembered on the device (v0.10), three ways to run (pnpm, Docker, GitHub Pages).

### 1.4 Out of scope

Parentheses; percent; memory keys (M+, MR, MC); clear-entry (CE); repeating the last operation with `=`; right-to-left layout and Hebrew UI; history list; typing an expression as free text; scientific functions; copy/paste.

---

## 2. Glossary

| Term | Meaning |
|---|---|
| **Entry** | The number currently being typed. It may be empty. Example: in `2 + 3`, the entry is `3`. |
| **Operand** | A completed number in the expression. An entry becomes an operand when an operator or `=` is pressed. |
| **Expression** | A sequence `operand (operator operand)*`, optionally ending with an operator while the user is editing. |
| **Result-derived operand** | An operand that came from a previous result (FR-16). It is atomic: it cannot be edited digit by digit. When it is the entry (FR-20), a digit or `.` replaces it with a new entry, `±` negates its value, and `⌫` removes it whole (v0.5). |
| **Main line** | The large display line: the expression while editing, the result after `=`, or the error message. |
| **Secondary line** | The small display line above the main line: the evaluated expression followed by ` =`. Empty while editing. |
| **State** | One of **Editing**, **Result**, **Error** (§3.9). |
| **Significant digits** | Digits from the first non-zero digit on. `0.00120` has 3 significant digits (`1`, `2`, `0`). |
| **Guard digits** | Extra internal precision kept during division and dropped only when the final result is rounded (D-3). |
| **Half-up rounding** | Ties round away from zero: `0.5 → 1`, `−0.5 → −1`. Same as Java `RoundingMode.HALF_UP`. |

**Notation in acceptance tables.** Keys are separated by spaces: `0`–`9`, `.`, `+`, `−`, `×`, `÷`, `=`, `±`, `⌫`, `C`. Multi-digit numbers are written together for readability (`12` means `1 2`). `∅` means the line is empty.

---

## 3. Functional requirements

Each FR lists what it derives from and the tests that cover it. Tests are tagged with the FR ID (G-3).

### 3.1 Arithmetic and precedence

**FR-1 — Operators.** The calculator shall provide the binary operators addition, subtraction, multiplication and division on decimal operands.
*Derives from:* SRC-2. *Verified by:* domain unit tests.

**FR-2 — Precedence.** When `=` is pressed, the calculator shall evaluate `×` and `÷` before `+` and `−`, and operators of equal precedence from left to right. There are no parentheses.
*Derives from:* D-1. *Verified by:* domain unit tests, property tests.

| Keys | Main line | Secondary line |
|---|---|---|
| `2 + 3 × 4 =` | `14` | `2 + 3 × 4 =` |
| `10 − 4 − 3 =` | `3` | `10 − 4 − 3 =` |
| `8 ÷ 4 ÷ 2 =` | `1` | `8 ÷ 4 ÷ 2 =` |
| `2 × 3 + 4 × 5 =` | `26` | `2 × 3 + 4 × 5 =` |
| `7 ÷ 2 =` | `3.5` | `7 ÷ 2 =` |

**FR-3 — Exact decimal arithmetic.** The calculator shall compute `+`, `−` and `×` exactly in base 10. It shall compute `÷` to 20 significant digits, rounded half-up. It shall not use binary floating point for any arithmetic.
*Derives from:* D-2, D-3. *Verified by:* domain unit tests, property tests (e.g. `a + b − b = a` for any typed `a`, `b`).

| Keys | Main line |
|---|---|
| `0.1 + 0.2 =` | `0.3` |
| `1 ÷ 3 × 3 =` | `1` |
| `0.3 − 0.1 =` | `0.2` |

**FR-4 — Final rounding.** The calculator shall round the final result of an evaluation half-up to 12 significant digits. Rounding happens before the range check (FR-24) and before choosing the notation (FR-28).
*Derives from:* D-3. *Verified by:* domain unit tests.

| Keys | Main line | Why |
|---|---|---|
| `1 ÷ 3 =` | `0.333333333333` | 12 significant digits |
| `2 ÷ 3 =` | `0.666666666667` | half-up |
| `2 ± ÷ 3 =` | `−0.666666666667` | half-up = away from zero |
| `999999999999 + 0.5 =` | `1e+12` | rounds to 1.00000000000 × 10¹², then scientific notation |

### 3.2 Number entry

**FR-5 — Digits and leading zeros.** When a digit is pressed in the Editing state, the calculator shall append it to the entry. If the entry is exactly `0` (or `−0`), the digit replaces the `0` instead. If the entry is a result-derived operand, the digit replaces it: `2 + 3 = + ⌫ 7` shows `7` (v0.5).
*Derives from:* D-7 (row 1). *Verified by:* domain unit tests.

| Keys | Main line |
|---|---|
| `0 5` | `5` |
| `0 0` | `0` |
| `1 0 0` | `100` |

**FR-6 — Decimal point.** When `.` is pressed on an empty entry, the entry shall become `0.`. When the entry already contains a point, `.` shall be ignored. When the entry is a result-derived operand, `.` replaces it with `0.` (v0.5).
*Derives from:* D-7 (rows 2, 3). *Verified by:* domain unit tests.

| Keys | Main line |
|---|---|
| `.` | `0.` |
| `5 . . 2` | `5.2` |
| `2 + .` | `2 + 0.` |

**FR-7 — Entry length.** An entry shall hold at most 12 digits. The leading `0` of an entry that starts with `0.` does not count. Further digits shall be ignored without any error.
*Derives from:* D-7 (row 5), D-27. *Verified by:* domain unit tests.

| Keys | Main line |
|---|---|
| `1234567890123` | `123,456,789,012` |
| `0.0000000000012` | `0.000000000001` |

**FR-8 — Completing an entry.** When an entry becomes an operand (an operator or `=` is pressed), a trailing point shall be removed, and an entry whose value is zero shall lose any minus sign. Other digits stay exactly as typed, including trailing zeros after the point.
*Derives from:* D-7 (row 4), D-7 (row 6). *Verified by:* domain unit tests.

| Keys | Main line | Secondary line |
|---|---|---|
| `5 . +` | `5 +` | ∅ |
| `0.5 ± ⌫ +` | `0 +` | ∅ |
| `1.50 + 1 =` | `2.5` | `1.50 + 1 =` |

**FR-9 — Sign toggle (±).** In the Editing state, `±` shall flip the sign of the entry. It shall do nothing when the entry is empty or its value is zero. A result-derived entry is negated as a value: `2 + 3 = + ⌫ ±` shows `−5` (v0.5).
*Derives from:* D-4, D-7 (row 6). *Verified by:* domain unit tests.

| Keys | Main line |
|---|---|
| `5 ±` | `−5` |
| `5 ± ±` | `5` |
| `±` | `0` |
| `0 ±` | `0` |
| `2 × ±` | `2 ×` |
| `2 × 3 ±` | `2 × −3` |

### 3.3 Operators

**FR-10 — Pressing an operator.** In the Editing state, when an operator is pressed after a non-empty entry, the calculator shall complete the entry (FR-8) and append the operator.
*Derives from:* D-1. *Verified by:* domain unit tests.

**FR-11 — Replacing an operator.** When an operator is pressed while the expression ends with an operator, the new operator shall replace the old one.
*Derives from:* D-5. *Verified by:* domain unit tests.

| Keys | Main line |
|---|---|
| `2 + ×` | `2 ×` |
| `2 + × 3 =` | `6` |
| `2 × −` | `2 −` |

**FR-12 — Operator on an empty expression.** When an operator is pressed and the expression is empty, the first operand shall be `0`.
*Derives from:* D-7 (row 7). *Verified by:* domain unit tests.

| Keys | Main line | Secondary line |
|---|---|---|
| `+` | `0 +` | ∅ |
| `+ 5 =` | `5` | `0 + 5 =` |

### 3.4 Evaluation

**FR-13 — Evaluating.** When `=` is pressed and the expression ends with a non-empty entry, the calculator shall evaluate the expression (FR-2 … FR-4). Unless an error occurs (§3.7), the main line shall show the formatted result, the secondary line shall show the expression followed by ` =`, and the state becomes Result.
*Derives from:* D-1, D-25. *Verified by:* domain unit tests, component tests.

| Keys | Main line | Secondary line |
|---|---|---|
| `5 =` | `5` | `5 =` |
| `5 − 5 =` | `0` | `5 − 5 =` |

**FR-14 — `=` with nothing to evaluate.** When `=` is pressed and the expression is empty or ends with an operator, nothing shall change.
*Derives from:* D-7 (row 8). *Verified by:* domain unit tests.

| Keys | Main line | Secondary line |
|---|---|---|
| `=` | `0` | ∅ |
| `2 + =` | `2 +` | ∅ |

### 3.5 After a result

**FR-15 — Digit or point after a result.** In the Result state, a digit or `.` shall start a new expression, as if `C` had been pressed first.
*Derives from:* D-6. *Verified by:* domain unit tests.

**FR-16 — Operator after a result.** In the Result state, an operator shall start a new expression whose first operand is the **displayed** result (rounded to 12 significant digits), followed by the operator. That operand is result-derived (§2).
*Derives from:* D-6, D-26. *Verified by:* domain unit tests.

**FR-17 — `=` after a result.** In the Result state, `=` shall do nothing.
*Derives from:* D-6. *Verified by:* domain unit tests.

**FR-18 — `±` after a result.** In the Result state, `±` shall negate the displayed result and clear the secondary line. The state stays Result. `±` on a result of `0` does nothing.
*Derives from:* D-6. *Verified by:* domain unit tests.

| Keys | Main line | Secondary line |
|---|---|---|
| `2 + 3 = 7` | `7` | ∅ |
| `2 + 3 = .` | `0.` | ∅ |
| `2 + 3 = × 2 =` | `10` | `5 × 2 =` |
| `2 + 3 = =` | `5` | `2 + 3 =` |
| `2 + 3 = ±` | `−5` | ∅ |
| `2 + 3 = ± × 2 =` | `−10` | `−5 × 2 =` |
| `1 ÷ 3 = × 3 =` | `0.999999999999` | `0.333333333333 × 3 =` |

The last row is the intended effect of D-26: what you see is what you calculate with.

### 3.6 Clearing and backspace

**FR-19 — Clear.** In any state, `C` shall reset the calculator to its initial state: empty expression, main line `0`, secondary line empty, state Editing.
*Derives from:* D-10. *Verified by:* domain unit tests.

**FR-20 — Backspace while editing.** In the Editing state, `⌫` shall remove the last element of the expression:
- if the entry is non-empty, its last character (a digit or the point);
- if the expression ends with an operator, that operator. The operand before it becomes the entry again and can be edited;
- if the entry is a result-derived operand, the whole operand;
- if the expression is empty, nothing.

*Derives from:* D-10, D-11. *Verified by:* domain unit tests.

**FR-21 — Sign with no digits.** When `⌫` leaves a negative entry with no digits, the sign shall be removed too, leaving the entry empty.
*Derives from:* D-11. *Verified by:* domain unit tests.

**FR-22 — Backspace after a result.** In the Result state, `⌫` shall do nothing.
*Derives from:* D-11. *Verified by:* domain unit tests.

| Keys | Main line | Secondary line |
|---|---|---|
| `123 ⌫` | `12` | ∅ |
| `2 + 3 ⌫` | `2 +` | ∅ |
| `2 + 3 ⌫ ⌫` | `2` | ∅ |
| `2 + 3 ⌫ ⌫ 5` | `25` | ∅ |
| `5 ± ⌫` | `0` | ∅ |
| `5.2 ± ⌫` | `−5.` | ∅ |
| `0.5 ± ⌫ 3` | `−0.3` | ∅ |
| `⌫` | `0` | ∅ |
| `2 + 3 = ⌫` | `5` | `2 + 3 =` |
| `2 + 3 = + ⌫ ⌫` | `0` | ∅ |

### 3.7 Errors

**FR-23 — Division by zero.** When `=` is pressed and any divisor in the expression equals zero, the calculator shall enter the Error state. The main line shall show `Can't divide by zero` and the secondary line the expression followed by ` =`.
*Derives from:* D-12. *Verified by:* domain unit tests, component tests.

**FR-24 — Out of range.** When the final rounded result `x` satisfies `|x| ≥ 10¹⁰⁰` or `0 < |x| < 10⁻¹⁰⁰`, the calculator shall enter the Error state. The main line shall show `Out of range` and the secondary line the expression followed by ` =`. Only the final result is checked, not intermediate values.
*Derives from:* D-12. *Verified by:* domain unit tests.

**FR-25 — Keys in the Error state.** In the Error state:
- a digit or `.` shall start a new expression (as FR-15);
- `⌫` shall return to the Editing state with the expression exactly as it was before `=`;
- `C` shall reset (FR-19);
- operators, `±` and `=` shall do nothing.

*Derives from:* D-12. *Verified by:* domain unit tests, component tests.

In the table, `T` stands for the 12-digit entry `100000000000` (10¹¹) and `S` for `0.000000000001` (10⁻¹²).

| Keys | Main line | Secondary line |
|---|---|---|
| `5 ÷ 0 =` | `Can't divide by zero` | `5 ÷ 0 =` |
| `0 ÷ 0 =` | `Can't divide by zero` | `0 ÷ 0 =` |
| `5 ÷ 0.00 =` | `Can't divide by zero` | `5 ÷ 0.00 =` |
| `1 + 2 ÷ 0 × 3 =` | `Can't divide by zero` | `1 + 2 ÷ 0 × 3 =` |
| `5 ÷ 0 = 7` | `7` | ∅ |
| `5 ÷ 0 = ⌫` | `5 ÷ 0` | ∅ |
| `5 ÷ 0 = ⌫ ⌫ 2 =` | `2.5` | `5 ÷ 2 =` |
| `5 ÷ 0 = + ± =` | `Can't divide by zero` | `5 ÷ 0 =` |
| `5 ÷ 0 = C` | `0` | ∅ |
| `T × T × T × T × T × T × T × T × T =` | `1e+99` | (9 factors) |
| …then `× 10 =` | `Out of range` | `1e+99 × 10 =` |
| `S × S × S × S × S × S × S × S =` | `1e-96` | (8 factors) |
| …then `÷ 10000 =` | `1e-100` | `1e-96 ÷ 10,000 =` |
| …then `÷ 10 =` | `Out of range` | `1e-100 ÷ 10 =` |

### 3.8 Display

**FR-26 — Display layout.** The display shall have two lines:
- **Editing:** the main line shows the expression (`0` when it is empty); the secondary line is empty.
- **Result:** the main line shows the result; the secondary line shows the evaluated expression followed by ` =` (cleared by FR-18).
- **Error:** the main line shows the error message; the secondary line shows the expression followed by ` =`.

*Derives from:* D-25. *Verified by:* component tests.

**FR-27 — Formatting typed entries.** A typed entry or operand shall be shown with en-US thousands grouping (`,`) in its integer part. Its fractional part shall be shown exactly as typed, including trailing zeros and a trailing point.
*Derives from:* D-9. *Verified by:* domain unit tests.

| Keys | Main line |
|---|---|
| `1234` | `1,234` |
| `12345.50` | `12,345.50` |
| `1000.` | `1,000.` |

**FR-28 — Formatting results.** A result (after FR-4 rounding) shall be formatted as follows:
- **Fixed notation** when `x = 0` or `10⁻⁶ ≤ |x| < 10¹²`, with en-US grouping in the integer part.
- **Scientific notation** otherwise: `m e±k`, written without spaces, e.g. `9.99999999998e+23` or `1e-7`. `m` has exactly one non-zero digit before the point; `k` has no leading zeros.
- At most 12 significant digits. Trailing zeros after the point, and then a trailing point, are removed.
- Result-derived operands (FR-16) use this same format in the expression.

*Derives from:* D-8, D-9. *Verified by:* domain unit tests (table-driven), property tests (output never has more than 12 significant digits; fixed/scientific choice matches the range).

| Keys | Main line |
|---|---|
| `1234567 × 10 =` | `12,345,670` |
| `999999999999 + 1 =` | `1e+12` |
| `1000000 × 1000000 =` | `1e+12` |
| `999999999999 × 999999999999 =` | `9.99999999998e+23` |
| `0.000001 × 1 =` | `0.000001` |
| `0.000001 ÷ 10 =` | `1e-7` |
| `2.50 × 1 =` | `2.5` |
| `999999999999 ± =` | `−999,999,999,999` |

**FR-29 — Symbols and spacing.** The display shall use `+` (U+002B), `−` (U+2212), `×` (U+00D7) and `÷` (U+00F7) as operators, with one space on each side. A negative number shall be written with `−` (U+2212) directly before its digits, without a space. The main line shall wrap or shrink rather than be clipped (NFR-12).
*Derives from:* D-25. *Verified by:* domain unit tests.

### 3.9 State model (summary of §3.2–§3.7)

| State \ Key | Digit / `.` | Operator | `=` | `±` | `⌫` | `C` |
|---|---|---|---|---|---|---|
| **Editing** | Edit entry (FR-5…7) | Append or replace (FR-10…12) | Evaluate → Result or Error (FR-13, 14, 23, 24) | Toggle entry sign (FR-9) | Remove last element (FR-20, 21) | Reset (FR-19) |
| **Result** | New expression (FR-15) | Continue from result (FR-16) | Nothing (FR-17) | Negate result (FR-18) | Nothing (FR-22) | Reset |
| **Error** | New expression (FR-25) | Nothing | Nothing | Nothing | Back to expression (FR-25) | Reset |

### 3.10 Keyboard

**FR-30 — Key mapping.** The calculator shall map physical keys (by `KeyboardEvent.key`, which also covers the numeric keypad) to calculator keys:

| Physical key | Calculator key |
|---|---|
| `0`–`9` | digit |
| `.` and `,` | `.` |
| `+` | `+` |
| `-` | `−` |
| `*`, `x`, `X` | `×` |
| `/` | `÷` |
| `Enter`, `=` | `=` |
| `Backspace` | `⌫` |
| `Escape`, `Delete` | `C` |
| `F9` | `±` |

*Derives from:* D-14. *Verified by:* component tests (each row), end-to-end smoke test.

**FR-31 — Enter always means equals.** `Enter` shall mean `=` even when an on-screen button has focus. It must not activate the focused button. `Space` keeps its native role of activating the focused button.
*Derives from:* D-14. *Verified by:* component tests.

**FR-32 — Browser shortcuts and defaults.** Keys pressed together with `Ctrl`, `Meta` or `Alt` shall not be handled, so browser shortcuts keep working. For a key that is handled, the browser's default action shall be prevented (e.g. `/` opening quick-find in Firefox).
*Derives from:* D-14. *Verified by:* component tests.

---

## 4. Non-functional requirements

Verification methods: **T** automated test, **G** quality gate (§6), **I** inspection with an entry in the submission checklist (§7.4).

### 4.1 Accessibility

| ID | Requirement | Derives from | Verified |
|---|---|---|---|
| NFR-1 | **Withdrawn from the MVP in v0.5; backlog.** The app shall conform to WCAG 2.2 level AA. | D-13 | T (NFR-2…8), I |
| NFR-2 | Every button shall have an accessible name: digits by their digit; `.` "decimal point"; `+` "plus"; `−` "minus"; `×` "times"; `÷` "divided by"; `=` "equals"; `±` "toggle sign"; `⌫` "backspace"; `C` "C, clear" (the name contains the visible label, WCAG 2.5.3). | D-13 | T |
| NFR-3 | **Withdrawn from the MVP in v0.5; backlog.** The main line shall be a polite, atomic live region, so changes are announced. Error messages shall be announced immediately (`role="alert"`). | D-13 | T |
| NFR-4 | **Withdrawn from the MVP in v0.5; backlog.** Every focusable element shall have a visible focus indicator: a 2 px outline with a 2 px offset, at least 3:1 against the surrounding background. Tab order shall follow the visual order of the keys. | D-13 | T, I |
| NFR-5 | **Withdrawn from the MVP in v0.5; backlog.** Text contrast shall be at least 4.5:1 in both themes (values in §4.2). | D-13 | T, I |
| NFR-6 | **Withdrawn from the MVP in v0.5; backlog.** Keys shall be at least 48 × 48 CSS px, above the 24 px minimum of WCAG 2.2 SC 2.5.8. | D-13, D-18 | T |
| NFR-7 | **Withdrawn from the MVP in v0.5; backlog.** With `prefers-reduced-motion: reduce`, there shall be no motion (no press scaling); color feedback remains. | D-13, D-15 | T |
| NFR-8 | Automated axe-core checks shall report zero violations, in component tests and in the end-to-end suite for both themes. | D-13, D-23 | T, G |

### 4.2 Visual design

| ID | Requirement | Derives from | Verified |
|---|---|---|---|
| NFR-9 | **Withdrawn in v0.5; superseded by D-30 (Lovable styling).** Flat style using the design tokens below: one accent color, used only for `=` and the operator the expression currently ends with; 12 px corner radius; system font stack with tabular numerals; press feedback of at most 100 ms. | D-15, D-28 | I |
| NFR-10 | **Withdrawn in v0.5; superseded by D-30 (Lovable styling).** Not allowed: gradients, glassmorphism, heavy shadows, neon colors, imitation physical buttons, decorative animation, web fonts. | D-16 | I |
| NFR-11 | *Amended in v0.10:* with the System preference (the default) the theme shall follow `prefers-color-scheme`; the Light or Dark preference overrides it (NFR-27). | D-31 | T (end-to-end, both schemes) |
| NFR-12 | Mobile-first layout. A 4-column key grid; the calculator is centered with a maximum width of 400 px; it works at 320 CSS px wide with no horizontal scrolling (WCAG 1.4.10). The main line font shrinks from 2.5 rem to a minimum of 1.5 rem, then wraps; it is never clipped. | D-18, D-30 | T, I |
| NFR-13 | **Withdrawn in v0.5; superseded by D-30 (Lovable styling).** No web fonts; system font stack only. | D-16, D-28 | I |
| NFR-26 | The operator the expression currently ends with (Editing state) is the **active operator**. Its key shall use the `accent` token, an underline and the pressed-in look (no hard shadow, shifted by the shadow offset), and shall carry `aria-pressed="true"`; the other operator keys carry `aria-pressed="false"`. In the Result and Error states no operator is active. | D-30 | T (component test) |
| NFR-27 | *Reworded in v0.11:* a theme slider inside the calculator body, above the display and right-aligned, shall offer Light, System and Dark, in that order, as a radio group named "Theme" whose options are named Light, System and Dark (visible marks ☀ ◐ ☾), with System as the default. The knob shows the chosen position. The choice applies at once, persists across reloads in `localStorage` (an unreadable or invalid stored value means System), and does not change the calculator state. | D-31, D-30 | T (unit, component, end-to-end) |

**Key layout (rows, top to bottom)**

| Col 1 | Col 2 | Col 3 | Col 4 |
|---|---|---|---|
| `C` | (empty) | `⌫` | `÷` |
| `7` | `8` | `9` | `×` |
| `4` | `5` | `6` | `−` |
| `1` | `2` | `3` | `+` |
| `±` | `0` | `.` | `=` |

Since v0.7 the layout follows the Lovable design (D-30); the empty cell in row 1 is part of it.

**Color tokens** (from the Lovable design, `docs/design/lovable/calculator-deliverables.md`, v0.7; contrast ratios recomputed with the WCAG 2.x formula on 2026-12-12). Light values are the default; dark values apply under `prefers-color-scheme: dark` with the System preference, or with the Dark preference (NFR-11, NFR-27).

| Token | Role | Light | Dark | Contrast check (light / dark) |
|---|---|---|---|---|
| `page-bg` | Behind the calculator | `#F6F3F1` | `#18181B` | — |
| `body-bg` | Calculator surface | `#FFFFFF` | `#38383C` | — |
| `display-bg` | Display surface | `#B9DDF4` | `#B9DDF4` | — |
| `text` | Ink: labels, key outlines | `#232326` | `#232326` | on display: 10.98 / 10.98 |
| `text-secondary` | Secondary display line | `#3D4856` | `#3D4856` | on display: 6.51 / 6.51 |
| `key-bg` | Digits, `.` | `#ECEBF4` | `#ECEBF4` | text on it: 13.25 / 13.25 |
| `key-fn-bg` | `C`, `⌫` | `#62F5BD` | `#62F5BD` | text on it: 11.43 / 11.43 |
| `key-sign-bg` | `±` | `#F9CDD6` | `#F9CDD6` | text on it: 10.99 / 10.99 |
| `key-op-bg` | Resting operators | `#FBC6B3` | `#F69A7B` | text on it: 10.32 / 7.33 |
| `accent` | `=`, active operator (NFR-26) | `#F69A7B` | `#F8F392` | — |
| `on-accent` | Text on the accent | `#232326` | `#232326` | on accent: 7.33 / 13.60 |
| `focus-ring` | Keyboard focus | `#232326` | `#ECEBF4` | against body: 15.67 / 9.87 |
| `error` | Error message | `#9E2416` | `#9E2416` | on display: 5.41 / 5.41 |
| `body-outline` | Calculator outline | `#232326` | `#ECEBF4` | against page: 14.19 / 14.98 |
| `hard-shadow` | Hard offset shadow (decorative) | `#A19DAE` | `#1F1F22` | — |
| `display-shade` | Inset shadow of the display (decorative) | `#86B6D8` | `#86B6D8` | — |
| `toggle-text` | Slider marks ☀ ◐ ☾ (v0.11) | `#232326` | `#ECEBF4` | on body: 15.67 / 9.87 |
| `toggle-track-bg` | Slider track, recessed (v0.11) | `#E4E1EC` | `#242427` | track outline against it: 12.15 / 13.09 |
| `toggle-thumb-bg` | Slider knob (v0.11) | = `key-bg` | = `key-bg` | knob outline on it: 13.25 / 13.25; knob against track: 12.15 (outline) / 13.09 (fill) |

The active-operator highlight is not the only cue: the operator is also shown in the main line (WCAG 1.4.1), and the key is underlined and carries `aria-pressed` (NFR-26).

**Other tokens:** radius: key 14 px, display 16 px, body 28 px; outline width 3 px; hard shadow offset 4 px with no blur (key travel on press; 6 px for the body); focus ring gap 4 px; key gap 8 px; spacing scale 4 / 8 / 12 / 16 / 24 px; main line 2.5 rem (minimum 1.5 rem), bold; secondary line 1 rem; key label 1.5 rem (`C`, `⌫`, `±`: 1.25 rem), bold; press feedback 75 ms (moves by the shadow offset, shadow removed, 90 % brightness), no transition under `prefers-reduced-motion`. **Theme slider (v0.11, same in both themes):** track 34 px high with a 12 px radius, 2 px `body-outline` border and a 2 px inset `hard-shadow`; knob 26 px square, one position wide, with a 10 px radius, 2 px `text` border and a 2 px hard shadow, moving 150 ms between positions (no transition under `prefers-reduced-motion`); track width 3 × 26 px plus borders and inset; the row is 60 px high (track plus marks), marks 15 px high, 12 px below it to the display; the focus ring wraps the whole track. **Font:** JetBrains Mono (SIL OFL 1.1), weights 500 and 700, self-hosted as files served with the app (no CDN, no font dependency: NFR-16, NFR-21), with `tabular-nums`; fallback `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.

### 4.3 Language

| ID | Requirement | Derives from | Verified |
|---|---|---|---|
| NFR-14 | UI text, accessible names, README and spec are in English. No right-to-left layout. | D-19 | I |

### 4.4 Engineering

| ID | Requirement | Derives from | Verified |
|---|---|---|---|
| NFR-15 | No `eval`, `new Function` or other dynamic code execution. Expressions are evaluated by the project's own parser. Enforced by lint rules. | Approved default | G (G-1) |
| NFR-16 | No network requests and no telemetry at runtime; the app works offline once loaded. | Approved default | T (end-to-end: no requests beyond the app's own files) |
| NFR-17 | Supported browsers: the last 2 versions of Chrome, Edge, Firefox and Safari, desktop and mobile. | Approved default | T (end-to-end on Chromium; Firefox and WebKit are in the backlog, see `docs/PLAN.md`), I |
| NFR-18 | A key press updates the display within one animation frame (16 ms). Proxy check: evaluating and formatting an expression of 1,000 keys takes under 16 ms in a unit benchmark. | Approved default | T |
| NFR-19 | TypeScript in `strict` mode; zero lint warnings; formatting checked. | D-23 | G (G-1) |
| NFR-20 | The domain layer (input state machine, evaluator, formatter) is pure TypeScript and imports nothing from React or the DOM. On-screen buttons and the keyboard send the same actions through one code path. Enforced by lint import rules. | D-24 | G (G-1), T |
| NFR-21 | Runtime dependencies are limited to React, React DOM and one decimal-arithmetic library. | D-2, D-24 | I |

### 4.5 Running and packaging

| ID | Requirement | Derives from | Verified |
|---|---|---|---|
| NFR-22 | **pnpm path.** Node pinned to the current Active LTS, Node 26 (`.nvmrc` and `engines`); pnpm 12 pinned with `packageManager`; `pnpm-lock.yaml` committed. Commands: `pnpm install --frozen-lockfile`, `pnpm dev`, `pnpm test`, `pnpm verify` (all gates in §6 marked "verify"), optional `pnpm test:e2e`. | D-20 | I, G (G-5 runs the same commands) |
| NFR-23 | **Docker path.** `docker compose up` serves the production build on localhost; a compose service runs `pnpm verify` in the container. | D-21 | I |
| NFR-24 | **GitHub Pages.** A GitHub Actions workflow deploys the production build after G-5 passes; the README links to the live URL. | D-22 | I |
| NFR-25 | **Packaging.** The submission ZIP is at most 5 MB and has the layout in §7.1: GitHub's ZIP download of `main` (committed files only, no `.git/`), plus the transcript, the questionnaire and the cover letter, added by the author (v0.12). | DL-1…4 | I |

---

## 5. Decision log

Status: **Accepted** (approved by the author), **Proposed** (introduced while writing this spec; needs approval), **Pending verification** (accepted in principle; the tool or value is confirmed against official documentation before use), **Superseded** (replaced by the decision named; kept so references stay valid).

| ID | Decision | Alternatives considered | Rationale | Status | Realized by |
|---|---|---|---|---|---|
| D-1 | Standard precedence (`×` `÷` before `+` `−`), left to right, evaluated on `=`. No parentheses. | Immediate execution (`2+3×4 = 20`); free-text expression with parentheses. | Matches modern phone and web calculators; the evaluator is a pure, easily tested module. | Accepted | FR-2, FR-10, FR-13 |
| D-2 | Exact decimal arithmetic with a decimal library. | Native double with display rounding; exact fractions. | `0.1 + 0.2 = 0.3` by construction; precise rules that can be tested (like Java `BigDecimal`). Library: decimal.js (Q-2 closed; ADR-0005). | Accepted | FR-3, NFR-21 |
| D-3 | Division computed internally to 20 significant digits; final result rounded half-up to 12 significant digits. | Round every step to 12 digits. | Guard digits avoid `1 ÷ 3 × 3 = 0.999999999999`. | Accepted | FR-3, FR-4 |
| D-4 | A `±` key flips the sign of the entry. | Context-sensitive minus; no negative input. | Every key has one meaning; simple input grammar. | Accepted | FR-9 |
| D-5 | An operator pressed after an operator replaces it. | Ignore it; treat it as an error. | Common behavior; fixes typos without backspace. | Accepted | FR-11 |
| D-6 | After `=`: a digit starts a new expression; an operator continues from the result; `=` does nothing; `±` negates the result. | Repeat last operation on `=`; result is final. | Chaining without hidden behavior. | Accepted | FR-15 … FR-18 |
| D-7 | Entry rules: (1) leading zero replaced; (2) `.` on empty → `0.`; (3) second `.` ignored; (4) trailing point dropped on completion; (5) at most 12 digits; (6) `±` on empty or zero does nothing; (7) operator first → `0 op`; (8) `=` after an operator ignored. | `2 + =` as `2 + 2`, or dropping the operator. | Predictable, no hidden behavior. | Accepted | FR-5 … FR-9, FR-12, FR-14 |
| D-8 | Fixed notation for `10⁻⁶ ≤ |x| < 10¹²` (and 0), scientific notation outside; at most 12 significant digits; trailing zeros removed. | Overflow error; always show every digit. | Readable output; pure formatting function. | Accepted | FR-28 |
| D-9 | en-US grouping (`1,234,567.89`) in every locale. | Browser locale; no grouping. | Same output on every machine; tests don't depend on the reviewer's locale. | Accepted | FR-27, FR-28 |
| D-10 | Extra keys: `C` and `⌫` only. | CE, %, memory keys. | Recovery and typo fixing without scope creep. | Accepted | FR-19, FR-20 |
| D-11 | `⌫` deletes the last character; removes the sign when no digits remain; does nothing after `=`. | `⌫` clears the result. | A result is not something the user typed. | Accepted | FR-20 … FR-22 |
| D-12 | Errors (division by zero; results ≥ 10¹⁰⁰ or non-zero < 10⁻¹⁰⁰) enter an Error state you can recover from: digit → new expression, `⌫` → back to the expression, `C` → reset, other keys ignored. | Locked error until `C`; preventing the error. | Lets the user fix the divisor; a range limit like common scientific calculators. | Accepted | FR-23 … FR-25 |
| D-13 | WCAG 2.2 AA with automated axe checks as a gate. *Amended in v0.5 (author):* the MVP keeps accessible names (NFR-2) and the axe gate (NFR-8); the rest of WCAG 2.2 AA is in the backlog. | Basic keyboard and labels; semantic HTML only. | Expected of a senior submission; machine-checkable. Integration: axe-core in component tests, `@axe-core/playwright` end-to-end (Q-3 closed; ADR-0007). | Accepted | NFR-1 … NFR-8 |
| D-14 | Keyboard mapping per FR-30 (`F9` for `±`, as in the Windows calculator). | — | Covers main and numeric keypads; `F9` is documented in the README. | Accepted | FR-30 … FR-32 |
| D-15 | Flat, neutral style; one accent for `=` and the active operator; 12 px radius; tabular numerals; press feedback only. | — | Author's choice. | Superseded by D-30 (v0.5) | NFR-7, NFR-9 |
| D-16 | Avoid gradients, glassmorphism, heavy shadows, neon, imitation physical buttons, decorative animation, web fonts. | — | Author's choice; no web fonts also keeps the app offline and small. | Superseded by D-30 (v0.5) | NFR-10, NFR-13 |
| D-17 | Theme follows the system light/dark setting; no toggle. | Manual toggle. | Less scope; respects user settings. | Superseded by D-31 (v0.10) | NFR-11 |
| D-18 | Mobile-first; 4-column grid; maximum width; long values shrink, then wrap. | Desktop-first. | Calculators are used on phones; no clipping. | Accepted | NFR-6, NFR-12 |
| D-19 | English UI, README and spec. | Hebrew UI with right-to-left layout; English plus a Hebrew summary. | Consistent with the code and transcript; no right-to-left work. | Accepted | NFR-14 |
| D-20 | pnpm 12 path with pinned Node 26 LTS, lockfile and a single `verify` command (amended in v0.2: pnpm instead of npm). | npm. | A single `verify` command, like `mvn verify`; pnpm for strict dependency isolation (author's choice at G2). Node version: Q-4 closed (ADR-0002). | Accepted | NFR-22 |
| D-21 | Docker path in addition to pnpm. | pnpm only. | Reviewers without Node can run the app and the gates. Base image: Q-6 answered (ADR-0009); verified by the `docker` CI job (builds the images, runs `pnpm verify` in the container, serves the app). | Accepted | NFR-23 |
| D-22 | Deploy to GitHub Pages. | No live URL; another host. | Reviewers can try the app without installing anything. Requirements: Q-5 answered (public repository, Actions deployment). Verified by the `deploy` CI job (deploys after `verify` and `e2e`, then smoke-checks the live site under the base path); live at https://klimanovsky.github.io/spec-driven-calculator/. | Accepted | NFR-24 |
| D-23 | Test strategy: domain unit tests, property-based tests, component tests, end-to-end tests; gates G-1 … G-5. | Without mutation and property tests; minimal. | Shows the methodology; the gates check the tests, not only the code. Tools: Q-3 closed (ADR-0007). Mutation testing (G-4) is in the backlog since v0.2. | Accepted | NFR-8, NFR-19, §6 |
| D-24 | Architecture: the domain is a pure state machine `(state, key) → state` plus an evaluator and a formatter, with no React or DOM imports. The UI is a thin layer; buttons and keyboard send the same key actions. | Logic inside React components. | Follows from D-1: the domain can be tested in isolation, like a plain Java domain package with no framework dependency. | Proposed | NFR-20, NFR-21 |
| D-25 | Two-line display: the main line shows the expression while editing; after `=` the secondary line shows `expression =` and the main line the result. | Separate entry and expression lines while editing. | Matches modern phone calculators; one place to look while typing. | Proposed | FR-13, FR-26, FR-29 |
| D-26 | Continuing after `=` uses the displayed (12-digit) result, not the 20-digit internal value. | Keep the internal value. | What you see is what you calculate with; deterministic and easy to test. Consequence: `1 ÷ 3 = × 3 =` gives `0.999999999999`. | Accepted | FR-16, FR-28 |
| D-27 | Entry length counts all typed digits except the leading `0` of `0.`. | Count only significant digits. | Keeps every entry within 12 significant digits while preventing unbounded leading zeros after the point. | Proposed | FR-7 |
| D-28 | Styling with Tailwind CSS v4 (CSS-first setup with `@tailwindcss/vite`); the §4.2 tokens become CSS variables. Build-time only, so NFR-21 is unchanged. | Plain CSS; CSS modules. | Author's choice at G2; utilities mapped to the spec tokens keep NFR-9 checkable (ADR-0006). | Accepted | NFR-9, NFR-13 |
| D-29 | Guardrails and delivery: agent rules, permissions and a Stop hook (typecheck and lint, no tests); pre-commit; CI on pull requests; `main` protected by a ruleset (pull request and green CI only, no bypass); public GitHub repository. | Direct commits to `main`; private repository. | Quality is enforced by checks outside the agent's control; on GitHub Free, protected branches and Pages need a public repository (ADR-0008). | Accepted | G-1, G-5 |
| D-30 | Visual styling comes from a design made in Lovable and is applied as Tailwind utilities on the named tokens (§4.2, D-28). **Amended in v0.7:** the Lovable design (`docs/design/lovable/`) is the source of truth for the key layout and the styling, and §4.2 records it. Behavior, accessible names (NFR-2) and the display model are unchanged, and no Lovable code or dependency is added (NFR-21); its font is self-hosted. **Amended in v0.11:** the theme slider (NFR-27) and the body height that makes room for it come from `docs/design/lovable-with-theme-slider/`; everything else still comes from `docs/design/lovable/`. | Hand-written style rules (D-15, D-16). | Author's choice after Increment 4: a finished look with less effort. | Accepted | NFR-9, NFR-10, NFR-13 (superseded), NFR-12, NFR-26, NFR-27 |
| D-31 | The theme defaults to the system setting; a three-way switch (Light · System · Dark) overrides it, and the choice is stored in `localStorage`. | A single cycling button; no persistence; keep D-17. | Author's decision after Increment 12: every choice is visible and one click away; a native radio group needs no custom ARIA; storage is local, so NFR-16 still holds. | Accepted | NFR-11, NFR-27 |

---

## 6. Quality gates

Script names are the planned names; they are fixed when the project is set up.

| ID | Gate | Threshold | Command | Runs in |
|---|---|---|---|---|
| G-1 | Static checks: type-check (strict), lint (including NFR-15 and NFR-20 rules), formatting. | Zero errors, zero warnings. | `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | verify, CI |
| G-2 | Unit, property and component tests with coverage. | All pass; domain 100% lines and branches; whole project ≥ 90% lines, branches, functions, statements. | `pnpm test` | verify, CI |
| G-3 | Spec traceability. | Fails if: an FR has no test tagged with its ID; an NFR verified by **T** has no tagged test; a D with status Accepted, Proposed or Pending is not referenced by any FR, NFR or gate; a test cites an ID that does not exist. FRs and NFRs are required once their increment is In progress or Done in `docs/PLAN.md` §5; until then they are listed as planned (v0.3). | `pnpm trace` | verify, CI |
| G-4 | **Withdrawn from the MVP in v0.2; backlog.** Mutation testing of the domain layer. | Mutation score ≥ 90%. | — | — |
| G-5 | Continuous integration on every pull request and every push to `main` (D-29): `pnpm verify`, the end-to-end suite (Chromium; both color schemes; axe), and the production build. `main` accepts changes only through pull requests with green CI. GitHub Pages deploys only when all of them pass. | All green. | GitHub Actions workflow | CI |

`pnpm verify` = G-1 + G-2 + G-3 + production build. Gate details: `docs/QUALITY-GATES.md`.

**Test tagging convention.** Every test title starts with the IDs it verifies in square brackets, e.g. `[FR-11] replaces a trailing operator`, or `[FR-23][FR-25] backspace after division by zero returns to the expression`. Acceptance tables in §3 are converted to table-driven tests (Vitest `it.each`, like JUnit `@ParameterizedTest`). Each row keeps the FR ID.

---

## 7. Deliverables and submission

### 7.1 ZIP layout

```
submission.zip   (≤ 5 MB)
├── spec-driven-calculator-main/   ← GitHub's ZIP download of `main`: committed files only
│   ├── README.md
│   ├── docs/ (SPEC, PLAN, QUALITY-GATES, SETUP, adr/, design/)
│   ├── src/ …, tests/ …, e2e/ …, scripts/ …
│   ├── package.json, pnpm-lock.yaml, .nvmrc, tsconfig*.json, config files
│   ├── Dockerfile, compose.yaml
│   └── .github/ …, .claude/ …, .husky/ …
├── TRANSCRIPT.txt         ← added by the author; never committed (Q-8)
├── questionnaire.pdf      ← added by the author; never committed (personal data)
└── cover letter           ← added by the author; points to the transcript and the decisions
```

Not included: `.git/` (Q-7: the README links to the GitHub repository instead), and everything git ignores (`node_modules/`, `dist/`, `coverage/`, reports, caches, raw session exports). There is no packaging script (v0.12).

### 7.2 README outline

1. What it is (one paragraph, screenshot, live URL, link to the GitHub repository).
2. Quick start: live URL · pnpm (`pnpm install --frozen-lockfile`, `pnpm dev`, `pnpm test`, `pnpm verify`) · Docker (`docker compose up`).
3. Using the calculator: behavior summary and the keyboard mapping (FR-30).
4. Architecture: domain and UI layers (D-24), with a short diagram.
5. Testing and quality gates: the test layers and G-1 … G-5, how to run each one.
6. **How AI was used:** tools and models; the workflow (requirements interview → spec → test-driven development with gates); how model output was checked (tests first, gates, documentation checks, cases where the author corrected the model). Short; the transcript and the detailed decisions are in the author's cover letter, outside the repository (v0.12).
7. Project structure.
8. Limitations and out-of-scope items (§1.4).

### 7.3 Transcript procedure

- The author assembles `TRANSCRIPT.txt` from the session exports and adds it to the ZIP. It is never committed (Q-8, v0.12).
- `TRANSCRIPT.txt` contains every AI session of the project in time order, starting with the first prompt of the first session.
- Each session starts with a header: date, tool, model, session identifier.
- Subagent work appears as the report it returned to the main session. If the tool can export subagent conversations, they are appended in an annex.
- How sessions are exported and combined: Q-1 (answered in v0.2: Claude Code's `/export [filename]` writes a session as plain text; combining them is the author's step, v0.12).

### 7.4 Submission checklist

- [ ] `pnpm verify` passes on a clean clone; CI is green; the live URL works.
- [ ] `docker compose up` works on a machine without Node.
- [ ] Inspection items checked: NFR-12, NFR-14, the Lovable styling applied (D-30), NFR-17, NFR-21 … NFR-24.
- [ ] README complete (§7.2); `TRANSCRIPT.txt` complete (§7.3); cover letter written.
- [ ] Questionnaire PDF filled in by the author.
- [ ] ZIP = GitHub's download of `main` + transcript, questionnaire, cover letter; ≤ 5 MB (NFR-25).

---

## 8. Open questions

Each question is closed by updating the decision it belongs to (status Accepted) and noting it in the change log.

| ID | Question | Blocks | How it will be resolved |
|---|---|---|---|
| Q-1 | How are Claude Code sessions exported to text, and how are several sessions and subagent work combined into one file? | §7.3, DL-3 | **Answered (v0.2):** `/export [filename]` exports the current session as plain text (code.claude.com/docs/en/commands). Combining sessions: done by the author outside the repository (v0.12). |
| Q-2 | Which decimal library? It needs arbitrary precision, division to a given number of significant digits, half-up rounding, and must be small and maintained. Candidates: big.js, decimal.js. | D-2 | **Closed (v0.2):** decimal.js; precision is in significant digits (ADR-0005). |
| Q-3 | Current versions and recommended setup for Vitest, React Testing Library and user-event, fast-check, Playwright, Stryker, and the axe integrations (component and end-to-end). Which build tool (expected: Vite)? | D-13, D-23 | **Closed (v0.2):** Vite 8, Vitest 5, RTL 16, user-event 14, fast-check 4, Playwright 1.66, axe-core 4.14; Stryker in the backlog (ADR-0007, `docs/PLAN.md` §2). |
| Q-4 | Which Node.js version is the current Active LTS? | D-20 | **Closed (v0.2):** Node 26 "Lithium", Active LTS since 2026-10-28 (ADR-0002). |
| Q-5 | GitHub Pages: is a public repository needed on the author's plan; deployment with GitHub Actions; the Vite `base` path. | D-22 | **Answered (v0.2):** on GitHub Free, Pages needs a public repository; deploy with GitHub Actions; `base` = `/<repo>/` (set in CI only). |
| Q-6 | Docker base image and how to serve the production build (static web server vs. `vite preview`). | D-21 | **Answered (v0.3):** build on `ghcr.io/pnpm/pnpm:12.29.0` with Node 26; serve with `nginx/nginx-unprivileged:1.30-alpine`, a static server (ADR-0009). |
| Q-7 | Include `.git/` in the ZIP (shows the history) or leave it out (size)? | §7.1 | **Answered (v0.12):** left out; the README links to the GitHub repository for the history. Measured: committed files zip to 1.48 MB. |
| Q-8 | Should `TRANSCRIPT.txt` be committed to the public repository, or only added to the ZIP? It may contain local paths and personal details. | §7.1, §7.3 | **Answered (v0.12):** only in the ZIP, added by the author; the README does not point into it. |
