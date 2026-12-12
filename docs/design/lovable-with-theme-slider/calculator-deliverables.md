# Pastel Pixel Calculator: deliverables

Font: **JetBrains Mono** (SIL OFL 1.1), weights 500 and 700. It's bundled from the `@fontsource/jetbrains-mono` npm package, so the app makes no CDN request. Figures use `tabular-nums`.

## 1. `@theme` token block (light and dark)

Light values live in `@theme`. Dark values apply under `prefers-color-scheme: dark`. In the mockup, `.theme-dark` and `.theme-light` force one theme so both can be shown side by side.

```css
@import "tailwindcss";
@import "@fontsource/jetbrains-mono/500.css";
@import "@fontsource/jetbrains-mono/700.css";

/* ---------- Light (default) ---------- */
@theme {
  /* Required tokens */
  --color-page-bg:        #f6f3f1;
  --color-body-bg:        #ffffff;
  --color-display-bg:     #b9ddf4;
  --color-text:           #232326;
  --color-text-secondary: #3d4856;
  --color-key-bg:         #ecebf4;
  --color-key-fn-bg:      #62f5bd; /* AC, ⌫ */
  --color-key-op-bg:      #fbc6b3; /* pale coral */
  --color-accent:         #f69a7b; /* coral: = and active operator */
  --color-on-accent:      #232326;
  --color-focus-ring:     #232326; /* inverted per theme = body ink */
  --color-error:          #9e2416;

  /* Added tokens */
  --color-key-sign-bg:    #f9cdd6; /* ±, soft pink */
  --color-body-outline:   #232326;
  --color-hard-shadow:    #a19dae; /* soft lavender-grey */
  --color-display-shade:  #86b6d8; /* inset shadow of the recessed display */

  /* Shape and type */
  --radius-key:           14px;
  --radius-display:       16px;
  --radius-body:          28px;
  --spacing-shadow:       4px;   /* hard shadow offset = press travel */
  --spacing-focus-gap:    4px;
  --border-width-outline: 3px;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

  /* Theme slider (Light / System / Dark) */
  --color-toggle-text:        #232326; /* ☀ ◐ ☾ marks */
  --color-toggle-track-bg:    #e4e1ec; /* recessed track */
  --color-toggle-thumb-bg:    var(--color-key-bg);
  --radius-toggle:            12px;    /* track */
  --radius-toggle-thumb:      10px;
  --border-width-cap:         2px;     /* track and knob outline */
  --spacing-toggle-thumb:     26px;    /* knob width = one position */
  --spacing-toggle-seg:       var(--spacing-toggle-thumb);
  --spacing-toggle-inset:     2px;     /* track depth (inset shadow) */
  --spacing-toggle-shadow:    2px;     /* knob hard shadow */
  --spacing-toggle-track-h:   34px;
  --spacing-toggle-h:         60px;    /* track + marks row */
  --spacing-toggle-mark-size: 15px;    /* visible mark height */
  --spacing-toggle-mark-bottom: 0px;
  --text-toggle-mark-source:  24px;    /* glyph size before scaling to mark-size */
}

/* ---------- Dark ---------- */
@utility theme-dark-vars {
  --color-page-bg:      #18181b;
  --color-body-bg:      #38383c;
  --color-key-op-bg:    #f69a7b; /* coral */
  --color-accent:       #f8f392; /* pale yellow */
  --color-focus-ring:   #ecebf4;
  --color-body-outline: #ecebf4;
  --color-hard-shadow:  #1f1f22;
  --color-toggle-text:      #ecebf4;
  --color-toggle-track-bg:  #242427;
  /* display-bg, text, text-secondary, key-bg, key-fn-bg, key-sign-bg,
     on-accent, error, display-shade, toggle-thumb-bg and all sizes
     keep their light values */
}
@media (prefers-color-scheme: dark) {
  :root:not(.theme-light) { @apply theme-dark-vars; }
}
.theme-dark { @apply theme-dark-vars; } /* mockup only */
```

