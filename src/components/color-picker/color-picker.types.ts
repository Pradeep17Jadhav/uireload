import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { FieldStatus, Size } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames, PartSlotProps } from "../../types";

/** A ready-made colour. */
export interface ColorSwatch {
  /** The colour in hex. */
  value: string;
  /** Its name, for a screen reader and as a hint: "Brand blue". */
  label?: string | undefined;
}

/** Inner parts of a color picker, for `classNames` and `slotProps`. */
export type ColorPickerPart =
  | "root"
  | "label"
  | "trigger"
  | "preview"
  | "value"
  | "helper"
  | "popup"
  | "panel"
  | "area"
  | "thumb"
  | "hue"
  | "alpha"
  | "input"
  | "eyedropper"
  | "swatches"
  | "swatch";

export interface ColorPickerOwnProps {
  /** The colour as `#rrggbb`, or `#rrggbbaa` with `alpha`, when you control it. `null` is none. */
  value?: string | null | undefined;
  /** The colour it starts with. @default null */
  defaultValue?: string | null | undefined;
  /** Called with the new colour, also while a thumb is dragged: once in every `changeDelay`. */
  onValueChange?: ((value: string | null) => void) | undefined;
  /** Called once a drag, a key press or typing has settled on a colour. The place to save it. */
  onValueCommit?: ((value: string | null) => void) | undefined;
  /**
   * The least time between two calls of `onValueChange` during a drag, in milliseconds. The picker itself
   * follows the pointer at once. Raise it when the page is slow to take a new colour. `0` reports every
   * step. The colour a drag ends on is always reported, at once.
   *
   * @default 100
   */
  changeDelay?: number | undefined;
  /** Lets people choose how see-through the colour is. @default false */
  alpha?: boolean | undefined;
  /** Colours to choose from with one press. */
  swatches?: readonly (string | ColorSwatch)[] | undefined;
  /** Shows only the swatches, for a fixed set of colours. @default false */
  swatchesOnly?: boolean | undefined;
  /** Shows the panel in the page, without a field to open it. @default false */
  inline?: boolean | undefined;
  /** Adds a button that empties the field. @default false */
  clearable?: boolean | undefined;
  /** The label above the field. */
  label?: ReactNode | undefined;
  /** Help or an error under the field. */
  helperText?: ReactNode | undefined;
  /** Text of the field when there is no colour. @default "Choose a color" */
  placeholder?: string | undefined;
  /** Marks the field as wrong. @default false */
  invalid?: boolean | undefined;
  /** Something to say about the colour that is not an error. `invalid` goes before it. */
  status?: FieldStatus | undefined;
  /** Marks the field as required. @default false */
  required?: boolean | undefined;
  /** Stops changes. @default false */
  disabled?: boolean | undefined;
  /** Shows the colour, and does not let it be changed. It is still sent with a form. @default false */
  readOnly?: boolean | undefined;
  /** Takes the width of what it is in. @default false */
  fullWidth?: boolean | undefined;
  /** Size of the field. @default "md" */
  size?: Size | undefined;
  /** Name of the value in a form. */
  name?: string | undefined;
  /** Id of the form to send the value with, when the field is not inside it. */
  form?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<ColorPickerPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<ColorPickerPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type ColorPickerProps = ColorPickerOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof ColorPickerOwnProps | "children">;
