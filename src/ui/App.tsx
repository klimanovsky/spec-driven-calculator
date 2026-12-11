/**
 * Walking skeleton (Increment 0): the page shell and a display showing 0.
 * Increment 1 replaces the hard-coded value with view(state) from the domain (ADR-0004).
 */
export function App() {
  return (
    <main className="bg-page text-text flex min-h-dvh items-center justify-center p-4 font-sans">
      <section
        aria-labelledby="calc-title"
        className="bg-body rounded-calc w-full max-w-[400px] p-4"
      >
        <h1 id="calc-title" className="sr-only">
          Calculator
        </h1>
        <output aria-label="Display" className="block text-right text-[2.5rem] break-all">
          0
        </output>
      </section>
    </main>
  );
}
