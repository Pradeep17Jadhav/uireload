# Collapse

Shows and hides content with a size transition, as for an expandable table row or a details
panel.

```tsx
<Collapse in={expanded} unmountOnExit>
  <MonthlyTable year={year} />
</Collapse>
```

The transition animates a grid track from `0fr` to `1fr`, so the content is never measured in
JavaScript and content that changes size while open stays right. Collapsed content is `inert`
and `aria-hidden`, so it cannot be tabbed into or read.

## Props

| Prop               | Type                         | Default      | Notes                                                      |
| ------------------ | ---------------------------- | ------------ | ---------------------------------------------------------- |
| `in`               | `boolean`                    | —            | Required. Open or collapsed.                               |
| `orientation`      | `"vertical" \| "horizontal"` | `"vertical"` |                                                            |
| `collapsedSize`    | `string \| number`           | `"0px"`      | How much stays visible when collapsed. A number is pixels. |
| `unmountOnExit`    | `boolean`                    | `false`      | Removes the content once the exit has finished.            |
| `onTransitionDone` | `(open: boolean) => void`    | —            | Called when the transition ends.                           |

## Design notes

Names follow the familiar `Collapse` (`in`, `collapsedSize`, `orientation`, `unmountOnExit`);
there is no `timeout` prop, set `--uir-collapse-duration` instead. Provenance is in
`docs/references.md`.

## CSS contract

```
.uir-collapse          data-open, data-orientation, data-partial (collapsedSize above zero)
.uir-collapse__inner   aria-hidden while collapsed
```

Tokens (read, never declared): `--uir-collapse-duration` (default `--uir-duration-slow`).
`--uir-collapse-min` is set inline from `collapsedSize`.

## Accessibility

- Collapsed content is `inert` and hidden from assistive technology.
- The control that toggles it should carry `aria-expanded` and `aria-controls`.
- Reduced motion turns the transition off.

## Styling parts

Pass `classNames` to add a class to any part. It is added next to the stable class, never instead
of it, so the library's own rules still apply and yours win by coming later or being more specific.

| `classNames` key | Stable class           |
| ---------------- | ---------------------- |
| `root`           | `.uir-collapse`        |
| `inner`          | `.uir-collapse__inner` |

State is exposed as `data-*` attributes on these elements (see above), so style states with
selectors such as `.my-class[data-disabled]` rather than extra props.
