import type { DisplayModel } from '../domain/view.ts';

/**
 * The two display lines (FR-26). Renders view(state) as is; it formats nothing. The test ids are
 * the UI contract of the golden runner (ADR-0010).
 */
export function Display({ model }: { readonly model: DisplayModel }) {
  return (
    <div className="mb-4 text-right">
      <p data-testid="display-secondary" className="text-text-secondary min-h-6 text-base">
        {model.secondary}
      </p>
      <output
        aria-label="Display"
        data-testid="display-main"
        className="block text-[2.5rem] break-all tabular-nums"
      >
        {model.main}
      </output>
    </div>
  );
}
