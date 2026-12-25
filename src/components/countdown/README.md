# Countdown

The time left until something happens, counted down by the second.

```tsx
<Countdown
  variant="boxes"
  label="Offer ends in"
  to="2030-01-01T00:00:00Z"
  urgentBelow={3600}
  finishedContent="This offer has ended."
/>
```

## Usage

- Give `to` for a moment, or `seconds` for a length of time from now on.
- `variant` is `clock`, `words`, `boxes` or `ring`.
- `units` chooses what it shows. What is left out goes to the next one: without days, a day and an hour are 25 hours.
- `direction="up"` counts the time since a moment.
- It follows the clock of the device, so check on your server whether the time is really up.
- For a display of your own, use the `useCountdown` hook.

## Props

| Prop              | Type                            | Default     | Notes                                                                                                             |
| ----------------- | ------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------- |
| `to`              | `Date \| number \| string`      | —           | The moment to count to: a `Date`, milliseconds or an ISO text.                                                    |
| `seconds`         | `number`                        | —           | How long to count, in seconds, from the moment it is shown. Used when `to` is not given.                          |
| `direction`       | `"down" \| "up"`                | `"down"`    | Counts the time since `to`, or since it was shown, instead of the time left.                                      |
| `paused`          | `boolean`                       | `false`     | Holds the time where it is.                                                                                       |
| `units`           | `readonly CountdownUnit[]`      | —           | The units it shows. By default from the largest that is needed to seconds. What is left out goes to the next one. |
| `variant`         | `CountdownVariant`              | `"clock"`   | What it looks like.                                                                                               |
| `unitNames`       | `"long" \| "short" \| "narrow"` | `"long"`    | Names of the units in `words` and `boxes`: "hours", "hr" or "h".                                                  |
| `separator`       | `ReactNode`                     | —           | What stands between the numbers of `clock` and `boxes`. A colon in `clock` by default, and nothing in `boxes`.    |
| `label`           | `ReactNode`                     | —           | What it counts to: "Offer ends in". Read out with the time.                                                       |
| `labelPosition`   | `"top" \| "start"`              | `"top"`     | Where the label is.                                                                                               |
| `animated`        | `boolean`                       | `true`      | Moves each digit in as it changes.                                                                                |
| `urgentBelow`     | `number`                        | —           | From this many seconds left it turns to `urgentTone`.                                                             |
| `urgentTone`      | `Tone`                          | `"danger"`  | The colour it turns to.                                                                                           |
| `finishedContent` | `ReactNode`                     | —           | Shown in place of the time when none is left.                                                                     |
| `onFinish`        | `(() => void)`                  | —           | Called once, when no time is left. Not for a moment that had passed before it was shown.                          |
| `locale`          | `string`                        | —           | Language of the numbers and names. The provider's, then the browser's by default.                                 |
| `tone`            | `Tone`                          | `"neutral"` | Colour, by meaning.                                                                                               |
| `size`            | `Size`                          | `"md"`      | Size of the component.                                                                                            |
| `messages`        | `Messages`                      | —           | Replaces the built-in strings, for translation.                                                                   |
| `slotProps`       | `PartSlotProps<CountdownPart>`  | —           | Native attributes per inner part.                                                                                 |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- The names of the units come from the browser, in the language of the provider or of `locale`.
- `onFinish` is not called for a moment that had passed before it was shown.
- On a server the time left until `to` is not known, so dashes hold its place.

## CSS contract

```
.uir-countdown__digit
.uir-countdown__separator
.uir-countdown__unit        data-unit
.uir-countdown__number
.uir-countdown__name
.uir-countdown__ring
.uir-countdown__clock
.uir-countdown              data-finished, data-label-position, data-paused, data-size, data-tone, data-urgent, data-variant
.uir-countdown__label
.uir-countdown__finished
.uir-countdown__time
```

Variables (read, never declared): `--uir-countdown-border`, `--uir-countdown-fill`, `--uir-countdown-gap`, `--uir-countdown-radius`, `--uir-countdown-size`, `--uir-countdown-text`.

## Keyboard

- There is nothing to operate.

## On phones and tablets

- Under 600px the boxes are smaller, so that four stay beside one another.

## Accessibility

- It is a `timer`, read as a sentence when someone goes to it, and not every second.
- The end is read out.
- Digits do not move for people who asked for less motion.