| Token | Light | Dark |
|---|---|---|
| `page-bg` | `#F6F3F1` | `#18181B` |
| `body-bg` | `#FFFFFF` | `#38383C` |
| `display-bg` | `#B9DDF4` | `#B9DDF4` |
| `text` | `#232326` | `#232326` |
| `text-secondary` | `#3D4856` | `#3D4856` |
| `key-bg` | `#ECEBF4` | `#ECEBF4` |
| `key-fn-bg` (AC ⌫) | `#62F5BD` | `#62F5BD` |
| `key-sign-bg` (±), added | `#F9CDD6` | `#F9CDD6` |
| `key-op-bg` | `#FBC6B3` | `#F69A7B` |
| `accent` | `#F69A7B` | `#F8F392` |
| `on-accent` | `#232326` | `#232326` |
| `focus-ring` | `#232326` | `#ECEBF4` |
| `error` | `#9E2416` | `#9E2416` |
| `body-outline`, added | `#232326` | `#ECEBF4` |
| `hard-shadow`, added | `#A19DAE` | `#1F1F22` |
| `display-shade`, added | `#86B6D8` | `#86B6D8` |
| `toggle-text`, added | `#232326` | `#ECEBF4` |
| `toggle-track-bg`, added | `#E4E1EC` | `#242427` |
| `toggle-thumb-bg`, added | = `key-bg` `#ECEBF4` | = `key-bg` `#ECEBF4` |

**Differences from the original token list:** `±` has its own `key-sign-bg` instead of sharing `key-fn-bg`. Three tokens were also added. `body-outline` and `hard-shadow` are needed because dark ink wouldn't show on the dark body. `display-shade` is the inset shadow of the recessed display. The `toggle-*` tokens, `radius-toggle*`, `border-width-cap` and `spacing-toggle-*` belong to the theme slider. Its sizes are the same in both themes.

In code, the slider's track colours are written in oklch (`oklch(0.915 0.015 298.5)` light, `oklch(0.262 0.006 286.0)` dark). The hex values above are the same colours.

## 2. Tailwind classes

| Part | Classes |
|---|---|
| Page | `min-h-screen bg-page-bg px-4 py-8` |
| Calculator body | `mx-auto w-full max-w-[400px] rounded-body border-(length:--border-width-outline) border-body-outline bg-body-bg p-4 shadow-[6px_6px_0_0_var(--color-hard-shadow)]` |
| Display (recessed) | `flex min-h-36 flex-col justify-end gap-2 rounded-display border-(length:--border-width-outline) border-text bg-display-bg p-4 text-right font-mono tabular-nums shadow-[inset_var(--spacing-shadow)_var(--spacing-shadow)_0_0_var(--color-display-shade)]` |
| Secondary line | `min-h-6 text-base font-medium text-text-secondary [overflow-wrap:anywhere]` |
| Main line | `font-bold leading-tight text-text [overflow-wrap:anywhere]` |
| Keypad grid | `grid grid-cols-4 gap-2 font-mono` |
| Key (base) | `flex h-16 min-h-12 min-w-12 items-center justify-center rounded-key border-(length:--border-width-outline) border-text text-2xl font-bold text-text shadow-[var(--spacing-shadow)_var(--spacing-shadow)_0_0_var(--color-hard-shadow)] transition-[translate,box-shadow,filter] duration-75 motion-reduce:transition-none` |
| Digits and `.` | `bg-key-bg` |
| Function (`AC` `⌫`) | `bg-key-fn-bg text-xl` |
| Sign (`±`) | `bg-key-sign-bg text-xl` |
| Operators (resting) | `bg-key-op-bg` |
| Equals | `bg-accent text-on-accent` |
| Active operator | `bg-accent text-on-accent underline decoration-4 underline-offset-6 translate-x-(--spacing-shadow) translate-y-(--spacing-shadow) shadow-none` plus `aria-pressed="true"` |
| Pressed | `pressed:translate-x-(--spacing-shadow) pressed:translate-y-(--spacing-shadow) pressed:shadow-none pressed:brightness-90` |
| Focus | `outline-hidden key-focus` (the key stays raised) |
| Error | `text-error` |
| Slider row (above display) | `mb-3 flex justify-end pr-(--spacing-shadow)` |
| Slider group | `theme-slider relative font-mono` with `role="radiogroup"` and `data-theme="light\|system\|dark"` |
| Slider track (recessed) | `theme-slider-track track-focus` |
| Slider knob | `theme-slider-thumb` |
| Slider positions | `absolute inset-0 grid grid-cols-3`. Each is a `role="radio"` button: `h-full w-full items-end rounded-toggle p-0 pb-(--spacing-toggle-mark-bottom) font-bold text-toggle-text` |
| Slider mark (☀ ◐ ☾) | `theme-slider-mark` (an SVG, so all three are the same height) |

