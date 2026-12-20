import type { CSSProperties, ElementType, HTMLAttributes, ReactNode, Ref } from "react";

export interface StackOwnProps {
  /** @default "column" */
  direction?: "row" | "row-reverse" | "column" | "column-reverse" | undefined;
  /** Gap in multiples of `--uir-space` (a number) or a CSS length. @default 0 */
  spacing?: number | string | undefined;
  alignItems?: CSSProperties["alignItems"] | undefined;
  justifyContent?: CSSProperties["justifyContent"] | undefined;
  /** Let items wrap onto new lines. */
  wrap?: boolean | undefined;
  /** Rendered between every pair of children, e.g. a `Divider`. */
  divider?: ReactNode | undefined;
  /** Switch to a column below the `sm` breakpoint (600px), for row stacks on phones. */
  stackBelowSm?: boolean | undefined;
  /** The element to render. @default "div" */
  as?: ElementType | undefined;
  children?: ReactNode;
  ref?: Ref<HTMLElement> | undefined;
}

export type StackProps = StackOwnProps & Omit<HTMLAttributes<HTMLElement>, keyof StackOwnProps>;
