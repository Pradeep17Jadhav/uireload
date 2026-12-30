# Spinner

An indeterminate busy indicator. A ring that turns, for work that is taking longer than a moment and
whose length is not knowable.

## Design notes

The provenance for this component — which reference implementation backed each non-obvious choice —
is recorded in `docs/references.md`, which is not published.

## Props

| Prop        | Type                                       | Default     | Notes                                                                  |
| ----------- | ------------------------------------------ | ----------- | ---------------------------------------------------------------------- |
| `size`      | `"sm" \| "md" \| "lg" \| number \| string` | `"md"`      | Diameter. A number is pixels, a string any CSS length (0.4.0).         |
| `variant`   | `SpinnerVariant`                           | `"ring"`    | What moves. See [Variants](#variants).                                 |
| `thickness` | `"thin" \| "regular" \| "thick" \| number` | `"regular"` | Ring width, as a fraction of the diameter; a number is pixels (0.4.0). |
| `tone`      | `Tone \| "inherit"`                        | `"primary"` | `inherit` uses the surrounding text colour (0.4.0).                    |
| `label`     | `string`                                   | —           | **Decides the accessibility role.** See below.                         |
| `className` | `string`                                   | —           |                                                                        |
| `ref`       | `Ref<HTMLSpanElement>`                     | —           |                                                                        |

## Variants

| `variant`   | What it draws                            | Suits                                            |
| ----------- | ---------------------------------------- | ------------------------------------------------ |
| `ring`      | Half a ring that turns on a pale one.    | Any wait. The default.                           |
| `comet`     | A ring with a tail that fades out.       | Any wait.                                        |
| `dual-ring` | Two rings that turn against each other.  | Any wait, at `md` or larger.                     |
| `segments`  | Eight strokes, lit one after the other.  | Any wait, in the style of a native indicator.    |
| `orbit`     | A dot that goes round a pale ring.       | A quiet wait on a large, empty area.             |
| `dots`      | Three dots.                              | "Someone is typing", or an answer being written. |
| `bars`      | Three bars.                              | Sound, or a live feed.                           |
| `pulse`     | A disc that grows and fades.             | Waiting for a device, a call or a location.      |
| `ripple`    | Two rings that grow and fade.            | The same as `pulse`.                             |
| `grid`      | Nine squares, lit from corner to corner. | Data that is being worked on.                    |

All ten take `size`, `tone` and `label`. `thickness` sets the line of `ring`, `comet`, `dual-ring`,
`segments`, `orbit` and `ripple`.

## There is no `value` prop, on purpose

A spinner that takes a percentage is a different component, and this is that component. Reporting a
number here would be a lie about something the caller does not know.

The determinate case is [`Loader`](../loader/README.md), and the split is what lets neither component
carry a `mode` flag.

## `label` decides the role, and cannot be merged

| `label` | Output                                 |
| ------- | -------------------------------------- |
| omitted | `aria-hidden="true"`, no role          |
| given   | `role="progressbar"` with `aria-label` |

This is the one decision here that is not a matter of taste. An unlabelled `progressbar` is an
accessibility failure — assistive technology announces a nameless progress indicator — so the two
states cannot be collapsed into one default. Either the spinner names itself or it leaves the tree
entirely.

Omitting `label` gives the **decorative** form, which is the right one for a spinner sitting beside
text that already says what is happening. A second announcement of the same fact is noise, and noise is
what makes live regions get ignored.

Giving `label` gives the **standalone** form, for a spinner that is the only thing on screen saying
work is in flight.

`label` is trimmed and an empty or whitespace-only value is treated as **no** label. An empty string is
not "no name given": passing one would produce a `progressbar` whose accessible name is `""`, which is the
same unlabelled-progressbar failure this prop exists to prevent, reached by the back door. A caller whose
label variable resolved to nothing gets the decorative form.

## `aria-valuenow` is deliberately absent

`role="progressbar"` with no `aria-valuenow` is the specified indeterminate form of the role. The
indeterminate state is not "zero percent" — it is "the value is unknown", and a `progressbar`
reporting `0` claims the first while meaning the second.

`aria-valuetext` is omitted for the same reason: it exists to describe a value, and there is none.

## Two boxes, because a circle has no landmarks

A ring drawn as one circle cannot show rotation: it is symmetric, so turning it in place is
imperceptible. So there are two elements — a full-circle track that does not move, and an arc that
covers half of one and does.

Both rings fill the root exactly, so the arc lies on the track at every size. The ring width is
expressed against the diameter (`--uir-spinner-size`), so the two scale together.

`thickness` scales the ring width proportionally rather than adding a fixed amount, which is what keeps
the gap open at `sm` instead of closing it until the ring reads as a solid disc.

## Keyboard

None. A spinner is not interactive and has no tab stop. In the labelled form it is a single
`progressbar` in the accessibility tree; in the decorative form it is not in the tree at all.

## CSS contract

```
.uir-spinner          the root; data-size (sm | md | lg | custom), data-thickness (… | custom), data-tone, data-variant
.uir-spinner__track   the full ring behind the arc
.uir-spinner__arc     the turning half arc
.uir-spinner__mark    one dot, bar, stroke, disc or square of the variants that have them
```

Component-local tokens: `--uir-spinner-size`, `--uir-spinner-track-width`,
`--uir-spinner-fill`, `--uir-spinner-track`, `--uir-spinner-duration`.

The rotation is a `transform` on the **arc**, not on the root, so it is a compositing change and the
spinner costs no layout and cannot shift its neighbours.

The root is `inline-block`, so a spinner's height comes from its diameter and no line box competes
with it.

## Accessibility

- Labelled: `role="progressbar"` with `aria-label` and **no** `aria-valuenow`.
- Unlabelled: `aria-hidden="true"` and no role.
- `currentcolor` throughout, so the spinner is correct in every colour scheme and in forced colours with
  nothing extra to keep in step.
- Under `prefers-reduced-motion` nothing moves, and each variant stands still in its whole shape. The rotation stops but the arc keeps its gap and its colour, so
  something is still visibly a partial ring rather than a grey circle. A stopped ring with no gap would
  read as "nothing is happening", which is the opposite of the truth.

## Gaps

- **`indeterminate` as an explicit prop.** Not needed: the component is unconditionally indeterminate,
  so there is no other state for a flag to select.
- **A `delay` before appearing.** Both references offer one, and it is a product decision rather than a
  component one — a spinner shown for 80ms and then replaced reads as a flash, but guessing the
  threshold introduces a visible delay for work that is genuinely fast.
- **A `text` / `textPlacement` pair for a caption beside the ring.** Deliberately omitted in favour of
  the caller's own markup: a caption is content, and this component's job is the indicator. Compose a
  `<Text>` beside it.
- **`ui5-busy-indicator`'s blocking form.** That is a region-level overlay that traps interaction, which
  is a different component with a different focus contract. Not built here.

## Styling parts

Pass `classNames` to add a class to any part. It is added next to the stable class, never instead
of it, so the library's own rules still apply and yours win by coming later or being more specific.

| `classNames` key | Stable class          |
| ---------------- | --------------------- |
| `root`           | `.uir-spinner`        |
| `arc`            | `.uir-spinner__arc`   |
| `track`          | `.uir-spinner__track` |
| `mark`           | `.uir-spinner__mark`  |

State is exposed as `data-*` attributes on these elements (see above), so style states with
selectors such as `.my-class[data-disabled]` rather than extra props.
