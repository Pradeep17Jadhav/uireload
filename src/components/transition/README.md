# Transition

Shows and hides its content with a movement: fade, grow, zoom, slide, blur or flip. `TransitionGroup` does it for the items of a list.

```tsx
<Transition in={open} effect="slide" distance={16} unmountOnExit>
  <Alert tone="success">Your changes are saved.</Alert>
</Transition>

<TransitionGroup as="ul" itemAs="li" effect="grow" stagger={40}>
  {files.map((file) => (
    <FileTile key={file.id} name={file.name} />
  ))}
</TransitionGroup>
```

## Usage

- `effect` is how it moves, and `direction` and `distance` where from.
- `duration` takes a step of the theme or milliseconds, and an object for coming and going apart.
- `appear` plays it when it is first drawn too.
- `unmountOnExit` takes it off the page once it is gone. Without it, it keeps its room and is only out of reach.
- In a `TransitionGroup` give each child a `key`. One that is taken away stays until it has gone, and the others move to their new places.
- When the room should open and close too, use `Collapse`. `Dialog`, `Drawer` and `Snackbar` move by themselves.

## Props

### Transition

| Prop               | Type                                                                              | Default    | Notes                                                                                                                                                         |
| ------------------ | --------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `in`               | `boolean`                                                                         | `true`     | Shown (`true`) or gone (`false`).                                                                                                                             |
| `appear`           | `boolean`                                                                         | `false`    | Plays when it is first drawn as well.                                                                                                                         |
| `delay`            | `number`                                                                          | `0`        | How long to wait before it starts to come in, in milliseconds.                                                                                                |
| `unmountOnExit`    | `boolean`                                                                         | `false`    | Takes the content off the page once it is gone, and with it the room it had.                                                                                  |
| `onTransitionDone` | `((open: boolean) => void)`                                                       | —          | Called when it has come in, with `true`, or gone, with `false`.                                                                                               |
| `as`               | `ElementType`                                                                     | `"div"`    | The element to draw.                                                                                                                                          |
| `children`         | `ReactNode`                                                                       | —          | The content.                                                                                                                                                  |
| `effect`           | `TransitionEffect`                                                                | `"fade"`   | How it comes and goes.                                                                                                                                        |
| `direction`        | `TransitionDirection`                                                             | `"up"`     | Which way it moves in, for `slide` and `flip`.                                                                                                                |
| `distance`         | `number \| string`                                                                | `"100%"`   | How far `slide` moves: pixels, or any CSS length. `"100%"` is its own size, `"100vw"` the width of the page. A short way such as `16` fades at the same time. |
| `origin`           | `string`                                                                          | `"center"` | The point `grow` and `zoom` start from, as in CSS: `"top left"`.                                                                                              |
| `duration`         | `TransitionDuration \| { enter?: TransitionDuration; exit?: TransitionDuration }` | —          | How long it takes. Give the way in and the way out apart with an object. By default out is quicker.                                                           |
| `easing`           | `string`                                                                          | —          | The curve of the movement, as in CSS. By default that of the theme.                                                                                           |

### TransitionGroup

| Prop            | Type                                                                              | Default    | Notes                                                                                                                                                         |
| --------------- | --------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`      | `ReactNode`                                                                       | —          | Elements, each with a `key`. One that is taken away stays until it has gone.                                                                                  |
| `appear`        | `boolean`                                                                         | `false`    | Plays for the ones that are there from the start as well.                                                                                                     |
| `stagger`       | `number`                                                                          | `0`        | How long each one waits after the one before it, when several come at once, in milliseconds.                                                                  |
| `move`          | `boolean`                                                                         | `true`     | Moves the others smoothly to their new places, when one comes, goes or changes places.                                                                        |
| `as`            | `ElementType`                                                                     | `"div"`    | The element around them, such as `"ul"`.                                                                                                                      |
| `itemAs`        | `ElementType`                                                                     | `"div"`    | The element around each one, such as `"li"`.                                                                                                                  |
| `itemClassName` | `string`                                                                          | —          | A class for the element around each one.                                                                                                                      |
| `effect`        | `TransitionEffect`                                                                | `"fade"`   | How it comes and goes.                                                                                                                                        |
| `direction`     | `TransitionDirection`                                                             | `"up"`     | Which way it moves in, for `slide` and `flip`.                                                                                                                |
| `distance`      | `number \| string`                                                                | `"100%"`   | How far `slide` moves: pixels, or any CSS length. `"100%"` is its own size, `"100vw"` the width of the page. A short way such as `16` fades at the same time. |
| `origin`        | `string`                                                                          | `"center"` | The point `grow` and `zoom` start from, as in CSS: `"top left"`.                                                                                              |
| `duration`      | `TransitionDuration \| { enter?: TransitionDuration; exit?: TransitionDuration }` | —          | How long it takes. Give the way in and the way out apart with an object. By default out is quicker.                                                           |
| `easing`        | `string`                                                                          | —          | The curve of the movement, as in CSS. By default that of the theme.                                                                                           |

`className`, `style`, `ref` and native attributes reach the root, which is `as`.

## Design notes

Provenance is in `docs/references.md`.

- Turned around halfway, it goes back from where it is.
- It adds one element around the content, and changes nothing in it.
- The lengths and the curve are those of the theme, so changing the tokens changes them all.

## CSS contract

```
.uir-transition   data-direction, data-effect, data-moving, data-near, data-state
```

Variables (read, never declared): `--uir-transition-blur`, `--uir-transition-delay`, `--uir-transition-distance`, `--uir-transition-easing`, `--uir-transition-enter`, `--uir-transition-exit`, `--uir-transition-origin`, `--uir-transition-perspective`.

## Keyboard

- There is nothing to operate. What is gone is no tab stop.

## Accessibility

- What is gone is hidden from screen readers and the keyboard, also while it is leaving.
- Nothing moves for people who asked their system for less motion. It comes and goes at once.
- It says nothing by itself. Use `Alert` or `announce` for what has to be heard.
