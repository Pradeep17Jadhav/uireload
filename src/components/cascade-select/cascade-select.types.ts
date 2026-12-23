import type { ReactNode } from "react";
import type { Messages } from "../../i18n";
import type { PickFieldBase, PickFieldOwnProps, PickFieldPart } from "../../internal/pick-field";

/** Inner parts of a cascade select, for `classNames` and `slotProps`. */
export type CascadeSelectPart = Exclude<PickFieldPart, "chip" | "more"> | "column" | "option";

export interface CascadeSelectOption {
  /** Different from those beside it. */
  value: string;
  /** What people read, and what the search looks at. */
  label: string;
  /** The options of the next step. */
  options?: readonly CascadeSelectOption[] | undefined;
  /** There are more, which `loadOptions` brings when this one is opened. */
  hasOptions?: boolean | undefined;
  /** Cannot be used, and is not sent with a form. */
  disabled?: boolean | undefined;
  /** Shown in front of the label. */
  icon?: ReactNode | undefined;
}

export interface CascadeSelectOwnProps extends PickFieldOwnProps<CascadeSelectPart> {
  /** The options of the first step, each with those of the next one inside. */
  options: readonly CascadeSelectOption[];
  /** The value of each step, from the first on, controlled. Empty when nothing is chosen. */
  value?: readonly string[] | undefined;
  /** The value at first, when it is not controlled. @default [] */
  defaultValue?: readonly string[] | undefined;
  /** Called with the values, and with the options they belong to. */
  onValueChange?: ((value: string[], path: CascadeSelectOption[]) => void) | undefined;
  /** Brings the options of one that has `hasOptions`. Gets the options that lead to it. */
  loadOptions?:
    ((path: readonly CascadeSelectOption[]) => Promise<readonly CascadeSelectOption[]>) | undefined;
  /** Lets people stop at any step, and not only at the last one. @default false */
  parentsSelectable?: boolean | undefined;
  /** What opens the next step. Touch and keyboard always press. @default "click" */
  expandOn?: "click" | "hover" | undefined;
  /** What the field shows: every step, or the last one. @default "path" */
  display?: "path" | "last" | undefined;
  /** What stands between the steps. @default " / " */
  separator?: string | undefined;
  /** Draws what the field shows. */
  renderValue?: ((path: readonly CascadeSelectOption[]) => ReactNode) | undefined;
  /** Shows a search over all steps that are loaded. @default false */
  searchable?: boolean | undefined;
  /** Names of the steps: `["Country", "State", "City"]`. For screen readers, and shown with `showLevels`. */
  levels?: readonly string[] | undefined;
  /** Shows the names of the steps above the columns. @default false */
  showLevels?: boolean | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
}

export type CascadeSelectProps = CascadeSelectOwnProps &
  Omit<PickFieldBase, keyof CascadeSelectOwnProps>;
