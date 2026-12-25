# Design foundations

**The consistency contract.** Every interactive component in UIReload gets its size,
emphasis, intent, shape, typography and state colours from this document and the
tokens it references. A new component does not decide any of these.

Read this before implementing a component. `AGENTS.md` describes the _process_; this
describes the _output_.

---

## 1. Why this document exists

Three sources were read while designing the first components: two widely-used
component libraries and the WAI-ARIA APG. Each makes different choices, and none of them is
internally inconsistent — they are just inconsistent with each other:

|              | One common shape                                  | The other common shape                                                              |
| ------------ | ------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Sizes        | `small` / `medium` / `large`                      | Compact / Cozy (two tiers)                                                          |
| Emphasis     | `variant: text \| outlined \| contained`          | `design: Default \| Transparent \| Emphasized \| Positive \| Negative \| Attention` |
| Intent       | `color: primary \| secondary \| success \| error` | folded into `design`                                                                |
| Toggle group | `exclusive: boolean`, no ARIA role                | `selectionMode: Single \| Multiple`                                                 |

Rather than pick a winner, this document separates the axes the two libraries had
conflated. **Emphasis** (`variant`) is how loud a control is. **Intent** (`tone`) is
what it does. They multiply:

```
ghost / outline / soft / solid   x   primary / secondary / success / warning / danger / info / neutral
```

That is why `variant="danger"` does not exist here: it would mean "louder _and_
destructive", and those are two independent decisions that a consumer sometimes wants
to make differently (`solid` + `danger` is a destructive primary action; `ghost` +
`danger` is a quiet destructive action in a table row).

---

## 2. Sizes

Three tiers. `--uir-control-height-*`, `--uir-control-pad-inline-*`,
`--uir-control-font-size-*`, `--uir-icon-size-*`.

| Size | Height    | Min width | Font size   | Padding (inline) | Icon       | Typical use                       |
| ---- | --------- | --------- | ----------- | ---------------- | ---------- | --------------------------------- |
| `sm` | `1.75rem` | `3rem`    | `0.8125rem` | `0.75rem`        | `1rem`     | Dense toolbars, table row actions |
| `md` | `2.25rem` | `3rem`    | `0.875rem`  | `0.875rem`       | `1.125rem` | **Default.** Everything else.     |
| `lg` | `2.75rem` | `3rem`    | `1rem`      | `1.125rem`       | `1.375rem` | Marketing surfaces, touch-first   |

**Provenance.** `md` at `2.25rem` is the published control height of a widely-used enterprise
design system. 0.4.0 raised `sm` from `1.5rem` to `1.75rem` and tightened the type ladder
(`0.8125` / `0.875` / `1rem`) for the denser, quieter look of the redesign; `sm` still clears
the 24px target minimum with room to spare.

**Naming.** `sm` / `md` / `lg`, rather than the longer `small` / `medium` / `large`. `Size` was
fixed in `src/types.ts` before any component existed, and changing it later would be a
breaking change across the whole library.

**Target size.** Every control height must be at least `1.5rem` (24px), which is
WCAG 2.2 SC 2.5.8 Target Size (Minimum). The smallest tier, `sm`, is `1.75rem` (28px), so the
ladder clears the rule with room to spare while still fitting a dense table row.

**On a touch screen** (`pointer: coarse`) the heights are `2.125rem`, `2.5rem` and `3rem`, a row of a list is
at least `2.75rem`, and a small button inside another control is at least `2rem`. A finger needs more room
than a mouse pointer, and a dense table on a desktop should not pay for it.

**Minimum width** is `3rem` for all sizes, raised from the `2rem` / `2.25rem` found in
comparable systems. It was raised because a fixed minimum should not
depend on label length — otherwise a two-character button is 24px and a four-character
button is 32px, and neighbouring buttons in a group have visibly different widths.

