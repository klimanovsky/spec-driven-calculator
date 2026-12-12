# ADR-0011: Theme switch with `light-dark()`, `color-scheme` and a `data-theme` override

- **Status:** Accepted (switch, order and persistence chosen by the author on 2026-12-12)
- **Date:** 2026-12-12
- **Spec links:** D-31 (supersedes D-17), NFR-11, NFR-27, NFR-16, NFR-21, §4.2
- **Amends:** [ADR-0006](0006-styling-tailwind.md) (where the dark token values live)

## Context

Through SPEC v0.9 the theme followed `prefers-color-scheme` only (D-17). In v0.10 the author asked for a manual switch: Light · System · Dark in that order, a segmented control, and the choice remembered on the device. System stays the default.

The tokens are CSS variables (ADR-0006). Before this change the 7 tokens that differ in dark were set again inside `@media (prefers-color-scheme: dark)`. An override needs dark values under two conditions: OS dark with System, or Dark chosen by the user. Writing the block twice would duplicate every dark value.

## Decision

1. **One declaration per token.** Tokens that change in dark use `light-dark(<light>, <dark>)`. `:root` sets `color-scheme: light dark`, so with no override `light-dark()` follows the OS. `:root[data-theme='light']` and `:root[data-theme='dark']` set `color-scheme` to one value, which overrides it. Native controls and scrollbars follow the same scheme. `light-dark()` has been Baseline Widely available since May 2024 ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/light-dark)), so it fits NFR-17.
   In the production build Tailwind's Lightning CSS step rewrites `light-dark()` into its `--lightningcss-light` / `--lightningcss-dark` fallback, and it rewrites the `color-scheme` declarations to match, the `data-theme` rules included (checked in `dist/assets/*.css`). `:root[data-theme=…]` is more specific than the `:root` inside its `prefers-color-scheme` media rule, so the override still wins. The e2e tests run against this build.
2. **No Tailwind `dark:` variant.** The [Tailwind v4 dark mode docs](https://tailwindcss.com/docs/dark-mode) override the `dark` variant with a class. Components here use only token utilities (`bg-page-bg`) and no `dark:` classes, so the token layer is the only place that changes.
3. **The preference is UI state, not domain state.** `src/ui/theme.ts` holds `ThemePreference = 'light' | 'system' | 'dark'`, a pure `parseThemePreference` (anything unknown means System), and `applyTheme`, which sets or removes `data-theme` and the `localStorage` key `calculator.theme`. Storage access is wrapped, because it can throw (private mode or blocked storage). With storage blocked, even reading `window.localStorage` throws, so `browserStorage()` is the only way the app reaches it and returns a no-op storage then (review R1). Then the app falls back to System and still works. `localStorage` is not a network request, so NFR-16 holds.
4. **Applied before the first render, without an inline script.** Tailwind suggests an inline `<head>` script to avoid a flash. Here `main.tsx` applies the stored preference before `createRoot().render`: until then `#root` is empty and only the canvas shows, which already follows `color-scheme`. Every line of theme code stays under typecheck, lint and tests.
5. **Control.** Native radio inputs (`fieldset`, `legend` "Theme", three `input type="radio"` with sr-only names), styled as the Lovable theme slider (SPEC v0.11, `docs/design/lovable-with-theme-slider/`). That means a recessed track, a raised knob that follows the checked value (`data-position`), and the marks ☀ ◐ ☾ as SVG below it, in a row inside the calculator body above the display. Arrow keys, the radiogroup role and the checked state come from the browser, with no custom ARIA. The design's buttons with `role="radio"` and its Home/End keys were not adopted (author's decision, 2026-12-12). `useKeyboard` handles only the keys `toKey` maps, so the arrows and Space keep their native behaviour.

## Consequences

- Every dark value stays in one place, next to its light value.
- The e2e suite already runs in both emulated schemes. New e2e tests check that Light and Dark override the emulated scheme and that the choice survives a reload, with axe at zero in each.
- No new dependency (NFR-21), no gate-file change, and no golden-row change.
