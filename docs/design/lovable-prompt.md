# Lovable prompt (Increment 8, D-30)

Built from the author's preparation notes and [design-questionnaire.md](design-questionnaire.md). Paste everything below the line into Lovable, and attach `examples/01-simplistic-design.png` and `examples/02-8bit-like-graphics.jpg`.

---

Design a single-screen calculator UI. This is a visual mockup only: no business logic, no backend, no auth, no database, no routing. Use React and Tailwind utility classes only. Don't use a component library, shadcn/ui, an icon package or images.

## What it is

A four-operation calculator. It has a two-line display and a fixed keypad. Nothing else: no history panel, mode tabs, mic button, sidebar, navigation, illustrations or theme toggle.

### Keypad: 4 columns × 5 rows, exactly this order

| Col 1 | Col 2 | Col 3 | Col 4 |
|---|---|---|---|
| `AC` | | `⌫` | `÷` |
| `7` | `8` | `9` | `×` |
| `4` | `5` | `6` | `−` |
| `1` | `2` | `3` | `+` |
| `±` | `0` | `.` | `=` |

Use these exact Unicode labels: `−` is U+2212, `×` is U+00D7, `÷` is U+00F7, `⌫` is U+232B. The key groups are:
- **Digits** and `.`
- **Function keys:** `AC`, `⌫`, `±`
- **Operators:** `÷ × − +`
- **Equals:** `=`

### Display: two lines, right-aligned

- **Main line:** large. It shows the expression being typed, the result, or the error message.
- **Secondary line:** small and muted, above the main line. It is empty while typing. After `=` it shows the evaluated expression followed by ` =`.
- Operators have one space on each side. Negative numbers use `−` with no space. Thousands are grouped with `,`.

## States to show side by side, each in a light and a dark theme

1. **Typing** (operator active): main `12 + 3 ×`, secondary empty. The `×` key is in its **active operator** state, which must look different from the other operators.
2. **After "="**: secondary `12 + 3 × 4 =`, main `24`.
3. **Error**: secondary `7 ÷ 0 =`, main `Can't divide by zero` in the error colour.
4. **Very long value**: main `999,999,999,999 × 999,999,999,999 + 123,456,789,012` while typing. The main line font shrinks from 2.5rem to a minimum of 1.5rem and then wraps onto more lines. It is never clipped and never ends with an ellipsis. Also show the result `9.99999999998e+23` after `=`.
5. **Pressed key**: one key shown mid-press.
6. **Keyboard focus**: one key with a visible focus ring.

The light and dark themes follow `prefers-color-scheme`. For the mockup, show the two themes next to each other instead of adding a toggle.

## Style brief

**Mood:** calm, tactile, retro-futuristic, playful.

**Likes** (reference 1, the pastel calculator):
- A clean, simple design.
- Contrasting colours that are still quite pale, not "crying".
- A slightly retro-futuristic feel.
- Its palette, which I want to keep: white, mint `#62F5BD`, coral `#F69A7B`, pale blue `#B9DDF4`, light grey-lavender, soft pink, pale yellow `#F8F392` and dark grey. Read the final values off the swatches in reference 1.

**Likes** (reference 2, the 8-bit style page):
- Simple, minimal graphics and plain colours.
- The fonts, very much: a monospace face.
- 8-bit-like pseudo-3D with hard shadows.

**Dislikes:**
- Reference 2 is overloaded as a whole page. Take only its key, outline and shadow treatment.
- In reference 1 I'm not sure the light and dark themes have enough contrast. Check yours.

### Must have

- **Pale pastel fills with dark ink:** dark text and outlines on soft fills. Never put white text on a pastel.
- **Thick dark outlines** on the display and keys. A **hard offset shadow with no blur** gives the pseudo-3D look.
- **Keys:** rounded squares (radius 12–16px) with the thick outline. Large tap targets, at least 48×48px.
- **Display:** dominant. A pale blue surface with large, right-aligned numbers in a monospace face with tabular figures.
- **Colour roles:**
  - Coral for operators and `=`.
  - Mint for `AC`.
  - White or very light grey for digits.
  - One accent only.
  - The active operator must stand out from the resting operators, for example with a darker or inverted fill.
- **Dark theme:** the same layout on a dark grey surface, with pale yellow taking the accent role.
- **Press feedback:** the key moves down by the shadow offset and the shadow disappears, as if physically pressed, with a slight darkening. No scaling. The transition takes 100ms or less, and none under `prefers-reduced-motion`.
- **Focus:** a visible focus ring, at least 3:1 against its background.
- **Contrast:** WCAG AA in both themes. Text is at least 4.5:1 against its own fill, including key labels on coral, mint and yellow. Outlines are at least 3:1.
- **Colour is never the only cue:** operators are also recognisable by symbol and position.

### Must avoid

Saturated or neon colours, gradients, blurred or glassy shadows, pale text on a pale background, tiny or tightly packed keys, animation beyond press feedback, scientific-calculator clutter, and more than one accent colour.

## Layout

- Mobile first. The calculator is centred, at most 400px wide, and works at 320px wide with no horizontal scrolling. Show it at about 375px.
- Key gap is about 8px. Use a 4 / 8 / 12 / 16 / 24px spacing scale.

## Fonts

Use one open-licensed font that can be self-hosted as a file, or a system font stack. Name the font you choose. The final app makes no network requests, so I'll host the file myself. Don't depend on a font CDN.

## Put every value in tokens

Define all colours, the radius, shadow offset, outline width and font in one place, as Tailwind v4 `@theme` variables with a light and a dark value. Don't put one-off hex values in components. Use these token names:

| Token | Role |
|---|---|
| `page-bg` | Behind the calculator |
| `body-bg` | Calculator surface |
| `display-bg` | Display surface (pale blue) |
| `text` | Main ink, labels, outlines |
| `text-secondary` | Secondary display line |
| `key-bg` | Digit keys |
| `key-fn-bg` | `AC ⌫ ±` |
| `key-op-bg` | Resting operators |
| `accent` | `=` and the active operator |
| `on-accent` | Text on the accent |
| `focus-ring` | Keyboard focus |
| `error` | Error message |

## Deliver

1. The `@theme` token block with light and dark values.
2. The Tailwind classes for: the page, the calculator body, the display and both of its lines, each key group, the active-operator, pressed, focus and error states, and the shrinking-then-wrapping main line.
3. The contrast ratio for each text and fill pair, in both themes.
4. Light and dark screenshots at about 375px wide.
