import type { PartClassNames } from "../../types";
import type { HTMLAttributes, ReactNode, Ref } from "react";

/** Inner parts of a collapse, for `classNames`: each takes a class next to the stable `uir-collapse__<part>` one. */
export type CollapsePart = "root" | "inner";

export interface CollapseOwnProps {
  /** Shown (`true`) or collapsed (`false`). */
  in: boolean;
  /** Which axis collapses. @default "vertical" */
  orientation?: "vertical" | "horizontal" | undefined;
  /** How much stays visible when collapsed, as a CSS length. @default "0px" */
  collapsedSize?: string | number | undefined;
  /** Remove the content from the DOM once collapsed, instead of keeping it hidden. A search engine does not find it then. @default false */
  unmountOnExit?: boolean | undefined;
  /** Called when the expand or collapse transition has finished. */
  onTransitionDone?: ((open: boolean) => void) | undefined;
  /** The content. */
  children?: ReactNode;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;

  /** Extra class names per inner part, next to the stable `uir-collapse__<part>` classes. */
  classNames?: PartClassNames<CollapsePart> | undefined;
}

export type CollapseProps = CollapseOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof CollapseOwnProps>;