### Shrinking-then-wrapping main line

The font size scales with the length of the text, from 2.5rem down to a 1.5rem minimum. Below that, the line wraps instead. There's no `truncate`, `overflow-hidden` or ellipsis.

```tsx
const size = Math.max(1.5, Math.min(2.5, (2.5 * 11) / text.length));
<div className="font-bold leading-tight text-text [overflow-wrap:anywhere]"
     style={{ fontSize: `${size}rem` }}>{text}</div>
```

### Custom variants and the focus ring

```css
@custom-variant pressed   (&:active, &[data-pressed]);
@custom-variant kbd-focus (&:focus-visible, &[data-focus]);

/* The ring wraps the raised key AND its hard shadow, so it follows the 3D shape */
@utility key-focus {
  position: relative;
  &:focus-visible::after, &[data-focus]::after {
    content: "";
    position: absolute;
    pointer-events: none;
    top:    calc(-1 * (var(--border-width-outline) + var(--spacing-focus-gap)));
    left:   calc(-1 * (var(--border-width-outline) + var(--spacing-focus-gap)));
    right:  calc(-1 * (var(--border-width-outline) + var(--spacing-focus-gap) + var(--spacing-shadow)));
    bottom: calc(-1 * (var(--border-width-outline) + var(--spacing-focus-gap) + var(--spacing-shadow)));
    border: var(--border-width-outline) solid var(--color-focus-ring);
    border-radius: calc(var(--radius-key) + var(--spacing-focus-gap));
  }
}
```

### Theme slider

```css
.theme-slider {
  width: calc(3 * var(--spacing-toggle-seg) + 2 * var(--border-width-cap) + 2 * var(--spacing-toggle-inset));
  height: var(--spacing-toggle-h);
}
.theme-slider-track {                 /* sits below the body, shallower than the display */
  height: var(--spacing-toggle-track-h);
  border: var(--border-width-cap) solid var(--color-body-outline);
  border-radius: var(--radius-toggle);
  background: var(--color-toggle-track-bg);
  box-shadow: inset var(--spacing-toggle-inset) var(--spacing-toggle-inset) 0 var(--color-hard-shadow);
}
.theme-slider-thumb {                 /* raised knob, no icon */
  position: absolute;
  top: var(--spacing-toggle-inset);
  left: var(--spacing-toggle-inset);
  width: var(--spacing-toggle-thumb);
  height: var(--spacing-toggle-thumb);
  border: var(--border-width-cap) solid var(--color-text);
  border-radius: var(--radius-toggle-thumb);
  background: var(--color-toggle-thumb-bg);
  box-shadow: var(--spacing-toggle-shadow) var(--spacing-toggle-shadow) 0 var(--color-hard-shadow);
  transition: transform 150ms ease;
}
.theme-slider[data-theme="system"] .theme-slider-thumb { transform: translateX(var(--spacing-toggle-seg)); }
.theme-slider[data-theme="dark"]   .theme-slider-thumb { transform: translateX(calc(2 * var(--spacing-toggle-seg))); }
.theme-slider-mark {
  width: var(--spacing-toggle-mark-size);
  height: var(--spacing-toggle-mark-size);
  font-size: var(--text-toggle-mark-source);
  overflow: visible;
}
@media (prefers-reduced-motion: reduce) { .theme-slider-thumb { transition: none; } }

/* Focus ring around the whole track while a position has keyboard focus */
@utility track-focus {
  position: relative;
  &:has(:focus-visible)::after, &[data-focus]::after {
    content: "";
    position: absolute;
    pointer-events: none;
    inset: calc(-1 * (var(--border-width-outline) + var(--spacing-focus-gap)));
    border: var(--border-width-outline) solid var(--color-focus-ring);
    border-radius: calc(var(--radius-toggle) + var(--spacing-focus-gap));
  }
}
```

