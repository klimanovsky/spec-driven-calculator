# ADR-0006: Styling: Tailwind CSS v4, spec tokens as CSS variables

- **Status:** Accepted
- **Date:** 2026-12-11
- **Spec links:** D-28 (new in SPEC v0.2), D-15 … D-18, NFR-4 … NFR-13, NFR-21

## Context

SPEC §4.2 defines exact color tokens for light and dark themes, spacing, radius, font sizes and a 4-column key grid. The author chose Tailwind CSS for the styling layer.

Checked 2026-12-11: Tailwind CSS **4.3.5** and `@tailwindcss/vite` **4.3.5**. The plugin's peer range is `vite ^5.2 || ^6 || ^7 || ^8`, so it **works with Vite 8** (npm registry; [install guide](https://tailwindcss.com/docs/installation/using-vite)).

## Decision

- Install `tailwindcss` and `@tailwindcss/vite` as **dev dependencies**. They run at build time only and add no runtime dependency (NFR-21 holds).
- Use the v4 CSS-first setup: `@import "tailwindcss";` in `src/index.css` and `tailwindcss()` in `vite.config.ts`. **Not** the v3 pattern (`tailwind.config.js`, PostCSS and autoprefixer, `@tailwind base`), which older tutorials still show.
- Tokens: plain CSS variables named after the SPEC tokens (`--page-bg`, `--key-bg`, `--accent`, …), with the light values in `:root` and the dark values in `@media (prefers-color-scheme: dark)` (NFR-11, no toggle). They are mapped to utilities with `@theme inline { --color-key: var(--key-bg); … }` ([theme docs](https://tailwindcss.com/docs/theme)). Different names on the two sides avoid a variable that refers to itself. Component markup uses only semantic utilities (`bg-key`, `text-accent`), never raw palette classes. That keeps NFR-9 (one accent color) easy to check.
- System font stack with `font-variant-numeric: tabular-nums`. No web fonts (NFR-13).
- Press feedback is `transition-colors duration-100` plus a scale step that only applies under `motion-safe:`, so NFR-7 (reduced motion) holds by construction.
- Focus ring: `focus-visible:outline-2 outline-offset-2 outline-focus-ring` (NFR-4).

### Amendment (2026-12-12, Increment 8, SPEC v0.7, D-30)

The Lovable design (`docs/design/lovable/calculator-deliverables.md`) replaces the hand-written style rules (NFR-9, NFR-10 and NFR-13 are withdrawn):

- **Token names:** the CSS-variable-plus-`@theme inline` structure stays. The utilities take the deliverables' names (`--color-key-bg: var(--key-bg)` → `bg-key-bg`), so their class lists apply verbatim. Shape tokens (`--radius-key`, `--spacing-shadow`, `--border-width-outline`, …) go in a plain `@theme`. The deliverables' `.theme-dark` / `.theme-light` classes and `@apply theme-dark-vars` are mockup-only and are not used: dark values stay under the media query (NFR-11).
- **Font:** JetBrains Mono 500 and 700, self-hosted from `public/fonts/` with `@font-face` (no CDN, no `@fontsource` dependency: NFR-16, NFR-21), falling back to the system monospace stack. This supersedes "system font stack, no web fonts" above.
- **Press feedback:** a `pressed` custom variant (`:active`) moves the key by the hard-shadow offset, removes the shadow and sets 90 % brightness in 75 ms, with `motion-reduce:transition-none`. This supersedes the scale step.
- **Focus ring:** the `key-focus` utility draws a `::after` ring around the raised key and its hard shadow in `focus-ring`. This supersedes the outline ring (NFR-4 is in the backlog).
- **Main-line size (NFR-12, code review R1 on PR #15):** the deliverables' formula, `max(1.5, min(2.5, 27.5 / length))` rem, looks at the length only and was tuned at 375 px. At 320 px it wrapped numbers of 7–11 characters while still at 2.5 rem. The display is a size container instead, and the main line is `clamp(1.5rem, 100cqi / 0.6 / length, 2.5rem)`. That is as large as fits the display's width (a JetBrains Mono glyph is 0.6 em), so the line shrinks first and wraps only at 1.5 rem, at any width. At 375 px it gives the same 2.5 rem for 11 characters as the design.
- **Active operator (NFR-26):** `view` returns `activeOperator`; the key gets `aria-pressed` and the accent, underline and pressed-in classes.

## Consequences

- The contrast ratios in SPEC §4.2 apply as written. Playwright axe checks run in both color schemes (NFR-5, NFR-8).
- No `dark:` class toggling is needed. The CSS variables switch with the media query.
- One CSS file holds every token, so inspection items NFR-9 and NFR-10 can be checked in one place.
