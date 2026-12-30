# Rating

A row of stars that shows a rating, or lets people give one.

```tsx
<Rating label="How was the delivery?" value={stars} onValueChange={setStars} />
```

## Usage

- Set `readOnly` to show a score. Any fraction is drawn as it is.
- `precision={0.5}` lets people give half stars.
- Pressing the chosen star again clears the rating, unless `clearable` is off.
- `showValue` writes the number after the stars, and `children` go after that: "(128)".
- `getValueText` gives the values names: "Poor", "Good", "Excellent".
- `icon` and `emptyIcon` replace the star.
- For a longer scale, use `Slider`. When each choice has a name of its own, use `RadioGroup`.

## Props

| Prop            | Type                                  | Default     | Notes                                                                           |
| --------------- | ------------------------------------- | ----------- | ------------------------------------------------------------------------------- |
| `value`         | `number \| null`                      | —           | The rating, when you control it. `null` is no rating.                           |
| `defaultValue`  | `number \| null`                      | `null`      | The rating it starts with.                                                      |
| `onValueChange` | `((value: number \| null) => void)`   | —           | Called with the new rating, or `null` when it is cleared.                       |
| `onHoverChange` | `((value: number \| null) => void)`   | —           | Called with the rating under the pointer, and `null` when it leaves.            |
| `max`           | `number`                              | `5`         | How many stars there are.                                                       |
| `precision`     | `number`                              | `1`         | The smallest step that can be chosen, such as `0.5` for half stars.             |
| `readOnly`      | `boolean`                             | `false`     | Only shows the rating. Any fraction is drawn as it is.                          |
| `disabled`      | `boolean`                             | `false`     | Greys it out and stops changes.                                                 |
| `clearable`     | `boolean`                             | `true`      | Clears the rating when the chosen star is pressed again.                        |
| `label`         | `string`                              | —           | What is rated: "Delivery". The accessible name, unless a `FormField` gives one. |
| `getValueText`  | `((value: number \| null) => string)` | —           | The value as words. Read out, and shown with `showValue`.                       |
| `showValue`     | `boolean`                             | `false`     | Shows the value after the stars.                                                |
| `children`      | `ReactNode`                           | —           | After the stars and the value, such as "(128)".                                 |
| `icon`          | `ReactNode`                           | —           | Drawn for a full star. Pass a filled icon.                                      |
| `emptyIcon`     | `ReactNode`                           | —           | Drawn for an empty star.                                                        |
| `size`          | `Size`                                | `"md"`      | Size of the stars.                                                              |
| `tone`          | `Tone`                                | `"warning"` | Colour of the full stars.                                                       |
| `name`          | `string`                              | —           | Name of the value in a form.                                                    |
| `form`          | `string`                              | —           | Id of the form to send the value with, when the field is not inside it.         |
| `messages`      | `Messages`                            | —           | Replaces the built-in strings, for translation.                                 |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The stars under the pointer are shown before they are chosen. `onHoverChange` reports them.

## CSS contract

```
.uir-rating           data-size, data-tone, data-disabled, data-read-only
.uir-rating__item     data-filled
.uir-rating__empty
.uir-rating__filled   data-own
.uir-rating__control
.uir-rating__value
```

Variables (read, never declared): `--uir-rating-empty`, `--uir-rating-filled`, `--uir-rating-gap`, `--uir-rating-size`.

## Keyboard

- It is one tab stop. `ArrowRight` and `ArrowUp` add a step, `ArrowLeft` and `ArrowDown` take one away. Left and right swap in a right-to-left page.
- `Home` clears the rating and `End` gives the highest.
- A digit gives that many stars.

## Accessibility

- It is a `slider`, and reads the value as "4 out of 5".
- With `readOnly` it is an image with the same words, and not a tab stop.
- The empty stars are outlines, so the rating does not depend on colour.
- Inside a `FormField` it takes the label, the error and `disabled` from it.
