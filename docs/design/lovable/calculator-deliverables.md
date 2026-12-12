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
  /* display-bg, text, text-secondary, key-bg, key-fn-bg, key-sign-bg,
     on-accent, error and display-shade keep their light values */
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

**Differences from the original token list:** `±` has its own `key-sign-bg` instead of sharing `key-fn-bg`. Three tokens were also added. `body-outline` and `hard-shadow` are needed because dark ink wouldn't show on the dark body. `display-shade` is the inset shadow of the recessed display.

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

All text passes AA at 4.5:1, and all outlines and the focus ring pass 3:1. Hard shadows and the display's inset shadow are decorative, so the 3:1 rule doesn't apply to them. The 3px ink outline marks every shape edge.

## 4. Screenshots

`calculator-light-375.png` and `calculator-dark-375.png` are 375px wide, with every state stacked. Both are saved with the project.
