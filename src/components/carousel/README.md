# Carousel

Slides that people swipe or step through.

```tsx
<Carousel label="Photos of the room">
  <img src="/bed.jpg" alt="A double bed by the window" />
  <img src="/bath.jpg" alt="A bathroom with a tub" />
  <img src="/view.jpg" alt="The river from the balcony" />
</Carousel>
```

## Usage

- Each child is a slide.
- `slidesPerView` shows several. `1.2` lets the next one peek in, which says that there is more. `minSlideWidth` shows fewer when they would get too narrow.
- `arrows` puts the buttons over the slides, beside them, or leaves them out. `dots` can be turned off.
- `loop` goes from the last slide to the first.
- `autoPlay` moves on after that many milliseconds and adds a pause button. Use it with care: people read at their own pace.
- Many people never go past the first slide. Do not put something there that they need.

## Props

| Prop            | Type                              | Default    | Notes                                                                                        |
| --------------- | --------------------------------- | ---------- | -------------------------------------------------------------------------------------------- |
| `children`      | `ReactNode`                       | —          | The slides. Each child is one.                                                               |
| `label`         | `string`                          | —          | What is in it: "Photos of the room". The accessible name.                                    |
| `index`         | `number`                          | —          | Position of the first slide in view, when you control it.                                    |
| `defaultIndex`  | `number`                          | `0`        | Position it starts on.                                                                       |
| `onIndexChange` | `((index: number) => void)`       | —          | Called with the position once it has changed, by a button, a swipe or by itself.             |
| `slidesPerView` | `number`                          | `1`        | How many slides are in view. `1.2` lets the next one peek in.                                |
| `minSlideWidth` | `number \| string`                | —          | The narrowest a slide may get, as a CSS length. Fewer are shown when they would be narrower. |
| `slidesPerMove` | `number`                          | `1`        | How many slides a button moves by.                                                           |
| `loop`          | `boolean`                         | `false`    | Goes from the last slide to the first, and back.                                             |
| `autoPlay`      | `number`                          | —          | Moves on by itself after this many milliseconds. Adds a pause button.                        |
| `arrows`        | `"inside" \| "outside" \| "none"` | `"inside"` | Where the arrows are.                                                                        |
| `dots`          | `boolean`                         | `true`     | Shows a dot for each position.                                                               |
| `indicator`     | `"dots" \| "bars" \| "count"`     | `"dots"`   | What stands for the positions: dots, bars that share a line, or the words "3 of 12".         |
| `gap`           | `number \| string`                | `"1rem"`   | Space between slides, as a CSS length.                                                       |
| `messages`      | `Messages`                        | —          | Replaces the built-in strings, for translation.                                              |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The slides are in a row that scrolls with the browser's own snapping, so a swipe feels as it does elsewhere.

## CSS contract

```
.uir-carousel            data-arrows
.uir-carousel__arrow
.uir-carousel__previous
.uir-carousel__next
.uir-carousel__frame
.uir-carousel__viewport
.uir-carousel__slide     data-shown
.uir-carousel__controls
.uir-carousel__play
.uir-carousel__dots       data-indicator
.uir-carousel__count
.uir-carousel__dot
```

Variables (read, never declared): `--uir-carousel-button-border`, `--uir-carousel-button-fill`, `--uir-carousel-button-hover`, `--uir-carousel-button-size`, `--uir-carousel-button-text`, `--uir-carousel-dot`, `--uir-carousel-dot-current`, `--uir-carousel-gap`, `--uir-carousel-min-slide`, `--uir-carousel-per-view`, `--uir-carousel-radius`.

## Keyboard

- `Tab` goes to the arrows, the slides and the dots.
- With the focus on the slides, `ArrowLeft` and `ArrowRight` move by one step, and swap in a right-to-left page.

## Accessibility

- It is a region named by `label` and announced as a carousel. Each slide says its place: "2 of 5".
- Slides out of view are out of the tab order and hidden from screen readers.
- After a button, the new place is read out. A slide that moves by itself is not announced.
- It stops moving by itself under the pointer, while the focus is inside, in a hidden tab, and for people who asked for less motion.

## Gaps

- `loop` goes back through the row. It does not repeat the slides.
