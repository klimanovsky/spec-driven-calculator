import type { Key, Operator } from '../domain/keys.ts';
import { KEYPAD_CELLS, type KeySpec, type KeyVariant } from './keyLayout.ts';

/** Lovable deliverables §2 (D-30): the shared key shape, hard shadow, press travel and focus ring. */
const KEY_BASE =
  'key-focus flex h-16 min-h-12 min-w-12 items-center justify-center rounded-key border-(length:--border-width-outline) border-text font-bold text-text outline-hidden transition-[translate,box-shadow,filter] duration-75 motion-reduce:transition-none';

const RAISED =
  'shadow-[var(--spacing-shadow)_var(--spacing-shadow)_0_0_var(--color-hard-shadow)] pressed:translate-x-(--spacing-shadow) pressed:translate-y-(--spacing-shadow) pressed:shadow-none pressed:brightness-90';

/** NFR-26: accent, underline and the pressed-in look (shifted, no hard shadow). */
const ACTIVE_OPERATOR =
  'bg-accent text-2xl text-on-accent underline decoration-4 underline-offset-6 translate-x-(--spacing-shadow) translate-y-(--spacing-shadow) shadow-none';

const VARIANT_CLASSES: Readonly<Record<KeyVariant, string>> = {
  digit: `${RAISED} bg-key-bg text-2xl`,
  operator: `${RAISED} bg-key-op-bg text-2xl`,
  function: `${RAISED} bg-key-fn-bg text-xl`,
  sign: `${RAISED} bg-key-sign-bg text-xl`,
  equals: `${RAISED} bg-accent text-2xl text-on-accent`,
};

/** Only operator keys are toggle buttons (NFR-26); others get no aria-pressed at all. */
function pressedState(key: Key, active: Operator | null): boolean | undefined {
  return key.type === 'operator' ? key.op === active : undefined;
}

function KeyButton({
  spec,
  activeOperator,
  onKey,
}: {
  readonly spec: KeySpec;
  readonly activeOperator: Operator | null;
  readonly onKey: (key: Key) => void;
}) {
  const pressed = pressedState(spec.key, activeOperator);
  return (
    <button
      type="button"
      aria-label={spec.name}
      aria-pressed={pressed}
      onClick={() => {
        onKey(spec.key);
      }}
      className={`${KEY_BASE} ${pressed === true ? ACTIVE_OPERATOR : VARIANT_CLASSES[spec.variant]}`}
    >
      {spec.label}
    </button>
  );
}

/** The 4-column key grid (SPEC §4.2, NFR-12). Every button produces a Key (NFR-20). */
export function Keypad({
  activeOperator,
  onKey,
}: {
  readonly activeOperator: Operator | null;
  readonly onKey: (key: Key) => void;
}) {
  return (
    <div role="group" aria-label="Keypad" className="grid grid-cols-4 gap-2 font-mono">
      {KEYPAD_CELLS.map((cell, index) =>
        cell === 'empty' ? (
          <div key={`empty-${String(index)}`} aria-hidden="true" />
        ) : (
          <KeyButton key={cell.name} spec={cell} activeOperator={activeOperator} onKey={onKey} />
        ),
      )}
    </div>
  );
}
