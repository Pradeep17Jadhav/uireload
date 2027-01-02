import type { ReactNode, Ref, TextareaHTMLAttributes } from "react";
import type { FieldStatus, Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames, PartSlotProps } from "../../types";

/** Someone or something that can be mentioned. */
export interface MentionOption {
  /** Stable identity, such as the id of the person. */
  value: string;
  /** The name shown, searched and put in the text. */
  label: string;
  /** A second line in the list. Searched too. */
  description?: string | undefined;
  /** A picture or icon before the name. */
  icon?: ReactNode | undefined;
  /** Shows the option but does not let it be picked. @default false */
  disabled?: boolean | undefined;
}

/** A sign that opens a list: `@` for people, `#` for topics. */
export interface MentionTrigger {
  /** The sign that is typed. */
  sign: string;
  /** What can be picked, or a function that finds it for what was typed after the sign. */
  options:
    | readonly MentionOption[]
    | ((query: string) => readonly MentionOption[] | Promise<readonly MentionOption[]>);
}

/** A mention that is in the text now. */
export interface Mention {
  /** The sign it was made with. */
  sign: string;
  /** What was picked. */
  option: MentionOption;
  /** Where it starts in the text. */
  start: number;
  /** Where it ends in the text. */
  end: number;
}

/** Inner parts of a mention field, for `classNames` and `slotProps`. */
export type MentionFieldPart =
  "root" | "label" | "control" | "input" | "mention" | "helper" | "popup" | "listbox" | "option";

export interface MentionFieldOwnProps {
  /** Who can be mentioned with `@`, or a function that finds them. `triggers` is for other signs. */
  options?: MentionTrigger["options"] | undefined;
  /** The signs that open a list, each with its options. Goes before `options`. */
  triggers?: readonly MentionTrigger[] | undefined;
  /** Options that are in the text from the start, when they are found by a function, so that they are marked. */
  known?: readonly MentionOption[] | undefined;
  /** The text, when controlled. */
  value?: string | undefined;
  /** The text it starts with, when uncontrolled. */
  defaultValue?: string | undefined;
  /** Called with the text, and with every mention that is in it. */
  onValueChange?: ((value: string, mentions: Mention[]) => void) | undefined;
  /** Called when an option is picked from the list. */
  onMention?: ((option: MentionOption, sign: string) => void) | undefined;
  /** Called with the text on Enter. Shift with Enter then starts a new line. For a chat. */
  onSubmit?: ((value: string, mentions: Mention[]) => void) | undefined;
  /** How long to wait after the last letter before a function is asked again, in milliseconds. @default 200 */
  searchDelay?: number | undefined;
  /** Marks the mentions in the text with a colour. @default true */
  highlight?: boolean | undefined;
  /** Takes a whole mention away when Backspace is pressed right after it. @default true */
  deleteWhole?: boolean | undefined;
  /** The lines it has when it is empty. @default 3 */
  minRows?: number | undefined;
  /** The lines it grows to. After that it scrolls. @default 10 */
  maxRows?: number | undefined;
  /** Draws an option in the list your way. */
  renderOption?: ((option: MentionOption, state: { active: boolean }) => ReactNode) | undefined;
  /** Shown in the list when nothing fits. "No options" by default. */
  noOptionsText?: ReactNode | undefined;
  /** Something under the text, inside the frame: buttons to attach or send. */
  footer?: ReactNode | undefined;
  /** Text above the field. */
  label?: ReactNode | undefined;
  /**
   * Puts the label inside the box, where a placeholder would be, and moves it up onto the edge once there
   * is a value or the field is in use. As `Textbox` does with `variant="outline"`.
   *
   * @default false
   */
  floatingLabel?: boolean | undefined;
  /** Text under the field: a hint, or what is wrong. */
  helperText?: ReactNode | undefined;
  /** The text is not accepted. Say why in `helperText`. @default false */
  invalid?: boolean | undefined;
  /** Something to say about the text that is not an error. `invalid` goes before it. */
  status?: FieldStatus | undefined;
  /** What the field looks like. `filled` is the older name of `soft`. @default "outline" */
  variant?: "outline" | "soft" | "filled" | undefined;
  /** Colour of the mentions and the focus. @default "primary" */
  tone?: Tone | undefined;
  /** Size of the component. @default "md" */
  size?: Size | undefined;
  /** Fills the width there is. @default false */
  fullWidth?: boolean | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<MentionFieldPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<MentionFieldPart> | undefined;
  /** Forwarded to the `<textarea>`. */
  ref?: Ref<HTMLTextAreaElement> | undefined;
}

export type MentionFieldProps = MentionFieldOwnProps &
  Omit<
    TextareaHTMLAttributes<HTMLTextAreaElement>,
    keyof MentionFieldOwnProps | "rows" | "children"
  >;
