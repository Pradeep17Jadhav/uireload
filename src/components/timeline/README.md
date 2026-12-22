# Timeline

Events in order, each with a marker, a time and what happened.

A secondary component, built on `Avatar`, `List` and `Text`.

```tsx
<Timeline
  label="Order history"
  items={[
    { title: "Delivered", time: "Today, 14:30", dateTime: "2026-03-15T14:30", state: "current" },
    { title: "Shipped", time: "Yesterday", dateTime: "2026-03-14" },
    { title: "Ordered", time: "12 March", dateTime: "2026-03-12" },
  ]}
/>
```

## Usage

- Items are shown in the order you give them.
- `time` is what people read, and `dateTime` the same moment for machines.
- `state` rings the marker of the current event, and leaves that of an upcoming one empty.
- `icon` goes in the marker, and `marker` replaces it, such as with an `Avatar`.
- `layout="split"` puts the time before the line, and `alternate` goes from side to side. Both look like `start` in a narrow place.
- `content` takes anything: a list of changes, a picture, buttons.
- For the steps of a task in progress, use `Stepper`. For messages to act on, use `NotificationList`.

## Props

| Prop       | Type                                | Default     | Notes                                                                                                                                                                     |
| ---------- | ----------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`    | `readonly TimelineItem[]`           | —           | The events, in the order they are shown.                                                                                                                                  |
| `label`    | `string`                            | —           | What the events are about: "Order history". The list's accessible name.                                                                                                   |
| `layout`   | `"start" \| "split" \| "alternate"` | `"start"`   | `start` puts everything after the line. `split` puts the time before it. `alternate` goes from side to side. The last two need width, and look like `start` without it. * |
| `tone`     | `Tone`                              | `"primary"` | Colour of the markers that do not set their own.                                                                                                                          |
| `size`     | `Size`                              | `"md"`      | Text size and space.                                                                                                                                                      |
| `titleAs`  | `ElementType`                       | `"div"`     | Element of the titles. Pick a heading rank if they are part of the page's outline.                                                                                        |
| `messages` | `Messages`                          | —           | Replaces the built-in strings, for translation.                                                                                                                           |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-timeline               data-layout, data-size
.uir-timeline__time
.uir-timeline__item         data-state, data-tone
.uir-timeline__rail
.uir-timeline__marker       data-dot
.uir-timeline__copy
.uir-timeline__heading
.uir-timeline__title
.uir-timeline__description
.uir-timeline__content
```

Variables (read, never declared): `--uir-timeline-gap`, `--uir-timeline-halo`, `--uir-timeline-line`, `--uir-timeline-marker-size`, `--uir-timeline-time-width`.

## Keyboard

- None of its own.

## Accessibility

- It is an ordered list, named by `label`.
- The current event has `aria-current="step"`, and an upcoming one says so in words.
- The markers are hidden from screen readers. Say in the title what an icon or a colour means.
- Titles are not headings. Set `titleAs` if they belong to the page's outline.
