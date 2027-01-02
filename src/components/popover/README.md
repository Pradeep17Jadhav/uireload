# Popover

A surface positioned against an anchor: supplementary content, a small form, a list.

## Design notes

The provenance for this component — which reference implementation backed each non-obvious
choice — is recorded in `docs/references.md`, which is not published.

Keyboard and dismissal follow the WAI-ARIA APG Dialog pattern, implemented by `useFocusTrap` and
`useDismiss` in `src/internal/`.

## Props

| Prop                     | Type                                            | Default              | Notes                                                                                                                         |
| ------------------------ | ----------------------------------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `anchor`                 | `FocusTarget`                                   | —                    | Required without `anchorPosition`. Ref, node, or thunk. Also a virtual rect.                                                  |
| `anchorPosition`         | `{ x: number; y: number }`                      | —                    | Opens at a point of the window, such as the pointer.                                                                          |
| `open`                   | `boolean`                                       | —                    | Controlled. Nothing renders when false.                                                                                       |
| `defaultOpen`            | `boolean`                                       | `false`              | Uncontrolled.                                                                                                                 |
| `prerender`              | `boolean`                                       | `false`              | Keeps the content in the HTML while it is closed, hidden, for search engines.                                                 |
| `onOpenChange`           | `(open: boolean) => void`                       | —                    | Every intended change.                                                                                                        |
| `placement`              | `"top" \| "bottom" \| "start" \| "end"`         | `"bottom"`           | Logical. Flips when it would overflow.                                                                                        |
| `align`                  | `"center" \| "stretch" \| "start" \| "end"`     | `"center"`           | Cross-axis only. `start`/`end` mirror in RTL.                                                                                 |
| `offset`                 | `number`                                        | `8`                  | Anchor edge to surface edge, in pixels.                                                                                       |
| `viewportPadding`        | `number`                                        | `8`                  | Minimum gap to a viewport edge.                                                                                               |
| `modal`                  | `boolean`                                       | `false`              | Focus, trap, scroll lock, dimmed backdrop.                                                                                    |
| `backdrop`               | `"dim" \| "clear"`                              | `"dim"` with `modal` | A layer over the page that takes the press which closes the popover, so it does not reach what is below. `clear` is not seen. |
| `padding`                | `"md" \| "none"`                                | `"md"`               | `none` lets a list or a table go up to the edge.                                                                              |
| `closeOnOutsidePress`    | `boolean`                                       | `true`               |                                                                                                                               |
| `closeOnEscape`          | `boolean`                                       | `true`               |                                                                                                                               |
| `closeOnAnchorOutOfView` | `boolean`                                       | `true`               | Closes when the anchor scrolls away.                                                                                          |
| `autoFocus`              | `boolean`                                       | `true`               | Modal only.                                                                                                                   |
| `restoreFocus`           | `boolean`                                       | `true`               | Modal only.                                                                                                                   |
| `label`                  | `string`                                        | —                    | `aria-label` when there is no `title`.                                                                                        |
| `title`                  | `ReactNode`                                     | —                    | Visible heading; `aria-labelledby` points at it.                                                                              |
| `tone`                   | `Tone`                                          | `"neutral"`          | Surface border.                                                                                                               |
| `header` / `footer`      | `ReactNode`                                     | —                    | UI5's `@csspart` regions.                                                                                                     |
| `arrow`                  | `boolean`                                       | `false`              | `aria-hidden`.                                                                                                                |
| `onClose`                | `(reason: "escape" \| "outside-press") => void` | —                    | Fires on every close, controlled or not.                                                                                      |
| `className`              | `string`                                        | —                    | Merged onto the surface.                                                                                                      |
| `ref`                    | `Ref<HTMLDivElement>`                           | —                    | The surface.                                                                                                                  |

## Reconciled design

| Decision                  | Choice                        | Why                                                                             |
| ------------------------- | ----------------------------- | ------------------------------------------------------------------------------- |
| Placement vocabulary      | `top`/`bottom`/`start`/`end`  | Logical, so it mirrors in RTL with no extra rule.                               |
| Cross-axis                | one `align` prop              | The cross axis is implied by the placement, so two props is one too many.       |
| `start` / `end` for align | accepted (0.4.0)              | Field popups (a calendar under a date field) line up with the field's edge.     |
| Modality                  | `modal`, default `false`      | A dropdown list must not lock the page.                                         |
| Dismissal reason          | `"escape" \| "outside-press"` | A boolean is not enough for unsaved work; a named reason is.                    |
| Naming                    | `title` for a visible heading | A visible heading names the surface for sighted and assistive technology alike. |
| No-anchor state           | centred + `data-unpositioned` | An anchor inside an unmounted conditional is a real state, not an error.        |
| Overlay                   | none                          | The surface is a plain element with a CSS contract.                             |

