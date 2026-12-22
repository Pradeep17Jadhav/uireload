# PricingCard

One plan: its name, its price, what it has and the button to choose it.

A secondary component, built on `CheckList`, `Chip`, `Text` and `Tile`.

```tsx
<PricingCard
  name="Team"
  price={24}
  period="per month"
  highlighted
  badge="Most popular"
  features={["20 people", "Unlimited projects", { label: "Phone support", included: false }]}
  action={<Button variant="solid">Choose Team</Button>}
/>
```

## Usage

- A number is written in `currency` and `locale`. Anything else is shown as it is: "Custom".
- `originalPrice` is struck through before the price.
- A feature with `included: false` is shown as missing, so that the plans can be compared line by line.
- `highlighted` makes one plan stand out. Highlight one, not two.
- Put the cards in a `Grid`. They take the same height.
- To compare many details, use `Table`.

## Props

| Prop            | Type                                    | Default     | Notes                                                                                        |
| --------------- | --------------------------------------- | ----------- | -------------------------------------------------------------------------------------------- |
| `name`          | `ReactNode`                             | —           | Name of the plan.                                                                            |
| `price`         | `ReactNode`                             | —           | The price. A number is written in `currency`, and anything else is shown as it is: "Custom". |
| `currency`      | `string`                                | `"USD"`     | Currency of a number, such as `"INR"`.                                                       |
| `locale`        | `string`                                | `"en-US"`   | Language of a number, such as `"en-IN"`.                                                     |
| `period`        | `ReactNode`                             | —           | What the price is for: "per month".                                                          |
| `originalPrice` | `ReactNode`                             | —           | The price before a discount, struck through.                                                 |
| `note`          | `ReactNode`                             | —           | Small print under the price: "Billed once a year".                                           |
| `description`   | `ReactNode`                             | —           | Who the plan is for.                                                                         |
| `features`      | `readonly (string \| PricingFeature)[]` | —           | What the plan has.                                                                           |
| `featuresTitle` | `ReactNode`                             | —           | A line above the features: "Everything in Starter, and".                                     |
| `action`        | `ReactNode`                             | —           | The button that chooses the plan.                                                            |
| `highlighted`   | `boolean`                               | `false`     | Makes the card stand out from the ones beside it.                                            |
| `badge`         | `ReactNode`                             | —           | Beside the name: "Most popular".                                                             |
| `tone`          | `Tone`                                  | `"primary"` | Colour of a highlighted card and its badge.                                                  |
| `children`      | `ReactNode`                             | —           | Under the features.                                                                          |
| `titleAs`       | `ElementType`                           | `"h3"`      | Element of the plan's name.                                                                  |
| `messages`      | `Messages`                              | —           | Replaces the built-in strings, for translation.                                              |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-pricing-card                  data-highlighted, data-accent
.uir-pricing-card__body            data-tone
.uir-pricing-card__header
.uir-pricing-card__name
.uir-pricing-card__badge
.uir-pricing-card__description
.uir-pricing-card__amount
.uir-pricing-card__original-price
.uir-pricing-card__price
.uir-pricing-card__period
.uir-pricing-card__note
.uir-pricing-card__action
.uir-pricing-card__features
.uir-pricing-card__features-title
.uir-pricing-card__missing
.uir-pricing-card__minus
```

Variables (read, never declared): `--uir-pricing-card-accent`, `--uir-pricing-card-price-size`.

## Keyboard

- None of its own. The button in `action` keeps its keys.

## Accessibility

- The card is an `article` named after the plan, whose name is a heading.
- The old price is read as "Before:", and a missing feature as "Not included:".
- Name the plan in the button: "Choose Team".