The slider defaults to System and saves the choice in `localStorage`. Arrow keys, Home and End move between positions.

`data-pressed` and `data-focus` only freeze the states in the mockup. In the real app, `:active` and `:focus-visible` drive them.

## 3. Contrast ratios (WCAG 2.x)

| Pair | Light | Dark | Needed |
|---|---|---|---|
| `text` on `display-bg` | 10.98:1 | 10.98:1 | 4.5 |
| `text-secondary` on `display-bg` | 6.51:1 | 6.51:1 | 4.5 |
| `error` on `display-bg` | 5.41:1 | 5.41:1 | 4.5 |
| `text` on `key-bg` (digits) | 13.25:1 | 13.25:1 | 4.5 |
| `text` on `key-fn-bg` (mint) | 11.43:1 | 11.43:1 | 4.5 |
| `text` on `key-sign-bg` (pink) | 10.99:1 | 10.99:1 | 4.5 |
| `text` on `key-op-bg` | 10.32:1 (pale coral) | 7.33:1 (coral) | 4.5 |
| `on-accent` on `accent` | 7.33:1 (coral) | 13.60:1 (yellow) | 4.5 |
| Key outline (`text`) vs key fills | ≥ 7.33:1 | ≥ 7.33:1 | 3 |
| `body-outline` vs `page-bg` | 14.19:1 | 14.98:1 | 3 |
| `focus-ring` vs `body-bg` | 15.67:1 | 9.87:1 | 3 |
| Slider marks (`toggle-text`) on `body-bg` | 15.67:1 | 9.87:1 | 4.5 |
| Slider track outline vs `body-bg` | 15.67:1 | 9.87:1 | 3 |
| Slider track outline vs `toggle-track-bg` | 12.15:1 | 13.09:1 | 3 |
| Slider knob vs `toggle-track-bg` | 12.15:1 (knob outline) | 13.09:1 (knob fill) | 3 |
| Slider knob outline vs `toggle-thumb-bg` | 13.25:1 | 13.25:1 | 3 |
| Slider focus ring vs `body-bg` | 15.67:1 | 9.87:1 | 3 |

All text passes AA at 4.5:1, and all outlines and the focus ring pass 3:1. Hard shadows and the display's inset shadow are decorative, so the 3:1 rule doesn't apply to them. The 3px ink outline marks every shape edge.

In light, the knob fill and the track are close (1.09:1), so the knob's dark outline (12.15:1) is what shows it. In dark, the knob's outline is close to the track, but its light fill stands out at 13.09:1. Either way, the knob passes 3:1 against the track.

## 4. Screenshots

All are 375px wide, show the Typing state with the current 15px slider marks, and are saved with the project:

- `calculator-light-theme-light-375_v4.png`: light theme, slider on the left (Light).
- `calculator-light-theme-system-375_v4.png`: light theme, slider in the middle (System).
- `calculator-light-theme-dark-375_v4.png`: light theme, slider on the right (Dark).
- `calculator-dark-theme-light-375_v4.png`: dark theme, slider on the left (Light).
- `calculator-dark-theme-system-375_v4.png`: dark theme, slider in the middle (System).
- `calculator-dark-theme-dark-375_v4.png`: dark theme, slider on the right (Dark).