**Density** is orthogonal. `--uir-control-height-*` is not multiplied by
`data-uir-density`; the `compact` preset in `src/theme/tokens.css` adjusts the space
and font tokens, and controls follow the size the consumer asked for. Density changes
rhythm, not target size, because shrinking a target size below 24px is an
accessibility regression.

---

## 3. Emphasis: `variant`

How much visual weight the control carries. Weakest to strongest.

| Variant   | Background  | Border  | Use                                                   |
| --------- | ----------- | ------- | ----------------------------------------------------- |
| `ghost`   | transparent | none    | Tertiary actions, dialogs, table rows.                |
| `outline` | transparent | visible | Secondary actions, toolbars, control groups.          |
| `soft`    | pale tone   | none    | Quiet emphasis: filters, status, a tonal CTA (0.4.0). |
| `solid`   | filled      | visible | The primary action on a screen.                       |

**Default: `outline`.** This is a deliberate divergence: one common shape defaults to the
borderless tier and the other to the bordered one. `outline` was chosen because it
is the safest default for an unknown context: it is visible in a toolbar without
competing with a page's single primary action, and it does not look like a disabled
button when the consumer forgets to pass a variant. A library default should be hard
to get wrong, not loud.

**Rules.**

- `ghost` has no border. It must not rely on colour alone to be distinguishable; its
  label is the affordance.
- `outline` has a border and no fill.
- `solid` is the only variant with a fill, and **the fill must be visible against the
  page**. This matters most for `tone="neutral"`, which has no colour to fill with and
  therefore needs its own surface ramp:

  | Token                  | Light     | Dark      | High contrast |
  | ---------------------- | --------- | --------- | ------------- |
  | `--uir-neutral`        | `#18181b` | `#ededef` | `#000000`     |
  | `--uir-neutral-hover`  | `#27272a` | `#ffffff` | `#1f2937`     |
  | `--uir-neutral-active` | `#09090b` | `#d4d4d8` | `#374151`     |

  In 0.4.0 the neutral `solid` is the inverse of the page (near-black on light, near-white on
  dark), like every other tone's solid fill; the pale `--uir-neutral-soft` belongs to the
  `soft` variant.

  `--uir-surface-raised` is **not** a control fill. It is `#ffffff` in the light scheme,
  and filling a `solid` neutral button with it produced a button pixel-identical to
  `outline` — the ladder collapsed to two steps for the most common tone.
  `tests/button-foundation.test.ts` asserts the rule.

- `ghost` and `outline` must show a **distinct** hover and press. They render on the page
  background and have no fill to darken, so the wash is their only state signal. See
  section 8.1.

  The same reasoning applies to the neutral tone's wash, which cannot borrow
  `--uir-surface`: that is `#f8fafc`, 1.05:1 against a white page, and the neutral tone is
  the default, so this affected more buttons than any other tone.

  | Token                       | Light     | Dark      | High contrast |
  | --------------------------- | --------- | --------- | ------------- |
  | `--uir-neutral-wash`        | `#e2e8f0` | `#334155` | `#e5e7eb`     |
  | `--uir-neutral-wash-active` | `#cbd5e1` | `#475569` | `#d1d5db`     |
  | `--uir-neutral-on-wash`     | `#0f172a` | `#e2e8f0` | `#000000`     |

- The three variants must be distinguishable at every tone. A tone that cannot fill
  visibly needs a surface ramp, not a reuse of a surface token.
- Exactly one `solid` + `primary` control per page region is the intent. Nothing
  enforces this; it is a design-review convention.

---

## 4. Intent: `tone`

What the action means. Independent of `variant`, so every tone exists at every emphasis
level.

| Tone        | Meaning                                       |
| ----------- | --------------------------------------------- |
| `neutral`   | Default. No intent.                           |
| `primary`   | The affirmative path; the brand colour.       |
| `secondary` | A second brand colour for supporting actions. |
| `success`   | Confirms success, or a gain.                  |
| `warning`   | Needs attention but is not destructive.       |
| `danger`    | Destructive or irreversible; a loss.          |
| `info`      | Neutral information that should stand out.    |

