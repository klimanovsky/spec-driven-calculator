import type { DisplayModel } from '../domain/view.ts';
import { mainLineSize } from './mainLineSize.ts';

/**
 * The two display lines (FR-26) on the recessed display (Lovable deliverables §2, D-30). Renders
 * view(state) as is; it formats nothing. The main line shrinks, then wraps, never clipped (NFR-12).
 * The test ids are the UI contract of the golden runner (ADR-0010).
 */
export function Display({ model }: { readonly model: DisplayModel }) {
  return (
    <div className="rounded-display border-(length:--border-width-outline) border-text bg-display-bg mb-4 flex min-h-36 flex-col justify-end gap-2 p-4 text-right font-mono tabular-nums shadow-[inset_var(--spacing-shadow)_var(--spacing-shadow)_0_0_var(--color-display-shade)]">
      <p
        data-testid="display-secondary"
        className="text-text-secondary min-h-6 text-base font-medium [overflow-wrap:anywhere]"
      >
        {model.secondary}
      </p>
      <output
        aria-label="Display"
        data-testid="display-main"
        className={`block leading-tight font-bold [overflow-wrap:anywhere] ${model.status === 'error' ? 'text-error' : 'text-text'}`}
        style={{ fontSize: `${String(mainLineSize(model.main))}rem` }}
      >
        {model.main}
      </output>
    </div>
  );
}