### The one real divergence: `start`/`end` instead of `left`/`right`

Two shapes are common in existing implementations: one takes physical `left` / `right` /
`center` and leaves the mirroring to the consumer, and the other offers the logical `Start` / `End`
vocabulary but then patches the physical case back at runtime with an RTL-correction step.

Here the logical vocabulary is used end to end: the placement prop is logical, the _reported_
placement stays logical after a flip, and the arrow's offset is a percentage against
`inset-inline-start`. All the direction-dependent arithmetic lives in two functions —
`resolvePlacement` and the `candidate` closure in `computeOverlayPosition` — so there is no
correction pass that can disagree with the placement it is correcting.

### Rejected, with reasons

- **Positioning via CSS `anchor()`.** The right answer, and not in the baseline across the
  engines this library supports. A component that silently fails to position in Firefox is worse
  than one that does it in JavaScript. Every value the algorithm returns is written to an inline
  `style`, so a consumer can still override any of it without `!important`.
- **`elevation` (MUI, default 8).** Material shadow machinery, and a numeric scale into the
  bargain. `--uir-shadow` and `--uir-shadow-large` exist; which one a surface uses is a CSS
  decision.
- **`marginThreshold` (MUI).** Renamed to `viewportPadding` and expressed in the same direction
  as UI5's `VIEWPORT_MARGIN`, which is the value it corresponds to.
- **Entry and exit animations.** Deliberately absent. A fade-out would have to outlive
  unmounting, which is the classic way a portalled component leaves a half-faded ghost in the
  DOM. A consumer who wants one adds it through their own CSS keyed off the `data-*`
  attributes this component exposes.
- **`resizable` (UI5).** An interactive drag handle is a feature, not a style, and it needs its
  own keyboard and pointer contracts.
- **`allowTargetOverlap` (UI5).** Exists to resolve a conflict this algorithm does not have:
  it flips or clamps, and never overlaps the anchor unless the content is larger than the
  viewport.
- **`hideArrow` (UI5).** The negative of `arrow`, which is the clearer name for a boolean
  default of `false`.
- **`PopoverActions.updatePosition()` (MUI).** Repositioning is automatic here, via
  `ResizeObserver` and the scroll and resize listeners. An imperative handle for it would be a
  second way to ask for the same thing.
- **Reusing `Popover` for `Dialog`.** They are not the same component: a dialog is
  viewport-centred rather than anchored, it has no arrow, and its outside-press and Escape
  behaviour are not optional in the same way. `Dialog` shares the portal, the scroll lock and the
  focus trap from `src/internal/overlay.ts`, and implements its own placement. Recorded rather
  than forced into one component with a `centre` placement.

## Keyboard

Native behaviour inside the surface; the overlay-level keys come from the hooks in
`src/internal/`.

| Key         | Modal                                   | Non-modal                         |
| ----------- | --------------------------------------- | --------------------------------- |
| `Tab`       | Cycles inside the surface.              | Moves through the page normally.  |
| `Shift+Tab` | Cycles backwards inside.                | Moves backwards through the page. |
| `Escape`    | Closes, unless `closeOnEscape={false}`. | Same.                             |

On close, focus returns to whatever was focused before, which is what makes Escape feel like
undoing rather than teleporting the user to the top of the document.

## CSS contract

```
.uir-popover                  the surface; role="dialog"
.uir-popover__backdrop        with modal or backdrop; blocks pointer events
.uir-popover__arrow           aria-hidden; inline-positioned by measurement
.uir-popover__header          UI5's @csspart header
.uir-popover__title           the heading, and the aria-labelledby target
.uir-popover__content         UI5's @csspart content; scrollable
.uir-popover__footer          UI5's @csspart footer
```

State attributes: `data-placement` (the _resolved_ placement, so a consumer can see a flip),
`data-modal`, `data-shifted`, `data-unpositioned`, `data-tone`, `data-align`, `data-padding` (only `none`). The backdrop
has `data-backdrop`.

Position comes from inline `style` written by the algorithm, not from CSS. Component-local
tokens: `--uir-popover-arrow-size`, `--uir-popover-border`, `--uir-popover-ring`, and, read with
fallbacks, `--uir-popover-radius` and `--uir-popover-shadow`. With `align="stretch"` the component sets
`--uir-popover-anchor-width` on the surface, so the popup is never narrower than its anchor.

