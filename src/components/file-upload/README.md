# FileUpload

Choose files, drop them or paste them, and follow each one until it is uploaded.

```tsx
<FileUpload
  label="Attachments"
  hint="PDF, up to 5 MB each"
  accept="application/pdf"
  maxSize={5_000_000}
  multiple
  upload={async (file, { signal, onProgress }) => {
    const { url } = await send(file, { signal, onProgress });
    return { url };
  }}
/>
```

## Usage

- Without `upload` it collects files: read them from `onValueChange`, or give it a `name` and let the form submit them.
- With `upload` each file is sent as it is added. Report progress from 0 to 100, stop when `signal` aborts, and return the address if there is one. A rejected promise shows its message and a button to try again.
- `accept`, `maxSize`, `minSize`, `maxFiles` and `validate` turn files away, each with a reason under the field. `onReject` reports them. Check again on the server: a browser can be told anything.
- `value` items can be files that are already there: `{ id, name, size, url, status: "done" }`.
- `layout="grid"` shows tiles, for pictures. `variant="button"` leaves only a button, for a tight form.
- `directory` chooses a whole folder.

## Props

| Prop            | Type                                                                                         | Default      | Notes                                                                                                                                                                                                                                                          |
| --------------- | -------------------------------------------------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`         | `readonly FileUploadItem[]`                                                                  | —            | The files in the list, when controlled.                                                                                                                                                                                                                        |
| `defaultValue`  | `readonly FileUploadItem[]`                                                                  | —            | The files to start with, when uncontrolled.                                                                                                                                                                                                                    |
| `onValueChange` | `((items: FileUploadItem[]) => void)`                                                        | —            | Called with the whole list when a file is added, removed or makes progress.                                                                                                                                                                                    |
| `onFilesAdd`    | `((files: File[]) => void)`                                                                  | —            | Called with the files that passed the checks, right after they were added.                                                                                                                                                                                     |
| `onReject`      | `((rejections: FileUploadRejection[]) => void)`                                              | —            | Called with the files that were turned away, and why.                                                                                                                                                                                                          |
| `onRemove`      | `((item: FileUploadItem) => void)`                                                           | —            | Called with the file that was removed.                                                                                                                                                                                                                         |
| `upload`        | `((file: File, handle: FileUploadHandle) => Promise<{ url?: string \| undefined } \| void>)` | —            | Uploads one file. Runs for each file as it is added, and again on "try again". The list follows the promise: uploading, then done, or failed with the error's message. Resolve with a `url` to link the name to it. Leave it out to handle the files yourself. |
| `accept`        | `string`                                                                                     | —            | Kinds of file accepted, as in HTML: `"image/*,.pdf"`. Dropped files are checked too.                                                                                                                                                                           |
| `multiple`      | `boolean`                                                                                    | `false`      | Accepts more than one file. With `false`, a new file replaces the last.                                                                                                                                                                                        |
| `maxFiles`      | `number`                                                                                     | —            | Most files in the list.                                                                                                                                                                                                                                        |
| `maxSize`       | `number`                                                                                     | —            | Largest file accepted, in bytes.                                                                                                                                                                                                                               |
| `minSize`       | `number`                                                                                     | —            | Smallest file accepted, in bytes.                                                                                                                                                                                                                              |
| `validate`      | `((file: File) => string \| null \| undefined)`                                              | —            | Your own check. Return a sentence to turn the file away with it.                                                                                                                                                                                               |
| `directory`     | `boolean`                                                                                    | `false`      | Lets the user choose a whole folder.                                                                                                                                                                                                                           |
| `variant`       | `"dropzone" \| "button"`                                                                     | `"dropzone"` | A `dropzone` area, or only a `button`. Both take dropped and pasted files.                                                                                                                                                                                     |
| `label`         | `ReactNode`                                                                                  | —            | Visible label.                                                                                                                                                                                                                                                 |
| `prompt`        | `ReactNode`                                                                                  | —            | The line in the drop area, or the text of the button.                                                                                                                                                                                                          |
| `hint`          | `ReactNode`                                                                                  | —            | What is accepted, in words: "PDF or PNG, up to 5 MB".                                                                                                                                                                                                          |
| `helperText`    | `ReactNode`                                                                                  | —            | Help or error text under the field.                                                                                                                                                                                                                            |
| `icon`          | `ReactNode`                                                                                  | —            | Replaces the icon in the drop area. `false` for none.                                                                                                                                                                                                          |
| `showList`      | `boolean`                                                                                    | `true`       | Shows the list of files.                                                                                                                                                                                                                                       |
| `layout`        | `"rows" \| "grid"`                                                                           | `"rows"`     | Shows the files in rows, or as a `grid` of tiles for pictures.                                                                                                                                                                                                 |
| `previews`      | `boolean`                                                                                    | `true`       | Shows small pictures of image files.                                                                                                                                                                                                                           |
| `itemActions`   | `((item: FileUploadItem) => ReactNode)`                                                      | —            | Extra controls for a file, such as a download button.                                                                                                                                                                                                          |
| `invalid`       | `boolean`                                                                                    | `false`      | Marks the field as having a problem.                                                                                                                                                                                                                           |
| `status`        | `"warning" \| "success" \| "info"`                                                           | —            | Something to say about the files that is not an error. Put the reason in `helperText`. `invalid` goes before it. Each file has a `status` of its own too, for its upload.                                                                                      |
| `tone`          | `Tone`                                                                                       | `"primary"`  | Colour while files are dragged over, and of the progress bar.                                                                                                                                                                                                  |
| `size`          | `Size`                                                                                       | `"md"`       | Size of the drop area or the button.                                                                                                                                                                                                                           |
| `locale`        | `string`                                                                                     | —            | Locale for file sizes. The browser's by default.                                                                                                                                                                                                               |
| `messages`      | `Messages`                                                                                   | —            | Replaces the built-in strings, by key.                                                                                                                                                                                                                         |
| `slotProps`     | `PartSlotProps<FileUploadPart>`                                                              | —            | Extra props per inner part.                                                                                                                                                                                                                                    |

`className` and `style` go to the root. `ref` and native attributes reach the input. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- The same name, size and date count as the same file, which is added once.
- Pictures get a preview made in the browser, and its memory is given back when they are removed.

## CSS contract

```
.uir-file-upload            data-variant, data-size, data-tone, data-dragging, data-invalid, data-status, data-disabled
.uir-file-upload__label
.uir-file-upload__required
.uir-file-upload__dropzone
.uir-file-upload__input
.uir-file-upload__icon
.uir-file-upload__button
.uir-file-upload__prompt
.uir-file-upload__hint
.uir-file-upload__problems
.uir-file-upload__helper
.uir-file-upload__list      data-layout
.uir-file-upload__item      data-status
.uir-file-upload__preview
.uir-file-upload__copy
.uir-file-upload__name
.uir-file-upload__meta
.uir-file-upload__progress
.uir-file-upload__action    data-remove
```

Variables (read, never declared): `--uir-file-upload-active`, `--uir-file-upload-border`, `--uir-file-upload-fill`, `--uir-file-upload-hover`, `--uir-file-upload-icon`, `--uir-file-upload-item-radius`, `--uir-file-upload-pad`, `--uir-file-upload-preview-size`, `--uir-file-upload-radius`, `--uir-file-upload-tile-min`.

## Keyboard

- `Tab` goes to the drop area, then to the controls of each file.
- `Enter` or `Space` on it opens the system's file chooser.
- Pasting a file while the field has the focus adds it.

## Accessibility

- The control is the browser's own file input, stretched over the drop area, so dropping is never the only way.
- Its name is the label and the prompt. The hint and the problems describe it.
- Files that are turned away, and uploads that fail, are read out at once.
- The buttons name their file: "Remove contract.pdf". After removing one, the focus goes to the next.

## Gaps

- No upload in parts and no resuming. `upload` can do either.
