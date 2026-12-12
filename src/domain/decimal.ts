/**
 * The only module that imports decimal.js (ADR-0005). It exposes only what the domain needs, so no
 * caller can reach `toNumber()` or other float exits, and switching libraries touches one file.
 * Like a Java value class wrapping a BigDecimal it never hands out.
 */
import Decimal from 'decimal.js';

/**
 * A private configuration, never the global `Decimal.set`. decimal.js rounds every operation to
 * `precision` significant digits, so `+ − ×` use the maximum (1e9) and are exact (FR-3), like
 * MathContext.UNLIMITED.
 */
const Exact = Decimal.clone({ precision: 1e9, rounding: Decimal.ROUND_HALF_UP });
type Exact = InstanceType<typeof Exact>;

/** `÷` only: 20 significant digits, half-up (FR-3, D-3), like MathContext(20, HALF_UP). */
const Division = Decimal.clone({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

/** An exact decimal number. Immutable: every operation returns a new value. */
export class Dec {
  private readonly value: Exact;

  private constructor(value: Exact) {
    this.value = value;
  }

  /** A completed operand, exactly as typed (FR-8). */
  static parse(text: string): Dec {
    return new Dec(new Exact(text));
  }

  plus(other: Dec): Dec {
    return new Dec(this.value.plus(other.value));
  }

  minus(other: Dec): Dec {
    return new Dec(this.value.minus(other.value));
  }

  times(other: Dec): Dec {
    return new Dec(this.value.times(other.value));
  }

  /** 20 significant digits, half-up (FR-3). Never called with a zero divisor (FR-23, `hasZeroDivisor`). */
  div(other: Dec): Dec {
    return new Dec(new Exact(Division.div(this.value, other.value)));
  }

  /** Half-up, ties away from zero (FR-4), like BigDecimal.round(new MathContext(n, HALF_UP)). */
  toSignificantDigits(digits: number): Dec {
    return new Dec(this.value.toSignificantDigits(digits, Decimal.ROUND_HALF_UP));
  }

  abs(): Dec {
    return new Dec(this.value.abs());
  }

  /** FR-9, FR-18: the same value with the opposite sign. */
  negated(): Dec {
    return new Dec(this.value.negated());
  }

  /** Like BigDecimal.compareTo(other) < 0. */
  lt(other: Dec): boolean {
    return this.value.lt(other.value);
  }

  /** Like BigDecimal.compareTo(other) >= 0. */
  gte(other: Dec): boolean {
    return this.value.gte(other.value);
  }

  isNegative(): boolean {
    return this.value.isNegative();
  }

  isZero(): boolean {
    return this.value.isZero();
  }

  /** Plain notation, never an exponent; the shortest exact form, so no trailing zeros. */
  toFixed(): string {
    return this.value.toFixed();
  }

  /** Scientific notation with the shortest exact mantissa: `1e+12`, `9.99999999998e+23`, `1e-7`. */
  toExponential(): string {
    return this.value.toExponential();
  }
}