It also sets `--uir-popover-room`: the height beside the anchor on the side with more of it, without the
keyboard of a phone. A list uses it as its greatest height, so that it does not cover its own field.

### Why the arrow is two borders meeting at a point

It is the smallest thing that draws an arrow: no markup, no extra request, and nothing to theme
that is not already the surface's own background. It is `aria-hidden`, so it costs a
screen-reader user nothing — `aria-checked` and the position of the surface are what carry the
meaning.

In `forced-colors`, the arrow is hidden rather than left in place. The OS replaces the palette
and cannot recolour a transparent border, so a recoloured arrow would point at a colour that no
longer exists.

### Stretched popups and scrollbars

With `align="stretch"` the surface is never narrower than its anchor. The component writes the
anchor's width to `--uir-popover-anchor-width`, and `[data-align="stretch"]` uses it as the
minimum. Content that needs more room still widens the surface. In RTL the surface's right edge
lines up with the anchor's right edge. `Select` and `Combobox` use this, so their lists are
exactly as wide as their fields.

Everything that scrolls inside a popover gets a thin scrollbar in the theme's text colour
(`scrollbar-width: thin`, `scrollbar-color`) instead of the platform's arrowed default.

## Search engines

- The content is not in the HTML while the popover is closed. `prerender` puts it there, hidden.

## Accessibility

- `role="dialog"` is emitted for every popover, modal or not. A non-modal surface is still a
  group of content a screen-reader user should be able to enter and leave deliberately.
- `aria-modal` is emitted **only** when `modal` is set. `aria-modal="false"` is noise, and some
  assistive technology treats the mere presence of the attribute as a claim of modality.
- `title` renders a visible heading and `aria-labelledby` points at it, which is better than
  `label` because a sighted user gets the name too. `aria-labelledby` is emitted only when a
  heading actually exists — a dangling reference makes assistive technology fall back to nothing,
  suppressing the `aria-label` as well.
- A nameless surface logs a development warning, since it is announced as "dialog" and nothing
  else.
- Modal surfaces move focus in on open, trap `Tab`, and restore focus on close. Non-modal ones do
  none of that: a non-modal surface that steals focus is unusable for a keyboard, because the
  user is still working in the page.
- The backdrop blocks pointer events for a modal surface. Without it, a click lands on the page
  behind, closes the surface and discards whatever the user was doing.
- A press on the anchor does not count as an outside press. Without that exclusion, pressing a
  trigger while its surface is open closes it on `pointerdown` and the click then reopens it —
  which reads as a surface stuck open.
- Dismissal is caught on `pointerdown` and `keydown` in the capture phase at the document level.
  A handler on the surface only sees presses that _reached_ the surface, so "click outside to
  dismiss" would fail precisely where it matters.
- Nothing is rendered when closed, unless `prerender` is set — not a hidden surface. A node with `display: none` or
  `aria-hidden` is still reachable by some assistive technology and still a node for a
  consumer's selector to trip over.

## Gaps

- **Positioning is `position: fixed`.** A surface inside a transformed ancestor will not be
  portalled _into_ that ancestor, so it is positioned against the viewport rather than the
  scroll container. Recorded in `docs/architecture.md` with the portal's other limitation:
  CSS inheritance, including scoped `--uir-*` tokens, does not cross the portal boundary.
- **iOS Safari scroll lock.** `overflow: hidden` on `<html>` is ignored there. Both reference
  libraries share the gap.
- **`autoUpdate` from Floating UI.** The observer set here covers resize, scroll and content
  growth, but not layout shifts from sibling movement without a scroll event. Recorded rather
  than approximated.

## Styling parts

Pass `classNames` to add a class to any part. It is added next to the stable class, never instead
of it, so the library's own rules still apply and yours win by coming later or being more specific.

| `classNames` key | Stable class             |
| ---------------- | ------------------------ |
| `root`           | `.uir-popover`           |
| `arrow`          | `.uir-popover__arrow`    |
| `backdrop`       | `.uir-popover__backdrop` |
| `content`        | `.uir-popover__content`  |
| `footer`         | `.uir-popover__footer`   |
| `header`         | `.uir-popover__header`   |
| `title`          | `.uir-popover__title`    |

State is exposed as `data-*` attributes on these elements (see above), so style states with
selectors such as `.my-class[data-disabled]` rather than extra props.