**Default: `neutral`.**

Until 0.4.0 there were four tones (`neutral`, `accent`, `positive`, `danger`), and `info`
and `warning` were left out because a tone is only useful if it is guaranteed to render.
0.4.0 keeps that guarantee for all seven: every tone ships a complete role ramp in light,
dark and high contrast, each pair contrast-tested, and `createTheme` derives the full ramp
from one base colour. `accent` became `primary` and `positive` became `success`.

---

## 5. States

Six states. Each has a visual requirement **and** a behavioural one; the behaviour is
the part that is easy to omit.

| State           | Visual                                  | Behaviour                                              |
| --------------- | --------------------------------------- | ------------------------------------------------------ |
| `rest`          | Base tokens.                            | —                                                      |
| `hover`         | Foreground/background shift.            | Pointer only. Suppressed on coarse pointers.           |
| `active`        | Slightly stronger than hover.           | Press feedback, including keyboard press.              |
| `focus-visible` | 2px ring, 2px offset.                   | **Keyboard only.** Never `:focus`.                     |
| `disabled`      | `opacity: var(--uir-disabled-opacity)`. | Not actionable, out of the tab order, still hoverable. |
| `loading`       | Disabled appearance.                    | Not actionable. Accessible name preserved.             |

### 5.1 Hover

Suppressed on coarse pointers, because a hover state that persists after a tap is a
known mobile annoyance:

```css
@media (hover: hover) and (pointer: fine) {
  .uir-button:hover {
    /* … */
  }
}
```

Generated component libraries gate `:hover` the same way, behind a not-touch check.

### 5.2 Focus ring

`--uir-focus-ring-width` (2px), `--uir-focus-ring-offset` (2px),
`--uir-focus-ring-color`. The `.125rem` width and `.0625rem` inset match the values enterprise
systems publish, though some of them add a second inner ring on top.

**`:focus-visible`, never `:focus`.** Showing a ring on mouse click is noise;
removing it on keyboard focus is an accessibility failure. The base layer in
`src/index.css` sets the global default, so a component only overrides the colour.

### 5.3 Disabled — the one that catches everyone

```css
.uir-button:disabled {
  opacity: var(--uir-disabled-opacity);
  cursor: not-allowed;
  /* pointer-events is deliberately NOT set to none */
}
```

Setting `pointer-events: none` on disabled buttons is common, and its consequence is recorded in
that library's own documentation: a disabled button cannot show a tooltip, and the fix requires
overriding the CSS from outside. Enterprise systems instead leave `pointer-events` intact and change
only the cursor. This library does the same, because a tooltip explaining _why_ a control is
disabled is a real and common requirement, and breaking it to obtain a cursor change is a bad
trade.

Disabled controls are out of the tab order (native `<button disabled>` behaviour) and
are exempt from WCAG SC 1.4.3 as inactive user interface components, so the reduced
contrast is conformant.

### 5.4 Loading

Rendered as a disabled control plus a busy indicator. The **accessible name is
preserved** — a loading button must still announce what it is doing.

