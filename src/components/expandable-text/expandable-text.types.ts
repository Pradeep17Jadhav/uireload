import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** Inner parts of an expandable text, for `classNames`. */
export type ExpandableTextPart = "root" | "content" | "toggle";

export interface ExpandableTextOwnProps {
  /** The text. It may hold links and other inline content. */
  children: ReactNode;
  /** How many lines are shown before it is cut off. @default 3 */
  lines?: number | undefined;
  /** Whether all of it is shown, when you control it. */
  expanded?: boolean | undefined;
  /** Whether it starts with all of it shown. @default false */
  defaultExpanded?: boolean | undefined;
  /** Called when it opens or closes. */
  onExpandedChange?: ((expanded: boolean) => void) | undefined;
  /** Text of the button that shows the rest. @default "Show more" */
  moreLabel?: ReactNode | undefined;
  /** Text of the button that hides it again. @default "Show less" */
  lessLabel?: ReactNode | undefined;
  /** Leaves out the button once everything is shown. @default false */
  hideLess?: boolean | undefined;
  /** Fades the last line instead of ending it with dots. @default false */
  fade?: boolean | undefined;
  /** Element of the text. Use `"p"` for one paragraph. @default "div" */
  as?: ElementType | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<ExpandableTextPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type ExpandableTextProps = ExpandableTextOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof ExpandableTextOwnProps>;
