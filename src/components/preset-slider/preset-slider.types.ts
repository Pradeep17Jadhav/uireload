import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** A value to jump to. */
export interface SliderPreset {
  /** The value. */
  value: number;
  /** Text of its button. The formatted value when left out. */
  label?: ReactNode | undefined;
}

/** Inner parts of a preset slider, for `classNames`. */
export type PresetSliderPart = "root" | "main" | "slider" | "input" | "presets" | "preset";

export interface PresetSliderOwnProps {
  /** What is chosen: "Loan amount". Shown above the slider. */
  label: string;
  /** The value, when you control it. */
  value?: number | undefined;
  /** The value it starts with. @default min */
  defaultValue?: number | undefined;
  /** Called with the new value, also while the thumb is dragged. */
  onValueChange?: ((value: number) => void) | undefined;
  /** Called once the thumb is let go, a preset is pressed or a number is typed. */
  onValueCommit?: ((value: number) => void) | undefined;
  /** The lowest value. @default 0 */
  min?: number | undefined;
  /** The highest value. @default 100 */
  max?: number | undefined;
  /** The distance between two values. @default 1 */
  step?: number | undefined;
  /** Values with a button under the slider. */
  presets?: readonly (number | SliderPreset)[] | undefined;
  /** Shows a field to type the number in. @default true */
  showInput?: boolean | undefined;
  /** How the number is written, in the options of `Intl.NumberFormat`. */
  format?: Intl.NumberFormatOptions | undefined;
  /** Language of the number, such as `"en-IN"`. @default "en-US" */
  locale?: string | undefined;
  /** Before the number in the field. */
  startAdornment?: ReactNode | undefined;
  /** After the number in the field, such as "months". */
  endAdornment?: ReactNode | undefined;
  /** Help under the slider. */
  helperText?: ReactNode | undefined;
  /** Stops changes. @default false */
  disabled?: boolean | undefined;
  /** Size of all three. @default "md" */
  size?: Size | undefined;
  /** Colour of the slider and the chosen preset. @default "primary" */
  tone?: Tone | undefined;
  /** Name of the value in a form. */
  name?: string | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<PresetSliderPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type PresetSliderProps = PresetSliderOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof PresetSliderOwnProps | "children">;
