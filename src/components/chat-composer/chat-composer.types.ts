import type { ReactNode, Ref, TextareaHTMLAttributes } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** What `onSend` gets. */
export interface ChatDraft {
  /** The text, without the space around it. */
  text: string;
  /** The files that go with it. */
  files: File[];
}

/** A ready answer, over the field. */
export interface ChatSuggestion {
  /** What the button says. */
  label: string;
  /** What is sent. The label when it is left out. */
  value?: string | undefined;
  /** An icon before the label. */
  icon?: ReactNode;
}

/** Why a file was turned away. */
export type ChatFileRejectReason = "type" | "too-large" | "too-many";

/** Inner parts of a composer, for `classNames`. */
export type ChatComposerPart =
  | "root"
  | "suggestions"
  | "box"
  | "files"
  | "file"
  | "input"
  | "bar"
  | "attach"
  | "send"
  | "counter"
  | "error"
  | "hint";

export interface ChatComposerOwnProps {
  /** Called with the text and the files. Return `false` to keep them in the field. */
  onSend: (draft: ChatDraft) => void | boolean;
  /** The text, when controlled. */
  value?: string | undefined;
  /** The text at first, when it is not controlled. */
  defaultValue?: string | undefined;
  /** Called with the new text. */
  onValueChange?: ((value: string) => void) | undefined;
  /** The field's accessible name. "Message" by default. */
  label?: string | undefined;
  /** `enter` sends on Enter, and Shift with Enter starts a line. `mod-enter` sends on Ctrl or Command with Enter. @default "enter" */
  sendOn?: "enter" | "mod-enter" | undefined;

  /** An answer is on its way. The send button stops it, by `onStop`. @default false */
  responding?: boolean | undefined;
  /** Called by the stop button, and by Escape. */
  onStop?: (() => void) | undefined;
  /** The message is being sent. The send button is busy. @default false */
  sending?: boolean | undefined;

  /** Adds a button to attach files, which can also be dropped or pasted. @default false */
  attachable?: boolean | undefined;
  /** The files, when controlled. */
  files?: readonly File[] | undefined;
  /** Called with the new files. */
  onFilesChange?: ((files: File[]) => void) | undefined;
  /** Kinds of file accepted, as in HTML: `"image/*,.pdf"`. */
  accept?: string | undefined;
  /** Most files with one message. @default 10 */
  maxFiles?: number | undefined;
  /** Largest file accepted, in bytes. */
  maxFileSize?: number | undefined;
  /** Called with a file that was turned away, and why. */
  onFileReject?: ((file: File, reason: ChatFileRejectReason) => void) | undefined;

  /** Ready answers over the field. A press sends one. */
  suggestions?: readonly (string | ChatSuggestion)[] | undefined;
  /** What a press on a suggestion does. `fill` puts it in the field to change it first. @default "send" */
  suggestionAction?: "send" | "fill" | undefined;

  /** Buttons at the start, after the one for files. */
  startActions?: ReactNode;
  /** Buttons at the end, before send. */
  endActions?: ReactNode;
  /** A line under the field: "Answers can be wrong". */
  hint?: ReactNode;

  /** `inline` keeps the buttons beside the text, and `stacked` puts them in a row under it. @default "inline" */
  layout?: "inline" | "stacked" | undefined;
  /** What the box looks like. @default "outline" */
  variant?: "outline" | "soft" | "elevated" | undefined;
  /** Colour of the send button and of the focus ring. @default "primary" */
  tone?: Tone | undefined;
  /** Size of the component. @default "md" */
  size?: Size | undefined;
  /** Lines at first. @default 1 */
  minRows?: number | undefined;
  /** Most lines before the text scrolls. @default 8 */
  maxRows?: number | undefined;
  /** Most letters. A count shows near the end of them, and a longer text cannot be sent. */
  maxLength?: number | undefined;
  /** Cannot be used. @default false */
  disabled?: boolean | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<ChatComposerPart> | undefined;
  /** Forwarded to the text field. */
  ref?: Ref<HTMLTextAreaElement> | undefined;
}

export type ChatComposerProps = ChatComposerOwnProps &
  Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    keyof ChatComposerOwnProps | "rows" | "children"
  >;
