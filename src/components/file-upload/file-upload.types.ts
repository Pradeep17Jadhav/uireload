import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import type { Messages } from "../../i18n";
import type { FieldStatus, Size, Tone } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";

/** Where a file is on its way. */
export type FileUploadStatus = "ready" | "uploading" | "done" | "error";

/** One file in the list. */
export interface FileUploadItem {
  /** Stable identity. Also the React key. */
  id: string;
  /** The name shown. */
  name: string;
  /** The file itself. Missing for one that is on the server already. */
  file?: File | undefined;
  /** Size in bytes. */
  size?: number | undefined;
  /** MIME type, such as `image/png`. */
  type?: string | undefined;
  /** Where it is on its way. @default "ready" */
  status?: FileUploadStatus | undefined;
  /** How much is uploaded, from 0 to 100. Leave it out when that is unknown. */
  progress?: number | undefined;
  /** What went wrong, shown under the name. */
  error?: ReactNode | undefined;
  /** Makes the name a link to the file. */
  url?: string | undefined;
  /** Address of a small picture. Image files get one by themselves. */
  thumbnail?: string | undefined;
}

/** Why a file was turned away. */
export type FileUploadRejectReason =
  "type" | "too-large" | "too-small" | "too-many" | "duplicate" | "custom";

/** A file that was turned away. */
export interface FileUploadRejection {
  file: File;
  reason: FileUploadRejectReason;
  /** The sentence shown to the user. */
  message: string;
}

/** Handed to `upload` along with the file. */
export interface FileUploadHandle {
  /** Aborts when the user cancels or removes the file. Pass it to `fetch`. */
  signal: AbortSignal;
  /** Reports how much is uploaded, from 0 to 100. */
  onProgress: (percent: number) => void;
}

/** Inner parts of a file upload, for `classNames` and `slotProps`. */
export type FileUploadPart =
  | "root"
  | "label"
  | "dropzone"
  | "input"
  | "icon"
  | "prompt"
  | "button"
  | "hint"
  | "helper"
  | "list"
  | "item"
  | "preview"
  | "name"
  | "meta"
  | "progress"
  | "action";

export interface FileUploadOwnProps {
  /** The files in the list, when controlled. */
  value?: readonly FileUploadItem[] | undefined;
  /** The files to start with, when uncontrolled. */
  defaultValue?: readonly FileUploadItem[] | undefined;
  /** Called with the whole list when a file is added, removed or makes progress. */
  onValueChange?: ((items: FileUploadItem[]) => void) | undefined;
  /** Called with the files that passed the checks, right after they were added. */
  onFilesAdd?: ((files: File[]) => void) | undefined;
  /** Called with the files that were turned away, and why. */
  onReject?: ((rejections: FileUploadRejection[]) => void) | undefined;
  /** Called with the file that was removed. */
  onRemove?: ((item: FileUploadItem) => void) | undefined;
  /**
   * Uploads one file. Runs for each file as it is added, and again on "try again". The list follows
   * the promise: uploading, then done, or failed with the error's message. Resolve with a `url` to
   * link the name to it. Leave it out to handle the files yourself.
   */
  upload?:
    | ((file: File, handle: FileUploadHandle) => Promise<{ url?: string | undefined } | void>)
    | undefined;
  /** Kinds of file accepted, as in HTML: `"image/*,.pdf"`. Dropped files are checked too. */
  accept?: string | undefined;
  /** Accepts more than one file. With `false`, a new file replaces the last. @default false */
  multiple?: boolean | undefined;
  /** Most files in the list. */
  maxFiles?: number | undefined;
  /** Largest file accepted, in bytes. */
  maxSize?: number | undefined;
  /** Smallest file accepted, in bytes. */
  minSize?: number | undefined;
  /** Your own check. Return a sentence to turn the file away with it. */
  validate?: ((file: File) => string | null | undefined) | undefined;
  /** Lets the user choose a whole folder. @default false */
  directory?: boolean | undefined;
  /** A `dropzone` area, or only a `button`. Both take dropped and pasted files. @default "dropzone" */
  variant?: "dropzone" | "button" | undefined;
  /** Visible label. */
  label?: ReactNode | undefined;
  /** The line in the drop area, or the text of the button. */
  prompt?: ReactNode | undefined;
  /** What is accepted, in words: "PDF or PNG, up to 5 MB". */
  hint?: ReactNode | undefined;
  /** Help or error text under the field. */
  helperText?: ReactNode | undefined;
  /** Replaces the icon in the drop area. `false` for none. */
  icon?: ReactNode | undefined;
  /** Shows the list of files. @default true */
  showList?: boolean | undefined;
  /** Shows the files in rows, or as a `grid` of tiles for pictures. @default "rows" */
  layout?: "rows" | "grid" | undefined;
  /** Shows small pictures of image files. @default true */
  previews?: boolean | undefined;
  /** Extra controls for a file, such as a download button. */
  itemActions?: ((item: FileUploadItem) => ReactNode) | undefined;
  /** Marks the field as having a problem. @default false */
  invalid?: boolean | undefined;
  /** Something to say about the files that is not an error. `invalid` goes before it. Each file has a `status` of its own too, for its upload. */
  status?: FieldStatus | undefined;
  /** Colour while files are dragged over, and of the progress bar. @default "primary" */
  tone?: Tone | undefined;
  /** Size of the drop area or the button. @default "md" */
  size?: Size | undefined;
  /** Locale for file sizes. The browser's by default. */
  locale?: string | undefined;
  /** Replaces the built-in strings, by key. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<FileUploadPart> | undefined;
  /** Extra props per inner part. */
  slotProps?: PartSlotProps<FileUploadPart> | undefined;
  /** Forwarded to the file `<input>`. */
  ref?: Ref<HTMLInputElement> | undefined;
}

export type FileUploadProps = FileUploadOwnProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, keyof FileUploadOwnProps | "type" | "children">;
