import { useReducer } from 'react';
import { reduce } from '../domain/reducer.ts';
import { initialState } from '../domain/state.ts';
import { view } from '../domain/view.ts';
import { Display } from './Display.tsx';
import { Keypad } from './Keypad.tsx';
import { useKeyboard } from './useKeyboard.ts';

/**
 * The calculator: the domain reducer behind React's useReducer (ADR-0004). The UI renders
 * view(state) and turns button presses and physical keys into Keys through one dispatch (NFR-20);
 * it holds no calculator logic.
 */
export function App() {
  const [state, dispatch] = useReducer(reduce, initialState);
  useKeyboard(dispatch);
  const model = view(state);
  return (
    <main className="bg-page-bg text-text min-h-dvh px-4 py-8 font-mono">
      <section
        aria-labelledby="calc-title"
        className="rounded-body border-(length:--border-width-outline) border-body-outline bg-body-bg mx-auto w-full max-w-[400px] p-4 shadow-[6px_6px_0_0_var(--color-hard-shadow)]"
      >
        <h1 id="calc-title" className="sr-only">
          Calculator
        </h1>
        <Display model={model} />
        <Keypad activeOperator={model.activeOperator} onKey={dispatch} />
      </section>
    </main>
  );
}
