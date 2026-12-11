/**
 * The calculator's input alphabet (ADR-0004). Buttons and the keyboard both produce a Key and
 * call the same dispatch (NFR-20). Discriminated union on `type`, like a sealed interface in Java.
 */
export type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';
export type Operator = '+' | '−' | '×' | '÷';

export type Key =
  | { readonly type: 'digit'; readonly digit: Digit }
  | { readonly type: 'point' }
  | { readonly type: 'operator'; readonly op: Operator }
  | { readonly type: 'equals' }
  | { readonly type: 'sign' }
  | { readonly type: 'backspace' }
  | { readonly type: 'clear' };
