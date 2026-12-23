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
- `groupBy` puts a heading over the events of each day, month or year, from `dateTime`.
- `onLoadMore` adds a button for more events, or asks by itself near the end with `loadMore="scroll"`.
- `orientation="horizontal"` puts a few events side by side.

## Props

| Prop          | Type                                                                     | Default      | Notes                                                                                                                                                                     |
| ------------- | ------------------------------------------------------------------------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`       | `readonly TimelineItem[]`                                                | —            | The events, in the order they are shown.                                                                                                                                  |
| `label`       | `string`                                                                 | —            | What the events are about: "Order history". The list's accessible name.                                                                                                   |
| `layout`      | `"start" \| "split" \| "alternate"`                                      | `"start"`    | `start` puts everything after the line. `split` puts the time before it. `alternate` goes from side to side. The last two need width, and look like `start` without it. * |
| `tone`        | `Tone`                                                                   | `"primary"`  | Colour of the markers that do not set their own.                                                                                                                          |
| `size`        | `Size`                                                                   | `"md"`       | Text size and space.                                                                                                                                                      |
| `titleAs`     | `ElementType`                                                            | `"div"`      | Element of the titles. Pick a heading rank if they are part of the page's outline.                                                                                        |
| `messages`    | `Messages`                                                               | —            | Replaces the built-in strings, for translation.                                                                                                                           |
| `orientation` | `"vertical" \| "horizontal"`                                             | `"vertical"` | `horizontal` puts the events side by side, and scrolls when they do not fit. `layout` is for `vertical`.                                                                  |
| `groupBy`     | `"day" \| "month" \| "year" \| ((item: TimelineItem) => string \| null)` | —            | A heading over the events of each day, month or year, from `dateTime`. A function names the group of an event itself, and `null` leaves it in the one before.             |
| `onLoadMore`  | `(() => void)`                                                           | —            | Fetches more events. Leave it out when there are no more.                                                                                                                 |
| `loadingMore` | `boolean`                                                                | `false`      | More events are on their way.                                                                                                                                             |
| `loadMore`    | `"button" \| "scroll"`                                                   | `"button"`   | `scroll` also asks for more as the end comes into view.                                                                                                                   |
| `locale`      | `string`                                                                 | —            | Locale of the headings. The browser's by default.                                                                                                                         |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-timeline               data-layout, data-size, data-orientation
.uir-timeline__time
.uir-timeline__item         data-state, data-tone
.uir-timeline__rail
.uir-timeline__marker       data-dot
.uir-timeline__copy
.uir-timeline__heading
.uir-timeline__title
.uir-timeline__description
.uir-timeline__content
.uir-timeline__group
.uir-timeline__group-label
.uir-timeline__more
```

Variables (read, never declared): `--uir-timeline-gap`, `--uir-timeline-halo`, `--uir-timeline-line`, `--uir-timeline-marker-size`, `--uir-timeline-time-width`, `--uir-timeline-item-width`.

## Keyboard

- None of its own.

## Accessibility

- It is an ordered list, named by `label`.
- The current event has `aria-current="step"`, and an upcoming one says so in words.
- The markers are hidden from screen readers. Say in the title what an icon or a colour means.
- Titles are not headings. Set `titleAs` if they belong to the page's outline.
