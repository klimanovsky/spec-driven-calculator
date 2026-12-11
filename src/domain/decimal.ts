/**
 * The only module that imports decimal.js (ADR-0005). A private configuration, never the global
 * `Decimal.set`: like a `MathContext(20, RoundingMode.HALF_UP)` shared by every BigDecimal.divide.
 */
import Decimal from 'decimal.js';

export const Dec = Decimal.clone({ precision: 20, rounding: Decimal.ROUND_HALF_UP });
export type Dec = InstanceType<typeof Dec>;
