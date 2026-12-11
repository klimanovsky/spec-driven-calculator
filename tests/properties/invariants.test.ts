import { fc, test } from '@fast-check/vitest';
import { describe, expect, it } from 'vitest';
import planMarkdown from '../../docs/PLAN.md?raw';
import type { Operator } from '../../src/domain/keys.ts';
import { reducerDriver } from '../golden/reducerDriver.ts';
import { parsePlanIncrements, parseScope, play } from '../golden/runner.ts';
import {
  expectedOutcome,
  type Expression,
  expressionKeys,
  operandText,
  operandValue,
  parseDisplay,
  significantDigits,
  type TypedOperand,
} from './oracle.ts';

/**
 * Property-based invariants named in SPEC §3 (FR-2, FR-3, FR-28), driven through key sequences at
 * the reducer level with the golden runner and checked against the reference evaluator
 * (oracle.ts). Like the golden cases, an invariant runs in the gates once its PLAN §5 increment
 * has started, and always under `pnpm evals` (GOLDEN_SCOPE=all). Not registered before: nothing
 * is skipped.
 */
const scope = parseScope(import.meta.env.GOLDEN_SCOPE);
const plan = parsePlanIncrements(planMarkdown);
const due = (increment: number): boolean => scope === 'all' || plan.started.has(increment);

// ---- Generators ----

/** A typed entry within FR-7: at most 12 digits (the leading 0 of "0." not counted), maybe ± (from Inc 5). */
const typedOperand: fc.Arbitrary<TypedOperand> = fc
  .integer({ min: 1, max: 12 })
  .chain((length) =>
    fc.record({
      digits: fc.bigInt({ min: 0n, max: 10n ** BigInt(length) - 1n }),
      scale: fc.integer({ min: 0, max: 12 }),
      // Negative operands are typed with ± (FR-9), so they join once Increment 5 starts (author, Inc 3).
      negative: due(5) ? fc.boolean() : fc.constant(false),
    }),
  )
  .map(({ digits, scale, negative }) => ({ text: operandText(digits, scale), negative }));

const nonZero = (operand: TypedOperand): boolean => operandValue(operand).n !== 0n;

function expressionOf(ops: readonly Operator[]): fc.Arbitrary<Expression> {
  return fc
    .array(typedOperand, { minLength: 2, maxLength: 5 })
    .chain((operands) =>
      fc.record({
        operands: fc.constant(operands),
        operators: fc.array(fc.constantFrom(...ops), {
          minLength: operands.length - 1,
          maxLength: operands.length - 1,
        }),
      }),
    )
    .filter(({ operands, operators }) =>
      operators.every((op, i) => op !== '÷' || nonZero(operands[i + 1] ?? operands[0] ?? typed0)),
    );
}
const typed0: TypedOperand = { text: '0', negative: false };

/** Any mix of the four operators, divisors not zero. */
const anyExpression = expressionOf(['+', '−', '×', '÷']);
/** Only × and ÷: magnitudes from about 10⁻⁷² to 10⁷², so both notations of FR-28 occur. */
const scalingExpression = expressionOf(['×', '÷']);

const FIXED = /^−?(0|[1-9]\d{0,2}(,\d{3})*)(\.\d*[1-9])?$/;
const SCIENTIFIC = /^−?[1-9](\.\d*[1-9])?e[+-][1-9]\d*$/;

async function mainLine(keys: string): Promise<string> {
  return (await play(reducerDriver(), 'buttons', keys)).main;
}

/** The main line shows what the reference evaluation says: the number, or the error message. */
async function expectReferenceResult(expression: Expression): Promise<string> {
  const main = await mainLine(expressionKeys(expression));
  const outcome = expectedOutcome(expression);
  if (outcome.kind === 'error') expect(main).toBe(outcome.message);
  else expect(parseDisplay(main), `main line "${main}"`).toEqual(outcome.value);
  return main;
}

// ---- Invariants, each with the PLAN §5 increment that makes it pass ----

const INVARIANTS: readonly { readonly increment: number; readonly register: () => void }[] = [
  {
    increment: 3,
    register: () => {
      test.prop([anyExpression])(
        '[FR-2] the result matches a reference evaluation with × ÷ before + − (and FR-3, FR-4 rounding)',
        async (expression) => {
          await expectReferenceResult(expression);
        },
      );
    },
  },
  {
    increment: 3,
    register: () => {
      test.prop([typedOperand, typedOperand])(
        '[FR-3] a + b − b = a for any typed a and b',
        async (a, b) => {
          const keys = expressionKeys({ operands: [a, b, b], operators: ['+', '−'] });
          const main = await mainLine(keys);
          expect(parseDisplay(main), `${keys} → "${main}"`).toEqual(operandValue(a));
        },
      );
    },
  },
  {
    increment: 3,
    register: () => {
      test.prop([anyExpression])(
        '[FR-28] a result never has more than 12 significant digits',
        async (expression) => {
          const main = await mainLine(expressionKeys(expression));
          const shown = parseDisplay(main);
          // From 10¹² up, FR-28 switches to scientific notation (Increment 6); until then such a
          // result shows in fixed notation with trailing integer zeros (author, Inc 3).
          const magnitude = shown === undefined ? 0n : shown.n < 0n ? -shown.n : shown.n;
          const fixedRange = shown !== undefined && magnitude < 10n ** 12n * shown.d;
          if (shown !== undefined && (due(6) || fixedRange))
            expect(significantDigits(main)).toBeLessThanOrEqual(12);
        },
      );
    },
  },
  {
    increment: 6,
    register: () => {
      test.prop([scalingExpression])(
        '[FR-28] the notation matches the range: fixed for 0 and 10⁻⁶ ≤ |x| < 10¹², scientific otherwise',
        async (expression) => {
          const main = await expectReferenceResult(expression);
          const outcome = expectedOutcome(expression);
          if (outcome.kind === 'error') return;
          const { n, d } = outcome.value;
          const magnitude = n < 0n ? -n : n;
          const fixed = n === 0n || (magnitude * 10n ** 6n >= d && magnitude < d * 10n ** 12n);
          expect(main).toMatch(fixed ? FIXED : SCIENTIFIC);
        },
      );
    },
  },
];

describe('property invariants (SPEC §3)', () => {
  it('[D-23] every invariant names an increment that PLAN §5 defines', () => {
    for (const { increment } of INVARIANTS) expect(plan.known.has(increment)).toBe(true);
  });

  for (const invariant of INVARIANTS) if (due(invariant.increment)) invariant.register();
});
