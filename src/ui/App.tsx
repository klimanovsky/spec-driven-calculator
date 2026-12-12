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
  return (
    <main className="bg-page text-text flex min-h-dvh items-center justify-center p-4 font-sans">
      <section
        aria-labelledby="calc-title"
        className="bg-body rounded-calc w-full max-w-[400px] p-4"
      >
        <h1 id="calc-title" className="sr-only">
          Calculator
        </h1>
        <Display model={view(state)} />
        <Keypad onKey={dispatch} />
      </section>
    </main>
  );
}
