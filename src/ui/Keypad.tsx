import type { Key } from '../domain/keys.ts';
import { KEY_LAYOUT, type KeyVariant } from './keyLayout.ts';

const VARIANT_CLASSES: Readonly<Record<KeyVariant, string>> = {
  digit: 'bg-key text-text',
  operator: 'bg-key text-text',
  function: 'bg-key-fn text-text',
  equals: 'bg-accent text-on-accent',
};

/** The 4-column key grid (SPEC §4.2, NFR-12). Every button produces a Key (NFR-20). */
export function Keypad({ onKey }: { readonly onKey: (key: Key) => void }) {
  return (
    <div role="group" aria-label="Keypad" className="grid grid-cols-4 gap-2">
      {KEY_LAYOUT.map((spec) => (
        <button
          key={spec.name}
          type="button"
          aria-label={spec.name}
          onClick={() => {
            onKey(spec.key);
          }}
          className={`rounded-calc min-h-12 text-2xl ${VARIANT_CLASSES[spec.variant]} ${spec.wide === true ? 'col-span-2' : ''}`}
        >
          {spec.label}
        </button>
      ))}
    </div>
  );
}