The loading wrapper must always be in the DOM, not conditionally added, or Google Translate
re-translates the subtree mid-flight and crashes (material-ui#27853). Every component here
renders the wrapper unconditionally and toggles its visibility.

Some libraries additionally offer `loadingDelay` (default `1000`ms) to avoid a flash on fast
responses. **Rejected for v1**: it makes `loading` non-deterministic in tests and in
first paint, and every consumer would have to override it. Recorded as a gap rather
than a silent omission.

---

### 5.5 Cursors

The cursor says what a press would do, so it follows the part under the pointer and not the component.

| Cursor                     | On                                                                                                  |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| `pointer`                  | anything a press acts on: buttons, links, options, tabs, days, switches, the whole rail of a slider |
| `text`                     | a field to type in, with its box around it                                                          |
| `grab`, then `grabbing`    | a handle that moves something, and what is being moved                                              |
| `col-resize`, `row-resize` | the edge between two columns or panels                                                              |
| `crosshair`                | a surface where the exact spot matters, as in the colour area                                       |
| `zoom-in`                  | an image that opens larger                                                                          |
| `progress`                 | a control that is busy                                                                              |
| `not-allowed`              | anything disabled, with every input and button inside it                                            |
| `default`                  | what is only shown: a read-only value, the page you are on                                          |

Three things go wrong often:

- **A native `<button>`, `<input>` or `<textarea>` does not take the cursor of its parent.** The browser gives it one of
  its own, so `not-allowed` on the box around a field has to name the input and the buttons as well.
- **A part with `pointer-events: none` never shows a cursor.** The cursor comes from what is under it. A slider's thumb
  is only drawn, so the rail has the cursor.
- **A drag leaves its handle.** `holdPointer` in `src/internal` ties the pointer to the handle, so the cursor stays until
  it is let go.

## 6. Shape, typography, truncation

| Concern     | Token                        | Value                        | Note                                                    |
| ----------- | ---------------------------- | ---------------------------- | ------------------------------------------------------- |
| Radius      | `--uir-control-radius`       | `--uir-radius-md` (`0.5rem`) | 8px on controls; surfaces use `--uir-radius-lg` (12px). |
| Border      | `--uir-control-border-width` | `1px`                        | Matches the published control border width.             |
| Icon gap    | `--uir-control-gap`          | `0.5rem`                     | Icon-to-label spacing.                                  |
| Font weight | `--uir-control-font-weight`  | `500`                        | The closest widely available weight to Semibold.        |

**Scales.** Radius: `--uir-radius-sm` 6px, `-md` 8px, `-lg` 12px, `-xl` 16px and `-pill`,
all multiplied by `--uir-shape`. Shadows: `--uir-shadow-xs` to `-xl`, layered (a tight contact
shadow plus a soft ambient one), stronger in dark and removed in high contrast. Motion:
`--uir-duration-fast` 100ms, `--uir-duration` 160ms and `--uir-duration-slow` 240ms, all
collapsed to near zero under `prefers-reduced-motion`.
| Truncation | `text-overflow: ellipsis` | - | `white-space:nowrap; overflow:hidden; text-overflow`. |

### Body text and headings

The control ladder above is for _controls_. Body text and headings are a separate scale, because a
control that is 16px tall and a paragraph that is 16px tall are different objects and sharing a scale
between them is how a design ends up with controls that are too loud to sit beside prose.

**Body text.** `--uir-font-size` and `--uir-line-height`, both of which vary by colour scheme
(`1rem / 1.6` light, `0.9375rem / 1.45` dark — a dark scheme needs a slightly smaller size at a
slightly tighter leading to read as the same optical weight). This is what `Text` renders at its
default.

**Headings.** Six levels, `h1` to `h6`, on a descending scale. Two rules:

1. **The level is the heading rank.** `variant="h2"` renders an `<h2>`. The visual size and the
   document outline are the same fact, so they cannot disagree — which is the failure a `<div>` with a
   big font produces: a page whose visual hierarchy says one thing and whose heading structure says
   another, and a screen reader navigating by heading gets the wrong outline.
2. **The scale descends, the weights do not jump.** Every level below `h1` uses the same weight;
   size alone carries the hierarchy. Weight that oscillates — 700, 500, 700 — makes a level look
   more important than the one above it.

| Level | Element | Font size   | Weight | Line height |
| ----- | ------- | ----------- | ------ | ----------- |
| `h1`  | `<h1>`  | `2rem`      | `700`  | `1.2`       |
| `h2`  | `<h2>`  | `1.5rem`    | `600`  | `1.25`      |
| `h3`  | `<h3>`  | `1.25rem`   | `600`  | `1.3`       |
| `h4`  | `<h4>`  | `1rem`      | `600`  | `1.4`       |
| `h5`  | `<h5>`  | `0.875rem`  | `600`  | `1.45`      |
| `h6`  | `<h6>`  | `0.8125rem` | `600`  | `1.5`       |

`h6` is smaller than `h5` but still heavier, so the last two levels do not swap their apparent
importance when a colour scheme tightens the body size.

**Heading line height is tighter than body line height at every level.** A heading is one or two
lines and its leading is only visible as space around it; a body line's leading is what makes the
paragraph readable. Sharing one number between them is why large text in a UI often looks loosely set.

One radius for every control. Mixed radii are the single most common reason a component
family looks unrelated.

**`shape` is the exception a consumer asks for.** Buttons, badges, chips and pagination take `shape`, from `SHAPES` in
`src/foundations.ts`: `rounded` is the radius of the theme, `pill` is round at the ends, and `square` has no rounding. A
component that takes it uses that type and those three names, and members of a group take the shape of the group. To
change every corner in an app, set `--uir-shape` instead.

Controls are **single-line and truncate**. A button that wraps to two lines breaks
every row alignment below it.

---

## 7. Full-width and group behaviour

- **`fullWidth`** fills the container. The only layout-affecting prop on a control.
- **Groups** join controls edge to edge and remove the internal borders:
  `data-grouped` on every member but the first collapses its `border-inline-start`, which is
  also how segmented-button designs do it with `:not(:first-child)`.
- **Groups share one size.** A group takes a single `size`, `variant` and `tone` and
  passes them to its members. Mixing sizes inside a group is not supported; MUI
  inherits the group's size for the same reason.

---

## 8. Colour

There is no palette and no `color` prop. A control's colours come from
`--uir-*` semantic tokens:

```
--uir-<tone>          --uir-<tone>-hover    --uir-<tone>-active   --uir-<tone>-contrast
--uir-<tone>-text     --uir-<tone>-border   --uir-<tone>-soft     --uir-<tone>-on-soft
--uir-<tone>-wash     --uir-<tone>-wash-active                    --uir-<tone>-on-wash
--uir-surface         --uir-surface-raised  --uir-surface-sunken
--uir-text            --uir-text-muted      --uir-text-disabled
--uir-border          --uir-border-strong
```

A tone supplies a **role set**, not a single colour, because a control paints three
states per tone plus a wash for unfilled variants:

| Role                            | Used by                                   |
| ------------------------------- | ----------------------------------------- |
| `--uir-button-fill`             | `solid` background                        |
| `--uir-button-fill-hover`       | `solid` hover                             |
| `--uir-button-fill-active`      | `solid` press, and a pressed solid toggle |
| `--uir-button-on-fill`          | `solid` text                              |
| `--uir-button-tint`             | `ghost` and `outline` text at rest        |
| `--uir-button-tint-border`      | `outline` border                          |
| `--uir-button-tint-wash`        | `ghost` and `outline` hover background    |
| `--uir-button-tint-wash-active` | `ghost` and `outline` press background    |
| `--uir-button-tint-on-wash`     | `ghost` and `outline` text on either wash |

There are deliberately **two** foreground roles at rest, not one. A single per-tone
foreground is correct for `solid` and makes the other two variants' labels invisible:
white-on-blue becomes white-on-white. Since 0.4.0 the base layer maps `[data-tone]` onto
shared `--uir-tone-*` roles once, so every component reads the same role names and a new
tone needs only its ramp in `tokens.css`.

### 8.1 Two kinds of pale fill

`--uir-<tone>-soft` and `--uir-<tone>-wash` are both pale tints of the tone, and they
have **opposite** requirements, so they are not interchangeable:

| Token               | Used for                                                 | Wants to be                                            |
| ------------------- | -------------------------------------------------------- | ------------------------------------------------------ |
| `--uir-<tone>-soft` | the `soft` variant's fill, a selected row, a status chip | as pale as possible — text sits on it permanently      |
| `--uir-<tone>-wash` | an unfilled control's hover and press background         | obvious — it is the only state signal that variant has |

The wash is therefore **two** steps, `-wash` and `-wash-active`, plus an `-on-wash`
foreground. All three exist because of a real defect: `ghost` and `outline` have no fill
to darken, so a single wash token made hover and press render identically, and the press
registered nothing at all — the signal appeared and vanished inside one frame. The static
`-soft` step was 1.05:1 to 1.09:1 against a white page, which is below what an eye reads
as a deliberate fill. The wash ramp clears 1.2:1 on hover and 1.4:1 on press, or the two
states collapse into each other again.

Enterprise systems model the same split: an unfilled variant carries separate background,
hover-background, active-background and hover-text values rather than one shared tint.

`-on-wash` exists because darkening the wash darkens the ground under the label.
A tone that clears 4.5:1 on the page can fall below it on its own `-wash` (the old `accent` reached 4.24:1), so
each tone darkens (light) or brightens (dark) its own label as the wash deepens.

### Contrast is measured, not reviewed

`tests/contrast.test.ts` computes the WCAG 2.x ratio for every tone x variant x scheme
pair, from the token values, and fails below **4.5:1** (SC 1.4.3, normal-size text).
Borders and focus rings are held to **3:1** (SC 1.4.11). Disabled text is exempt, because
SC 1.4.3 exempts inactive controls, and that exemption is asserted rather than assumed.

This exists because a screenshot looked fine while `--uir-success` sat at 3.30:1 and
`--uir-border-strong` at 2.56:1. Both semantic ramps are therefore one step darker than a
conventional 600/400 scale, and the reasons are recorded beside the tokens.

**Never use colour as the only signal.** Selected, invalid and disabled states all
carry an attribute or text as well.

---

## 9. RTL and logical properties

Every control uses logical properties only. `npm run lint:css` fails the build on
physical direction properties. Consequences that specifically affect controls:

- Icon-to-label gap is `gap` or `margin-inline-start`, never `margin-left`.
- Adjacent radius in a group uses `border-start-start-radius`, not `top-left`.
- `fullWidth` and `edge` use `start` / `end`, never `left` / `right`.

See `docs/rtl.md`.

---

## 10. Accessibility baseline

Applies to every component. `docs/accessibility.md` has the full contract; the
control-specific minimum is:

1. A real `<button type="button">` unless the pattern requires something else. `type`
   defaults to `button` so a control inside a form does not submit it by accident.
2. An accessible name. Icon-only controls **require** `aria-label` — there is no
   `label` prop to forget.
3. Complete keyboard support for the APG pattern for that widget.
4. State exposed as `data-*` _and_, when it conveys meaning to assistive technology, as
   the correct ARIA attribute (`aria-pressed`, `aria-checked`, `aria-expanded`).
5. `axe` reports zero violations.

---

## 11. Adding a component that conforms

1. Read the APG pattern. Note role, states, keyboard.
2. Read both reference counterparts per `AGENTS.md`.
3. Import `Variant`, `Tone`, `Size` from `uireload`. Do not invent new values.
4. Style from `--uir-control-*` and `--uir-icon-size-*`. Do not hardcode a dimension.
5. Implement all six states in section 5.
6. Add the CSS contract to `docs/foundations.md` if you need a _new_ shared dimension.
   If you only need a new value for an existing dimension, add a token.
7. A token that only one component uses does not go in `tokens.css`. Put it in the
   component's own stylesheet, prefixed `--uir-<component>-`.

Step 7 is the rule that keeps this document from becoming a dumping ground.

---

## 12. Machine-readable

| What                      | Where                                                |
| ------------------------- | ---------------------------------------------------- |
| `Variant`, `Tone`, `Size` | `src/foundations.ts`                                 |
| Token names               | `CONTROL_TOKENS` in `src/foundations.ts`             |
| Token values              | `src/theme/tokens.css`                               |
| Enforced rules            | `scripts/check-css.mjs`, `tests/conventions.test.ts` |

`tests/conventions.test.ts` asserts every `CONTROL_TOKENS` entry exists in
`tokens.css`, so the two cannot drift.
