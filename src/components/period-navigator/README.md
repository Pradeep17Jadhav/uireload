# PeriodNavigator

Goes through days, weeks, months, quarters or years, one at a time.

A secondary component, built on `IconButton`, `Button`, `Text`, `ToggleButtonGroup` and `ToggleButton`.

```tsx
<PeriodNavigator
  label="Statement"
  units={["week", "month", "year"]}
  onValueChange={(_day, period) => load(period.from, period.to)}
/>
```

## Usage

- `onValueChange` gets the first day of the period, and the whole period with its first and last day.
- `value` can be any day of the period.
- `units` lets people choose how long a period is. Without it, `defaultUnit` or `unit` sets the length.
- `min` and `max` stop at the first and the last period there is.
- `showToday` adds a button that goes to the period of today.
- `formatPeriod` writes the period in your own way, such as "FY 2026".
- For any two dates, use a `DateRangeField`.

## Props

| Prop            | Type                                           | Default   | Notes                                                                            |
| --------------- | ---------------------------------------------- | --------- | -------------------------------------------------------------------------------- |
| `value`         | `string`                                       | —         | Any day of the period, `YYYY-MM-DD`, when controlled.                            |
| `defaultValue`  | `string`                                       | —         | Any day of the period to start with. Today by default.                           |
| `onValueChange` | `((value: string, period: Period) => void)`    | —         | Called with the first day of the new period, and with the whole period.          |
| `unit`          | `PeriodUnit`                                   | —         | How long a period is, when controlled.                                           |
| `defaultUnit`   | `PeriodUnit`                                   | `"month"` | How long a period is to start with.                                              |
| `onUnitChange`  | `((unit: PeriodUnit, period: Period) => void)` | —         | Called with the length that was chosen.                                          |
| `units`         | `readonly PeriodUnit[]`                        | —         | Lets the user choose between these lengths.                                      |
| `min`           | `string`                                       | —         | The first day there is, `YYYY-MM-DD`.                                            |
| `max`           | `string`                                       | —         | The last day there is, `YYYY-MM-DD`.                                             |
| `showToday`     | `boolean`                                      | `true`    | Adds a button that goes to the period of today.                                  |
| `weekStartsOn`  | `number`                                       | —         | First day of a week, 0 for Sunday to 6 for Saturday. From the locale by default. |
| `formatPeriod`  | `((period: Period) => string)`                 | —         | Writes the period in your own way.                                               |
| `label`         | `string`                                       | —         | What is moved through: "Statement". The accessible name of the group.            |
| `size`          | `Size`                                         | `"md"`    | Size of the controls.                                                            |
| `disabled`      | `boolean`                                      | `false`   | Not usable.                                                                      |
| `locale`        | `string`                                       | —         | Locale for dates. The browser's by default.                                      |
| `messages`      | `Messages`                                     | —         | Replaces the built-in strings, for translation.                                  |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The period is written in the way of each language, such as "2 – 8 Mar 2026".
- Changing the length keeps the day, so a month opens at the week it was left in.

## CSS contract

```
.uir-period-navigator             data-size
.uir-period-navigator__steps
.uir-period-navigator__label
.uir-period-navigator__today
.uir-period-navigator__units
.uir-period-navigator__previous
.uir-period-navigator__next
```

Variables (read, never declared): `--uir-period-navigator-label-width`.

## Keyboard

- `Tab` goes to the buttons and the lengths.
- The arrow keys choose a length.

## Accessibility

- It is a group with the name in `label`. The buttons say what they do: "Next month".
- The new period is read out.
