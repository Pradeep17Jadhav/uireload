# Tour

A guided tour: it lights up one part of the page after another and says what it is for.

```tsx
<Tour
  open={open}
  onOpenChange={setOpen}
  steps={[
    { title: "Welcome", content: "Let us show you around." },
    { target: createButton, title: "Start here", content: "Your projects live in one place." },
  ]}
/>
```

## Usage

- `target` is a ref, an element, a function or a CSS selector. Without one the card is in the middle.
- A target that is not on the page yet is waited for, up to five seconds. `onEnter` can open the menu it is in.
- `interactive` lets people use what a step points at.
- `onFinish` is called at the end, and `onSkip` with the reason when someone leaves before. Remember it, for example with `useStoredState`.
- `mask={false}` with `variant="solid"` leaves the page in the light.
- Three to five steps are enough. For one hint use `Popover`.

## Props

| Prop               | Type                                               | Default     | Notes                                                                       |
| ------------------ | -------------------------------------------------- | ----------- | --------------------------------------------------------------------------- |
| `steps`            | `readonly TourStep[]`                              | —           | The steps, in order.                                                        |
| `open`             | `boolean`                                          | —           | Whether it is shown, controlled.                                            |
| `defaultOpen`      | `boolean`                                          | `false`     | Whether it is open at first, when it is not controlled.                     |
| `onOpenChange`     | `((open: boolean) => void)`                        | —           | Called with the new state when it opens or closes.                          |
| `step`             | `number`                                           | —           | Index of the step, controlled.                                              |
| `defaultStep`      | `number`                                           | `0`         | The step at first, when it is not controlled.                               |
| `onStepChange`     | `((step: number) => void)`                         | —           | Called with the index of the new step.                                      |
| `onFinish`         | `(() => void)`                                     | —           | Called after the last step.                                                 |
| `onSkip`           | `((reason: TourSkipReason, step: number) => void)` | —           | Called when someone leaves before the end.                                  |
| `skippable`        | `boolean`                                          | `true`      | Offers a way out on every step: a button, a cross and `Escape`.             |
| `closeOnMaskPress` | `boolean`                                          | `false`     | Ends when the dark part of the page is pressed.                             |
| `mask`             | `boolean`                                          | `true`      | Darkens the page around the target.                                         |
| `interactive`      | `boolean`                                          | `false`     | Lets people use what a step points at.                                      |
| `placement`        | `TourPlacement`                                    | `"bottom"`  | Where the card is, from its target.                                         |
| `spotlightPadding` | `number`                                           | `8`         | Room between the target and the edge of the light, in pixels.               |
| `indicator`        | `TourIndicator`                                    | `"dots"`    | How far on it is.                                                           |
| `arrow`            | `boolean`                                          | `true`      | Points from the card to the target.                                         |
| `variant`          | `"plain" \| "solid"`                               | `"plain"`   | `solid` fills the card with the tone, so that it stands out without a mask. |
| `arrowKeys`        | `boolean`                                          | `true`      | The left and right arrow keys go through the steps.                         |
| `tone`             | `Tone`                                             | `"primary"` | Colour, by meaning.                                                         |
| `size`             | `Size`                                             | `"md"`      | Width of the card.                                                          |
| `messages`         | `Messages`                                         | —           | Replaces the built-in strings, for translation.                             |
| `slotProps`        | `PartSlotProps<TourPart>`                          | —           | Native attributes per inner part.                                           |

`className`, `style`, `ref` and native attributes reach the card. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- The light and the card glide to the next step, and stick to their target while the page scrolls.
- It starts at the first step again after it was closed.

## CSS contract

```
.uir-tour              data-closing, data-gliding, data-tone, data-unplaced
.uir-tour__mask
.uir-tour__spotlight   data-empty, data-mask
.uir-tour__card        data-placement, data-size, data-variant
.uir-tour__arrow
.uir-tour__media
.uir-tour__body
.uir-tour__title
.uir-tour__content
.uir-tour__footer
.uir-tour__indicator   data-kind
.uir-tour__dot         data-current
.uir-tour__bar
.uir-tour__actions
.uir-tour__skip
.uir-tour__back
.uir-tour__next
.uir-tour__close
```

Variables (read, never declared): `--uir-tour-border`, `--uir-tour-dot`, `--uir-tour-dot-current`, `--uir-tour-fill`, `--uir-tour-mask`, `--uir-tour-radius`, `--uir-tour-ring`, `--uir-tour-shadow`, `--uir-tour-spotlight-radius`, `--uir-tour-width`.

## Keyboard

- The right and left arrow keys go on and back. In a language from the right it is the other way round.
- `Escape` leaves the tour, unless `skippable` is off.
- `Tab` stays in the card, unless the step is `interactive`.

## Accessibility

- The card is a `dialog`, named by the title and described by the content.
- The next step is read out with its number.
- The focus goes back to where it was when the tour ends.
- Nothing glides for people who asked for less motion.
