# StepCards

How something works, in numbered cards.

A secondary component: built on `Tile` and `Text`.

```tsx
<StepCards
  items={[
    { title: "Download and open", description: "One file, no account." },
    { title: "Pick a shortcut", description: "Hold it to talk." },
    { title: "Start talking", description: "The text appears where you were typing." },
  ]}
/>
```

## Usage

- `items` is the steps in order: a `title`, and an optional `description`, `icon` and `id`.
- `columns` is the most to show, 3 by default. The list uses fewer when a card would get narrower than `--uir-step-cards-item-min`.
- `start` is the first number, for a sequence that carries on from another list.
- This explains a process. To move someone through one, use `Stepper`.

## Props

| Prop      | Type                       | Default     | Notes                                                                     |
| --------- | -------------------------- | ----------- | ------------------------------------------------------------------------- |
| `items`   | `readonly StepCardsItem[]` | required    | The steps, in order.                                                      |
| `columns` | `1 \| 2 \| 3 \| 4`         | `3`         | The most columns to show.                                                 |
| `start`   | `number`                   | `1`         | The first step's number, for a sequence that continues from another list. |
| `tone`    | `Tone`                     | `"primary"` | Colour of the numbers.                                                    |
| `titleAs` | `ElementType`              | `"h3"`      | The titles' element.                                                      |

`className`, `classNames`, `style`, `ref` and native attributes reach the root.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-step-cards                data-columns, data-tone
.uir-step-cards__item
.uir-step-cards__body
.uir-step-cards__marker
.uir-step-cards__number
.uir-step-cards__icon
.uir-step-cards__title
.uir-step-cards__description
```

Variables (read, never declared): `--uir-step-cards-gap`, `--uir-step-cards-item-min`, `--uir-step-cards-number-color`.

## Accessibility

- An `<ol>`, so the order and the count come from the list. The drawn numbers are `aria-hidden`, so they are not read twice.
- Each title is a heading, `h3` by default. Change the rank with `titleAs`.
