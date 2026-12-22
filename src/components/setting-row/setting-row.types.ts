import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size } from "../../foundations";
import type { PartClassNames } from "../../types";

/** Inner parts of a setting row, for `classNames`. */
export type SettingRowPart =
  "root" | "icon" | "copy" | "label" | "description" | "error" | "control";

export interface SettingRowOwnProps {
  /** The setting's name. It labels the control. */
  label: ReactNode;
  /** What the setting does. Read out with the control. */
  description?: ReactNode | undefined;
  /** The control: a `Switch`, `Select`, `Button` or anything else. */
  children?: ReactNode | undefined;
  /** An icon before the text. Decorative. */
  icon?: ReactNode | undefined;
  /** Beside the label, such as a `Chip` with "New". */
  badge?: ReactNode | undefined;
  /** What is wrong with the setting. Marks the control as invalid. */
  error?: ReactNode | undefined;
  /** Marks the control as required. @default false */
  required?: boolean | undefined;
  /** Disables the control and greys out the text. @default false */
  disabled?: boolean | undefined;
  /**
   * `inline` keeps the control at the end of the line. `stacked` puts it under the text, for a wide control.
   * An inline row stacks by itself when there is no room.
   *
   * @default "inline"
   */
  layout?: "inline" | "stacked" | undefined;
  /** Draws a line under the row. @default true */
  divider?: boolean | undefined;
  /** Space around the row. @default "md" */
  size?: Size | undefined;
  /** `id` for the control. One is made when left out. */
  controlId?: string | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<SettingRowPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type SettingRowProps = SettingRowOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof SettingRowOwnProps>;
