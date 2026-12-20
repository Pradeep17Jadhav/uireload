import type { CSSProperties, ElementType, HTMLAttributes, ReactNode, Ref } from "react";

/** The layout breakpoints: `sm` 600px, `md` 900px, `lg` 1200px, `xl` 1536px; `xs` is 0. */
export type GridBreakpoint = "xs" | "sm" | "md" | "lg" | "xl";

/** A column span: a number of columns, `auto` (content width) or `grow` (fill what is left). */
export type GridSpan = number | "auto" | "grow";

/** One span, or one per breakpoint. A breakpoint applies from its width upwards. */
export type GridSize = GridSpan | Partial<Record<GridBreakpoint, GridSpan>>;

/** Spacing in multiples of `--uir-space` (a number), or any CSS length (a string). */
export type GridSpacing = number | string;

export interface GridOwnProps {
  /** Lays its children out on the column grid. */
  container?: boolean | undefined;
  /** Columns in this container. @default 12 */
  columns?: number | undefined;
  /** Gap between items, both axes. */
  spacing?: GridSpacing | undefined;
  rowSpacing?: GridSpacing | undefined;
  columnSpacing?: GridSpacing | undefined;
  /** @default "row" */
  direction?: "row" | "row-reverse" | "column" | "column-reverse" | undefined;
  /** @default "wrap" */
  wrap?: "wrap" | "nowrap" | "wrap-reverse" | undefined;
  alignItems?: CSSProperties["alignItems"] | undefined;
  justifyContent?: CSSProperties["justifyContent"] | undefined;
  /** This item's span. */
  size?: GridSize | undefined;
  /** Shorthand spans per breakpoint, for migrated code: `xs={12} sm={6}`. `true` means `grow`. */
  xs?: GridSpan | true | undefined;
  sm?: GridSpan | true | undefined;
  md?: GridSpan | true | undefined;
  lg?: GridSpan | true | undefined;
  xl?: GridSpan | true | undefined;
  /** Accepted and ignored, for migrated code: every child of a container is an item. */
  item?: boolean | undefined;
  /** Push the item along by this many columns. */
  offset?: number | Partial<Record<GridBreakpoint, number>> | undefined;
  /** The element to render. @default "div" */
  as?: ElementType | undefined;
  children?: ReactNode;
  ref?: Ref<HTMLElement> | undefined;
}

export type GridProps = GridOwnProps & Omit<HTMLAttributes<HTMLElement>, keyof GridOwnProps>;
