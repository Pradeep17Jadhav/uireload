import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames, PartSlotProps } from "../../types";

/** What starts editing: a press on the text or its pencil, a double press, or the pencil alone. */
export type EditableTextTrigger = "press" | "double-press" | "icon";

/** Inner parts of an editable text, for `classNames` and `slotProps`. */
export type EditableTextPart =
  "root" | "display" | "text" | "edit" | "editor" | "input" | "actions" | "count" | "error";

export interface EditableTextOwnProps {
  /** The text, when controlled. */
  value?: string | undefined;
  /** The text it starts with, when uncontrolled. */
  defaultValue?: string | undefined;
  /**
   * Called with the new text when it is saved, and not while it is typed. Return a promise and the field
   * stays open and busy until it settles; when it fails, it stays open with `errorText`.
   */
  onValueChange?: ((value: string) => void | Promise<unknown>) | undefined;
  /** Whether it is being edited, when controlled. */
  editing?: boolean | undefined;
  /** Whether it starts being edited, when uncontrolled. @default false */
  defaultEditing?: boolean | undefined;
  /** Called with the new state when editing starts and ends. */
  onEditingChange?: ((editing: boolean) => void) | undefined;
  /** Called when the changes are thrown away. */
  onCancel?: (() => void) | undefined;
  /** What the text is: "Project name". The name of the field for a screen reader. */
  label: string;
  /** Shown while there is no text. "Add text" by default. */
  placeholder?: string | undefined;
  /** What starts editing. @default "press" */
  trigger?: EditableTextTrigger | undefined;
  /** When the pencil shows: when pointed at, always, or never. It always shows for `trigger="icon"`. @default "hover" */
  icon?: "hover" | "always" | "none" | undefined;
  /** Edits several lines. Enter starts a new one, and Control or Command with Enter saves. @default false */
  multiline?: boolean | undefined;
  /** Shows a button to save and one to cancel. On by default for `multiline`. */
  showActions?: boolean | undefined;
  /** What leaving the field does with the changes. @default "save" */
  onLeave?: "save" | "cancel" | "keep" | undefined;
  /** Selects all of the text when editing starts. @default true */
  selectOnEdit?: boolean | undefined;
  /** The text may not be empty. An empty one is put back. @default false */
  required?: boolean | undefined;
  /** The most letters it can have. */
  maxLength?: number | undefined;
  /** Shows how many letters there are, out of `maxLength`. @default false */
  showCount?: boolean | undefined;
  /** What is wrong with a text, or `undefined` when it is fine. A text with something wrong is not saved. */
  validate?: ((value: string) => string | undefined) | undefined;
  /** Shown when saving failed. Give a function to build it from the error. */
  errorText?: ReactNode | ((error: unknown) => ReactNode) | undefined;
  /** Shows the text your way, such as a price from a number. */
  renderText?: ((value: string) => ReactNode) | undefined;
  /** The element around the text, such as `"h1"`. It keeps the size and weight of the text around it. @default "div" */
  as?: ElementType | undefined;
  /** Colour of the frame while it is edited. @default "primary" */
  tone?: Tone | undefined;
  /** Size of the buttons and the room around the text. @default "md" */
  size?: Size | undefined;
  /** Fills the width there is. @default false */
  fullWidth?: boolean | undefined;
  /** Shows the text and does not let it be edited. @default false */
  disabled?: boolean | undefined;
  /** Name of the text in a form. */
  name?: string | undefined;
  /** Id of the form to send the value with, when the field is not inside it. */
  form?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<EditableTextPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<EditableTextPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type EditableTextProps = EditableTextOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof EditableTextOwnProps | "children">;
