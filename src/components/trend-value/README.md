# TrendValue

How much a number went up or down, with a sign and a colour.

```tsx
<TrendValue value={4.2} caption="since May" />
<TrendValue value={-1250.5} format="currency" currency="EUR" sign="symbol" />
```

## Usage

- `value` is the change. Above 0 is up and green, below is down and red, and 0 is grey. `null` draws a dash.
- `lowerIsBetter` turns the colours round, for costs and errors.
- `format` writes percent, a plain number, or money in `currency`. `formatValue` writes it in your own way, and gets the amount without its sign.
- `sign` picks an arrow, a plus or minus, or both. One of them is always there, so the colour is never the only sign.
- `variant` puts it in a line (`outline`), on a tinted ground (`soft`) or on a full colour (`solid`). `size="inherit"` takes the size of the text around it.
- `StatGroup` draws one from `trend`. For the way a number went over time, use `Sparkline`.

## Props

| Prop            | Type                                       | Default     | Notes                                                                                 |
| --------------- | ------------------------------------------ | ----------- | ------------------------------------------------------------------------------------- |
| `value`         | `number \| null`                           | —           | How much it changed. More than 0 is up, less is down. `null` when it is not known.    |
| `format`        | `"number" \| "percent" \| "currency"`      | `"percent"` | `percent` writes 4.2 as "4.2%", and `currency` needs a `currency`.                    |
| `currency`      | `string`                                   | —           | The currency code, such as `"EUR"`.                                                   |
| `decimals`      | `number`                                   | `2`         | Digits after the decimal point, at most.                                              |
| `formatValue`   | `((amount: number) => string)`             | —           | Writes the amount in your own way. It gets the value without its sign.                |
| `sign`          | `"arrow" \| "symbol" \| "both"`            | `"arrow"`   | What shows the direction besides the colour: an arrow, a plus or minus, or both.      |
| `lowerIsBetter` | `boolean`                                  | `false`     | Down is the good way, as for costs or errors.                                         |
| `tone`          | `Tone`                                     | —           | A colour of its own. Green for the good way and red for the other by default.         |
| `variant`       | `"text" \| "soft" \| "solid" \| "outline"` | `"text"`    | `soft` puts it on a tinted ground, `solid` on a full colour, and `outline` in a line. |
| `size`          | `Size \| "inherit"`                        | `"md"`      | Size of the text. `inherit` takes that of the text around it.                         |
| `caption`       | `ReactNode`                                | —           | After the value, in a quiet colour, such as "since May".                              |
| `locale`        | `string`                                   | —           | Locale for writing numbers. The browser's by default.                                 |
| `messages`      | `Messages`                                 | —           | Replaces the built-in strings, for translation.                                       |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- A change too small to be written, such as 0.001%, counts as none, so an arrow never stands beside a 0.
- The sign stays in front of the number in right to left text too.

## CSS contract

```
.uir-trend-value            data-direction, data-size, data-tone, data-variant
.uir-trend-value__icon
.uir-trend-value__value
.uir-trend-value__caption
```

Variables (read, never declared): `--uir-trend-value-color`, `--uir-trend-value-fill`.

## Keyboard

- None. It is text.

## Accessibility

- It is read as words: "Up 4.2%", "Down 4.2%", "No change, 0%". The arrow and the figure are hidden from assistive technology, so nothing is read twice.
