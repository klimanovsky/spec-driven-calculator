/**
 * The only module that imports decimal.js (ADR-0005). A private configuration, never the global
 * `Decimal.set`. decimal.js rounds every operation to `precision` significant digits, so `+ − ×`
 * use the maximum (1e9) and are exact (FR-3), like BigDecimal with MathContext.UNLIMITED.
 * Increment 3 adds a 20-digit HALF_UP context for `÷` only (D-3).
 */
import Decimal from 'decimal.js';

export const Dec = Decimal.clone({ precision: 1e9, rounding: Decimal.ROUND_HALF_UP });
export type Dec = InstanceType<typeof Dec>;
