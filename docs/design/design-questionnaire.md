# Design questionnaire (input for the Lovable design, D-30)

The author fills this in before Increment 8. Lovable takes it together with the fixed constraints below. Only the resulting styling is applied to the app: token values in `src/index.css` and Tailwind utilities (D-28, D-30).

## How to fill it in

- Add one `Example` section per design reference. Copy the template block in [Examples](#examples).
- Put screenshots in `docs/design/examples/` as `NN-short-name.png` (or `.jpg`/`.webp`) and link them with a relative path.
- Keep each image under about 300 KB. Screenshots go into the submission ZIP, which must stay under 5 MB (NFR-25).
- Use public references only. No private links or personal data (CLAUDE.md, guardrails).

## Fixed constraints (from the SPEC, not open for preference)

| Topic | Constraint | SPEC |
|---|---|---|
| Key layout | 4 columns × 5 rows: `AC ⌫ ± ÷` / `7 8 9 ×` / `4 5 6 −` / `1 2 3 +` / `0` (2 wide) `. =` (as of SPEC v0.5; since v0.7 the layout follows the Lovable design) | §4.2 |
| Key groups | Digits and `.`; function keys `AC ⌫ ±`; operators `÷ × − +`; accent for `=` and the active operator | §4.2 tokens |
| Display | Secondary line (muted; empty while typing, the evaluated expression and ` =` after a result or error) above the main line (the expression being typed, the result or the error message) | FR-26 |
| Theme | Light and dark, following `prefers-color-scheme`; no toggle | NFR-11 |
| Layout | Centred, max 400 px wide, works at 320 px with no horizontal scroll; main line 2.5 rem shrinking to 1.5 rem, then wrapping, never clipped | NFR-12 |
| Contrast | Must pass axe-core with zero violations in both themes (text ≥ 4.5 : 1) | NFR-8 |
| Fonts | System stack or one self-hosted font file; no font CDN | NFR-16, NFR-21 |
| Labels | Unicode characters as shown; no icon libraries or images | NFR-2, NFR-21 |

## Examples

<!-- Copy this block for each reference. -->

### Example 1: <name>

- **Screenshot:**

  ![Example 1](examples/01-simplistic-design.png)

- **Like:**
  - clean simplistic design
  - contrast colors while being quite pale (not "crying")
  - a kind of both like retro-futuristic design
  - color palette i'd like to preserve for design layout
- **Dislike:**
  - not sure if light/dark themes follow the a11y spec

### Example 2: <name>

- **Screenshot:**

  ![Example 2](examples/02-8bit-like-graphics.jpg)

- **Like:**
  - simplistic minimal graphics
  - i like the fonts very much
  - plain colors
  - 8 bit like graphics with pseudo 3d and shaddows
- **Dislike:**
  - an allover design seems to be a bit overloaded, but it won't be relevant for just calculator layout

## Overall direction

- **Mood (3–5 words):** Calm, tactile, retro-futuristic, playful.
- **Must have:**
  - Pale pastel palette with dark ink: dark text and outlines on soft fills, never white text on a pastel.
  - Thick dark outlines and a hard offset shadow with no blur, which gives the 8-bit pseudo-3D feel.
  - A dominant display: large, right-aligned numbers in a monospace face with tabular figures. A smaller line above shows the expression.
  - Light and dark themes from one set of tokens (follows system preference, with a toggle). The dark theme keeps the same layout and swaps in a dark grey surface with yellow accents.
  - WCAG AA contrast in both themes (text 4.5:1, key outlines and focus ring 3:1), checked rather than assumed.
  - Full keyboard support (digits, operators, Enter, Backspace, Esc) with a visible focus ring, and large touch targets (44px or more).
  - Colour is never the only carrier of meaning: operators and actions are also recognisable by symbol and position.
  - Design tokens (colours, radius, shadow offset, font) live in Tailwind v4 `@theme`, with no one-off hex values in components.
- **Must avoid:**
  - Saturated or neon colours ("crying" palettes), gradients, blurred or glassy shadows.
  - Extra chrome from the examples: history panel, mode tabs (Standard/History), mic button, sidebars, navigation, decorative illustrations. It is a four-operation calculator.
  - Pale text on a pale background, and tiny or tightly packed keys.
  - Animation beyond press feedback. Respect `prefers-reduced-motion`.
  - Scientific-calculator clutter, and more than one accent colour.
- **Accent colour preference (if any):** Coral/salmon (about #F69A7B) for operators and `=`. Mint green (about #62F5BD) is secondary, used only for clear (`C`). Pale blue (about #B9DDF4) is the display surface. Neutral keys are white or very light grey; dark theme adds yellow (about #F8F392). Hex values are read off the screenshots, so pick the final ones from the swatches in example 1.
- **Key shape (square, rounded, circle):** Rounded square (radius about 12–16px) with a thick dark outline. The wide `0` and a tall `+` are optional extras, not requirements.
- **Press feedback (colour change, slight scale, none):** Hard-shadow collapse: on press the key shifts by the shadow offset and the shadow disappears, so it looks physically pressed. A slight darkening of the fill goes with it. No scale. The transition is 100ms or shorter and turned off under `prefers-reduced-motion`.

## What Lovable must return

- Values for both themes for each token role: `page-bg`, `body-bg`, `text`, `text-secondary`, `key-bg`, `key-fn-bg`, `accent`, `on-accent`, `focus-ring`, `error`.
- Corner radius, key gap, spacing scale, key label size, display line sizes, press feedback duration.
- Tailwind classes or CSS for: page, calculator body, both display lines, each key group, the active-operator state, the error state, the press state.
- Screenshots in light and dark at about 375 px wide, saved to `docs/design/lovable/`.

## Outcome (filled in during Increment 8)

| Token | Light | Dark | Contrast (computed) |
|---|---|---|---|
| `page-bg` | | | — |
| `body-bg` | | | — |
| `text` | | | on body: |
| `text-secondary` | | | on body: |
| `key-bg` | | | text on it: |
| `key-fn-bg` | | | text on it: |
| `accent` | | | — |
| `on-accent` | | | on accent: |
| `focus-ring` | | | against body: |
| `error` | | | on body: |
