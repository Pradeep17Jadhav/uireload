import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { PartClassNames } from "../../types";

/** One line of a check list. */
export interface CheckListItem {
  /** Stable identity, for a list that changes. The position is used without it. */
  id?: string | undefined;
  /** The line's text. */
  content: ReactNode;
  /** A second, quieter line. */
  description?: ReactNode | undefined;
  /** An icon for this line only, in place of the list's. Hidden from assistive technology. */
  icon?: ReactNode | undefined;
}

/** Inner parts of a check list, for `classNames`. */
export type CheckListPart = "root" | "item" | "icon" | "copy" | "content" | "description";

export interface CheckListOwnProps {
  /** The lines, in reading order. Plain text is enough for a line with no description. */
  items: readonly (string | CheckListItem)[];
  /**
   * `vertical` is one line each, in `columns`. `horizontal` runs the items along one line that wraps,
   * for the small print under a button.
   *
   * @default "vertical"
   */
  orientation?: "vertical" | "horizontal" | undefined;
  /**
   * The most columns to show when vertical. Fewer are used when a line would get too narrow.
   *
   * @default 1
   */
  columns?: 1 | 2 | 3 | undefined;
  /** The icon for every line. Hidden from assistive technology. @default a tick */
  icon?: ReactNode | undefined;
  /** Text size. @default "md" */
  size?: Size | undefined;
  /** Colour of the icons. @default "success" */
  tone?: Tone | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<CheckListPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLUListElement> | undefined;
}

export type CheckListProps = CheckListOwnProps &
  Omit<HTMLAttributes<HTMLUListElement>, keyof CheckListOwnProps | "children">;
