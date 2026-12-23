# ErrorBoundary

Shows a message in place of a part of the page that crashed, with a way to try again.

A secondary component, built on `EmptyState`, `Button`, `CopyButton` and `Collapse`.

```tsx
<ErrorBoundary
  title="The sales chart could not be shown"
  onError={(error) => report(error)}
  resetKeys={[month]}
>
  <SalesChart month={month} />
</ErrorBoundary>
```

## Usage

- Put one around each part that can fail by itself, such as a chart, and one around the content of each page with `display="page"`.
- "Try again" draws the content again. Clear what went wrong in `onReset`, or it fails again.
- `resetKeys` tries again by itself when one of them changes, such as the address of the page.
- `onError` is for your error reports. It gets the error, and where in the page it was.
- `showDetails` shows the error itself. Set it for developers only: `showDetails={import.meta.env.DEV}`.
- `fallback` draws something of your own, and gets the error and `reset`.
- React catches only what is thrown while drawing. For an event or a request, use the `useThrowError` hook: `fetchSales().catch(throwError)`.

## Props

| Prop          | Type                                                              | Default    | Notes                                                                                                                |
| ------------- | ----------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------- |
| `children`    | `ReactNode`                                                       | —          | The part of the page that is watched.                                                                                |
| `fallback`    | `ReactNode \| ((props: ErrorBoundaryFallbackProps) => ReactNode)` | —          | Shown in place of the message. A function gets the error, and `reset` to try again.                                  |
| `onError`     | `((error: unknown, info: ErrorInfo) => void)`                     | —          | Called once for each error, with where it was. For your error reports.                                               |
| `onReset`     | `(() => void)`                                                    | —          | Called by "Try again", before the content is drawn again. For clearing what went wrong.                              |
| `resetKeys`   | `readonly unknown[]`                                              | —          | Tries again by itself when one of these changes, such as the address of the page.                                    |
| `display`     | `"block" \| "inline" \| "page"`                                   | `"block"`  | `block` stands in the page in a frame, `inline` is one line for a small place, and `page` fills the height there is. |
| `title`       | `ReactNode`                                                       | —          | What happened. "Something went wrong" by default.                                                                    |
| `description` | `ReactNode`                                                       | —          | What to do about it. `null` for nothing.                                                                             |
| `icon`        | `ReactNode`                                                       | —          | An icon in place of the warning sign. `null` for none.                                                               |
| `retryLabel`  | `string`                                                          | —          | Words on the button. "Try again" by default.                                                                         |
| `retry`       | `boolean`                                                         | `true`     | Whether there is a button to try again.                                                                              |
| `actions`     | `ReactNode`                                                       | —          | More buttons beside it, such as a link to the start page.                                                            |
| `showDetails` | `boolean`                                                         | `false`    | Shows the error itself, to open and copy. For developers, and never for customers.                                   |
| `tone`        | `Tone`                                                            | `"danger"` | Colour of the icon and the button.                                                                                   |
| `size`        | `Size`                                                            | `"md"`     | Size of the component.                                                                                               |
| `messages`    | `Messages`                                                        | —          | Replaces the built-in strings, for translation.                                                                      |

`className`, `style`, `ref` and native attributes reach the message. While all is well the component adds no element. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- `display="inline"` is one line for a small place. It leaves the description out.
- An error while the page is drawn on a server is not caught here. React sends the nearest `Suspense` instead, and tries again in the browser.

## CSS contract

```
.uir-error-boundary__retry
.uir-error-boundary            data-display
.uir-error-boundary__actions
.uir-error-boundary__details
.uir-error-boundary__report
.uir-error-boundary__copy
```

Variables (read, never declared): `--uir-error-boundary-report-fill`.

## Keyboard

- `Tab` reaches the buttons and, once open, the details. The arrow keys scroll those.

## Accessibility

- The message is an `alert`, because it comes in place of something and nobody would know without being told.
- The title is no heading, so it does not break the order of the page.
