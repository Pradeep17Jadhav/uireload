import type { HTMLAttributes, ReactNode, Ref } from "react";

export interface CollapseOwnProps {
  /** Shown (`true`) or collapsed (`false`). */
  in: boolean;
  /** Which axis collapses. @default "vertical" */
  orientation?: "vertical" | "horizontal" | undefined;
  /** How much stays visible when collapsed, as a CSS length. @default "0px" */
  collapsedSize?: string | number | undefined;
  /** Remove the content from the DOM once collapsed, instead of keeping it hidden. */
  unmountOnExit?: boolean | undefined;
  /** Called when the expand or collapse transition has finished. */
  onTransitionDone?: ((open: boolean) => void) | undefined;
  children?: ReactNode;
  ref?: Ref<HTMLDivElement> | undefined;
}

export type CollapseProps = CollapseOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof CollapseOwnProps>;
