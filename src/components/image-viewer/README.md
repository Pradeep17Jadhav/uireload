# ImageViewer

Pictures on the page that open large, with zoom, turning and a way through the set.

```tsx
<ImageViewer
  label="Photos of the flat"
  images={[
    { src: "/kitchen.jpg", thumbnail: "/kitchen-small.jpg", alt: "The kitchen, with a window" },
    { src: "/garden.jpg", alt: "The garden from above", caption: "Shared with one neighbour" },
  ]}
/>
```

## Usage

- Give each picture an `alt`, and a `thumbnail` when the pictures are large.
- `layout` is a `grid`, a `row`, or `none` to open it yourself with `open` and `index`.
- `maxVisible` shows some of them, and how many more there are.
- `actions` chooses the buttons and their order, and `extraActions` adds your own.
- To go through pictures on the page itself, use `Carousel`.

## Props

| Prop                   | Type                                                      | Default                                   | Notes                                                                                                            |
| ---------------------- | --------------------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `images`               | `readonly ImageViewerImage[]`                             | —                                         | The pictures, in order.                                                                                          |
| `open`                 | `boolean`                                                 | —                                         | Whether the viewer is open, controlled.                                                                          |
| `defaultOpen`          | `boolean`                                                 | `false`                                   | Whether it is open at first, when it is not controlled.                                                          |
| `onOpenChange`         | `((open: boolean) => void)`                               | —                                         | Called with the new state when it opens or closes.                                                               |
| `index`                | `number`                                                  | —                                         | Index of the large picture, controlled.                                                                          |
| `defaultIndex`         | `number`                                                  | `0`                                       | The picture at first, when it is not controlled.                                                                 |
| `onIndexChange`        | `((index: number) => void)`                               | —                                         | Called with the index of the new picture.                                                                        |
| `layout`               | `ImageViewerLayout`                                       | `"grid"`                                  | The small pictures on the page.                                                                                  |
| `size`                 | `Size`                                                    | `"md"`                                    | Size of the small pictures.                                                                                      |
| `aspectRatio`          | `string`                                                  | `"1"`                                     | Shape of the small pictures: `"1"`, `"16 / 9"`.                                                                  |
| `imageLoading`         | `"lazy" \| "eager"`                                       | `"lazy"`                                  | When the small pictures load. `eager` for pictures at the top of a page.                                         |
| `maxVisible`           | `number`                                                  | —                                         | Shows this many small pictures, with how many more there are on the last one.                                    |
| `actions`              | `readonly ImageViewerAction[]`                            | `["zoom", "rotate", "reset", "download"]` | The buttons, in their order.                                                                                     |
| `prerender`            | `boolean`                                                 | `false`                                   | Keeps the captions, and the pictures that have no small one on the page, in the HTML while the viewer is closed. |
| `extraActions`         | `((image: ImageViewerImage, index: number) => ReactNode)` | —                                         | More buttons, before the one that closes the viewer.                                                             |
| `loop`                 | `boolean`                                                 | `true`                                    | Goes on with the first picture after the last one.                                                               |
| `showStrip`            | `boolean`                                                 | `true`                                    | Shows the row of pictures at the bottom when there is more than one.                                             |
| `showCounter`          | `boolean`                                                 | `true`                                    | Shows "2 of 5" when there is more than one.                                                                      |
| `maxZoom`              | `number`                                                  | `5`                                       | How large it can get, where 1 fits the screen.                                                                   |
| `zoomStep`             | `number`                                                  | `0.5`                                     | How much one press on a zoom button adds.                                                                        |
| `wheelZoom`            | `boolean`                                                 | `true`                                    | Zooms with the wheel of the mouse.                                                                               |
| `backdrop`             | `"dark" \| "blur" \| "surface"`                           | `"dark"`                                  | What is behind the large picture.                                                                                |
| `closeOnBackdropPress` | `boolean`                                                 | `true`                                    | Closes when the space beside the picture is pressed.                                                             |
| `label`                | `string`                                                  | —                                         | What the set shows, for screen readers. "Pictures" by default.                                                   |
| `messages`             | `Messages`                                                | —                                         | Replaces the built-in strings, for translation.                                                                  |
| `slotProps`            | `PartSlotProps<ImageViewerPart>`                          | —                                         | Native attributes per inner part.                                                                                |

`className`, `style`, `ref` and native attributes reach the element around the small pictures. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- The pictures beside the open one are loaded ahead.
- A picture of another site opens in a new tab when it is downloaded, because browsers do not save those.

## CSS contract

```
.uir-image-viewer__button
.uir-image-viewer               data-layout, data-size
.uir-image-viewer__thumbnail
.uir-image-viewer__missing
.uir-image-viewer__more
.uir-image-viewer__hint
.uir-image-viewer__viewer       data-backdrop, data-closing
.uir-image-viewer__stage        data-dragging, data-zoomed
.uir-image-viewer__error
.uir-image-viewer__loading
.uir-image-viewer__slide        data-loaded, data-side
.uir-image-viewer__image
.uir-image-viewer__toolbar
.uir-image-viewer__counter
.uir-image-viewer__actions
.uir-image-viewer__arrow        data-side
.uir-image-viewer__foot
.uir-image-viewer__caption
.uir-image-viewer__strip
.uir-image-viewer__strip-item   data-current
```

Variables (read, never declared): `--uir-image-viewer-gap`, `--uir-image-viewer-radius`, `--uir-image-viewer-ratio`, `--uir-image-viewer-thumbnail`.

## Keyboard

- The arrow keys go through the set, or move a picture that is zoomed. `Home` and `End` go to the ends.
- `+` and `-` zoom, and `0` goes back to the whole picture.
- `Escape` closes it.

## On phones and tablets

- The buttons of the toolbar stay on one line, also on the smallest phone.

## Search engines

- Each small picture has its own `alt`. The name of the button around it is what a screen reader reads.
- Set `imageLoading="eager"` when the pictures are at the top of the page, so that they do not wait.
- Captions, and pictures past `maxVisible` or with `layout="none"`, are not in the HTML until the viewer opens. `prerender` keeps them there, hidden and not loaded, for a gallery that has to be found.

## Accessibility

- The large view is a `dialog` with the name of the set. The focus goes back to the small picture.
- Each new picture is read out with its number and its `alt`.
- Everything the mouse and fingers do has a button or a key too.

## Gaps

- The row of small pictures is for the mouse and touch. The arrow keys do the same.
