import type { CSSProperties, ElementType, HTMLAttributes, ReactNode, Ref } from "react";

export interface StackOwnProps {
  /** Which way the children flow. @default "column" */
  direction?: "row" | "row-reverse" | "column" | "column-reverse" | undefined;
  /** Gap in multiples of `--uir-space` (a number) or a CSS length. @default 0 */
  spacing?: number | string | undefined;
  /** CSS `align-items` for the children. */
  alignItems?: CSSProperties["alignItems"] | undefined;
  /** CSS `justify-content` for the children. */
  justifyContent?: CSSProperties["justifyContent"] | undefined;
  /** Let items wrap onto new lines. @default false */
  wrap?: boolean | undefined;
  /** Rendered between every pair of children, e.g. a `Divider`. */
  divider?: ReactNode | undefined;
  /** Switch to a column below the `sm` breakpoint (600px), for row stacks on phones. @default false */
  stackBelowSm?: boolean | undefined;
  /** The element to render. @default "div" */
  as?: ElementType | undefined;
  /** The content. */
  children?: ReactNode;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type StackProps = StackOwnProps & Omit<HTMLAttributes<HTMLElement>, keyof StackOwnProps>;
