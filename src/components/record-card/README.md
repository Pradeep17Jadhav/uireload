# RecordCard

A card for one record: its name, the figure that matters most, and facts about it.

A ready-made block, built on `Tile`, `Text`, `Link`, `Checkbox` and `Skeleton`.

```tsx
<RecordCard
  title="Everyday account"
  subtitle="Ends in 4821"
  value="€3,240.50"
  valueLabel="Balance"
  items={[
    { label: "Opened", value: "12 Mar 2024" },
    { label: "Interest", value: "1.2%" },
  ]}
  href="/accounts/4821"
/>
```

## Usage

- For records people compare in a grid: accounts, customers, products. For many of them with the same facts, use a `DataTable`.
- `leading`, `status` and `actions` are for an `Avatar`, a `Chip` and a menu button in the header.
- `href` or `onClick` makes the whole card one target. Buttons in it keep working by themselves.
- `selected` with `onSelectedChange` adds a checkbox.
- `children` go under the facts, such as a `Meter`, and `footer` under a line at the end.
- `loading` keeps the shape of the card with placeholders.

## Props

| Prop               | Type                             | Default | Notes                                                                           |
| ------------------ | -------------------------------- | ------- | ------------------------------------------------------------------------------- |
| `title`            | `ReactNode`                      | —       | Its name.                                                                       |
| `textValue`        | `string`                         | —       | The name as text, for the checkbox, when `title` is not text.                   |
| `subtitle`         | `ReactNode`                      | —       | A quiet line under the title.                                                   |
| `leading`          | `ReactNode`                      | —       | Before the title, such as an `Avatar`.                                          |
| `status`           | `ReactNode`                      | —       | At the end of the header, such as a `Chip`.                                     |
| `actions`          | `ReactNode`                      | —       | Controls at the end of the header, such as an `IconButton` that opens a `Menu`. |
| `value`            | `ReactNode`                      | —       | The figure that matters most, in large type.                                    |
| `valueLabel`       | `ReactNode`                      | —       | What the figure is.                                                             |
| `items`            | `readonly RecordCardItem[]`      | —       | Facts with their names, in a grid.                                              |
| `columns`          | `1 \| 2 \| 3 \| 4`               | `2`     | Columns of the facts, when there is room.                                       |
| `children`         | `ReactNode`                      | —       | Anything else, under the facts.                                                 |
| `footer`           | `ReactNode`                      | —       | Under a line at the end, such as buttons.                                       |
| `href`             | `string`                         | —       | Makes the card a link to this address. The controls in it keep working.         |
| `target`           | `string`                         | —       | Where the link opens. Only with `href`.                                         |
| `rel`              | `string`                         | —       | The link's `rel`. Only with `href`; never defaulted.                            |
| `onClick`          | `MouseEventHandler<HTMLElement>` | —       | Makes the card a button.                                                        |
| `linkComponent`    | `ElementType`                    | `"a"`   | What renders the link: the link component of a router.                          |
| `selected`         | `boolean`                        | —       | Adds a checkbox, and says whether it is ticked.                                 |
| `onSelectedChange` | `((selected: boolean) => void)`  | —       | Called when the checkbox is pressed.                                            |
| `loading`          | `boolean`                        | `false` | Shows placeholders in place of the content.                                     |
| `tone`             | `Tone`                           | —       | Colour of the bar at its edge. None by default.                                 |
| `size`             | `Size`                           | `"md"`  | Space inside it.                                                                |
| `titleAs`          | `ElementType`                    | `"h3"`  | The title's element. Pick the rank that fits the page.                          |
| `messages`         | `Messages`                       | —       | Replaces the built-in strings, for translation.                                 |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The link is the title, stretched over the card. Text in the card is not one long link.

## CSS contract

```
.uir-record-card                data-pressable, data-selected, data-size
.uir-record-card__header
.uir-record-card__checkbox
.uir-record-card__leading
.uir-record-card__heading
.uir-record-card__title
.uir-record-card__link
.uir-record-card__subtitle
.uir-record-card__status
.uir-record-card__actions
.uir-record-card__value
.uir-record-card__value-label
.uir-record-card__figure
.uir-record-card__items
.uir-record-card__item
.uir-record-card__content
.uir-record-card__footer
.uir-record-card__body
```

Variables (read, never declared): `--uir-record-card-gap`, `--uir-record-card-hover-border`, `--uir-record-card-value-size`.

## Keyboard

- `Tab` goes to the checkbox, the title when it opens something, and the controls in the card.

## Search engines

- `target` and `rel` reach the link of the title.

## Accessibility

- It is an `article` with the title as a heading. Pick its rank with `titleAs`.
- The facts are a `dl`, so each value is read with its name.
- The checkbox is named after the record: "Select Everyday account". Pass `textValue` when `title` is not text.
