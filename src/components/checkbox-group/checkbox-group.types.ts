import type { FieldsetHTMLAttributes, ReactNode, Ref } from "react";
import type { FieldStatus, Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames, PartSlotProps } from "../../types";

/** One choice of a checkbox group. */
export interface CheckboxGroupOption {
  /** What is reported when it is checked. Different for each option. */
  value: string;
  /** The text beside the box. */
  label: ReactNode;
  /** A second line under the label. */
  description?: ReactNode | undefined;
  /** An icon before the label, for the `card` and `chip` looks. */
  icon?: ReactNode | undefined;
  /** Shows the option but does not let it be changed. @default false */
  disabled?: boolean | undefined;
}

/**
 * - `plain`: boxes with text.
 * - `card`: each option in a frame that can be pressed anywhere, for a few choices with descriptions.
 * - `chip`: small pills with a tick, for filters and tags.
 */
export type CheckboxGroupVariant = "plain" | "card" | "chip";

/** Inner parts of a checkbox group, for `classNames` and `slotProps`. */
export type CheckboxGroupPart =
  "root" | "label" | "select-all" | "options" | "option" | "icon" | "helper";

export interface CheckboxGroupOwnProps {
  /** Everything that can be checked. */
  options: readonly CheckboxGroupOption[];
  /** The values that are checked, when controlled. */
  value?: readonly string[] | undefined;
  /** The values that start checked, when uncontrolled. */
  defaultValue?: readonly string[] | undefined;
  /** Called with every checked value, in the order of `options`. */
  onValueChange?: ((value: string[]) => void) | undefined;
  /** The question above the boxes. */
  label?: ReactNode | undefined;
  /** Text under the boxes: a hint, or what is wrong. */
  helperText?: ReactNode | undefined;
  /** The choice is not accepted. Say why in `helperText`. @default false */
  invalid?: boolean | undefined;
  /** Something to say about the choice that is not an error. `invalid` goes before it. */
  status?: FieldStatus | undefined;
  /** At least one has to be checked before the form can be sent. @default false */
  required?: boolean | undefined;
  /** Turns off every option. @default false */
  disabled?: boolean | undefined;
  /** The most that can be checked. The rest turn off when it is reached. */
  maxSelected?: number | undefined;
  /** Puts a box above the others that checks and clears them all. Give text to name it. @default false */
  selectAll?: boolean | string | undefined;
  /** What each option looks like. @default "plain" */
  variant?: CheckboxGroupVariant | undefined;
  /** Which way the options run. Chips always run along the line. @default "vertical" */
  orientation?: "vertical" | "horizontal" | undefined;
  /** Puts the options in this many columns, or fewer where there is no room. */
  columns?: number | undefined;
  /** Colour, by meaning. @default "primary" */
  tone?: Tone | undefined;
  /** Size of the component. @default "md" */
  size?: Size | undefined;
  /** Name of each value in the form. */
  name?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<CheckboxGroupPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<CheckboxGroupPart> | undefined;
  /** Forwarded to the `<fieldset>`. */
  ref?: Ref<HTMLFieldSetElement> | undefined;
}

export type CheckboxGroupProps = CheckboxGroupOwnProps &
  Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, keyof CheckboxGroupOwnProps | "children">;
