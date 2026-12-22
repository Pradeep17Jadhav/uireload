import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { PartClassNames } from "../../types";

/** One line of a key and value list. */
export interface KeyValueItem {
  /** Only needed to keep the line's identity in a list that changes. */
  id?: string | undefined;
  /** What the value is: "Shipping". */
  label: ReactNode;
  /** The value. A dash is shown when it is empty. */
  value?: ReactNode | undefined;
  /** A smaller line under the label. */
  description?: ReactNode | undefined;
  /** An icon before the label. Decorative. */
  icon?: ReactNode | undefined;
  /** Colour of the value, such as `success` for a discount. */
  tone?: Tone | undefined;
  /** A small control after the value, such as a copy button or "Edit". */
  action?: ReactNode | undefined;
}

/** Inner parts of a key and value list, for `classNames`. */
export type KeyValueListPart =
  "root" | "item" | "label" | "icon" | "description" | "value" | "action" | "total";

export interface KeyValueListOwnProps {
  /** The lines, in order. */
  items: readonly KeyValueItem[];
  /** A last line that stands out, such as the amount to pay. */
  total?: KeyValueItem | undefined;
  /**
   * `between` puts the values at the far end, for amounts. `columns` starts them all at the same place, for
   * details. `stacked` puts each value under its label.
   *
   * @default "between"
   */
  layout?: "between" | "columns" | "stacked" | undefined;
  /** How many lines share a row when there is room. Suits `stacked`. @default 1 */
  columns?: 1 | 2 | 3 | undefined;
  /** Draws a line between the items. @default false */
  dividers?: boolean | undefined;
  /** Text size and space. @default "md" */
  size?: Size | undefined;
  /** Shown for a value that is empty. @default "–" */
  emptyValue?: ReactNode | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<KeyValueListPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDListElement> | undefined;
}

export type KeyValueListProps = KeyValueListOwnProps &
  Omit<HTMLAttributes<HTMLDListElement>, keyof KeyValueListOwnProps | "children">;
