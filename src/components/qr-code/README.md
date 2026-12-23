# QRCode

A code that a phone scans to open a link, pay or join a network.

```tsx
<QRCode
  value="https://example.com/menu"
  label="Link to the menu"
  caption="Scan to see the menu"
  shape="rounded"
/>
```

## Usage

- Use a short link. The longer the text, the smaller the squares.
- Keep `color` much darker than `background`, and leave the `margin`.
- With a `logo` the code is made to be read without the squares under it. Keep `logoSize` small, and try it with a phone.
- `status` covers a code that must not be scanned: `loading`, `expired` or `scanned`.
- `download` saves it as a `png` or an `svg`.
- Give a `Link` or a `CopyButton` beside it, for people who cannot scan.

## Props

| Prop            | Type                        | Default     | Notes                                                                                                |
| --------------- | --------------------------- | ----------- | ---------------------------------------------------------------------------------------------------- |
| `value`         | `string`                    | —           | What is in the code: a link, a payment, any text.                                                    |
| `size`          | `Size \| number`            | `"md"`      | Size of the code: `sm`, `md`, `lg`, or pixels.                                                       |
| `errorLevel`    | `QRCodeErrorLevel`          | `"M"`       | How much can be hidden and still be read. At least `H` with a logo.                                  |
| `shape`         | `QRCodeShape`               | `"square"`  | The shape of the squares.                                                                            |
| `cornerShape`   | `QRCodeShape`               | —           | The shape of the three corners. Follows `shape` by default.                                          |
| `color`         | `string`                    | `"#000000"` | Colour of the squares, as in CSS. It has to be much darker than `background`.                        |
| `cornerColor`   | `string`                    | —           | Colour of the three corners. That of the squares by default.                                         |
| `background`    | `string`                    | `"#ffffff"` | Colour behind the code, in dark mode too, because many phones cannot read a light code on dark.      |
| `margin`        | `number`                    | `4`         | Empty squares around the code. A scanner needs four, less only where the page around it is as light. |
| `logo`          | `ReactNode`                 | —           | A picture in the middle: its address, or an element.                                                 |
| `logoSize`      | `number`                    | `0.22`      | How much of the width the logo takes, from 0 to 0.3.                                                 |
| `status`        | `QRCodeStatus`              | `"active"`  | Whether it can be scanned now.                                                                       |
| `onRefresh`     | `(() => void)`              | —           | Shows a button on an expired code, and calls this.                                                   |
| `statusContent` | `ReactNode`                 | —           | Shown over the code in place of the built-in words for the status.                                   |
| `caption`       | `ReactNode`                 | —           | Text under the code.                                                                                 |
| `download`      | `"png" \| "svg"`            | —           | Shows a button that saves the code as a picture of this kind.                                        |
| `downloadName`  | `string`                    | `"qr-code"` | Name of the saved picture, without its ending.                                                       |
| `label`         | `string`                    | —           | What the code is for, for screen readers: "Link to the menu". "QR code" by default.                  |
| `bordered`      | `boolean`                   | `true`      | A frame around the code.                                                                             |
| `messages`      | `Messages`                  | —           | Replaces the built-in strings, for translation.                                                      |
| `slotProps`     | `PartSlotProps<QRCodePart>` | —           | Native attributes per inner part.                                                                    |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- It is drawn as SVG by the library itself, so nothing is loaded and nothing is sent anywhere.
- Its colours are props and not tokens. They stay the same in dark mode, because many phones cannot read a light code on dark.
- It holds up to 2,953 bytes, 4,296 capitals or 7,089 digits. A better `errorLevel` is used when it fits in the same size.
- A picture of another site as `logo` is not in the download, because browsers do not allow it.

## CSS contract

```
.uir-qr-code             data-bordered, data-size, data-status
.uir-qr-code__frame
.uir-qr-code__problem
.uir-qr-code__code
.uir-qr-code__logo
.uir-qr-code__cover
.uir-qr-code__scanned
.uir-qr-code__word
.uir-qr-code__caption
.uir-qr-code__download
```

Variables (read, never declared): `--uir-qr-code-border`, `--uir-qr-code-logo-radius`, `--uir-qr-code-radius`, `--uir-qr-code-size`.

## Keyboard

- The code is no tab stop. `Enter` and `Space` press the buttons.

## Accessibility

- It is an image, named by `label`. Say what it is for, and not that it is a code.
- A change of `status` is read out, and a text that is too long is an alert.
