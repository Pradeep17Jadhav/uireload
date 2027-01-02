import type { CSSProperties, ElementType, HTMLAttributes, ReactNode, Ref } from "react";

/** The layout breakpoints: `sm` 600px, `md` 900px, `lg` 1200px, `xl` 1536px; `xs` is 0. */
export type GridBreakpoint = "xs" | "sm" | "md" | "lg" | "xl";

/** A column span: a number of columns, `auto` (content width) or `grow` (fill what is left). */
export type GridSpan = number | "auto" | "grow";

/** One span, or one per breakpoint. A breakpoint applies from its width upwards. */
export type GridSize = GridSpan | Partial<Record<GridBreakpoint, GridSpan>>;

/** Spacing in multiples of `--uir-space` (a number), or any CSS length (a string). */
export type GridSpacing = number | string;

/** One spacing, or one per breakpoint. A breakpoint applies from its width upwards. */
export type GridResponsiveSpacing = GridSpacing | Partial<Record<GridBreakpoint, GridSpacing>>;

export interface GridOwnProps {
  /** Lays its children out on the column grid. @default false */
  container?: boolean | undefined;
  /** Columns in this container. @default 12 */
  columns?: number | undefined;

  /** Lets a `container` decide how many columns fit: as many as can be this wide, all as wide as each other. The items need no `size`. A number is in pixels. */
  minItemWidth?: number | string | undefined;
  /** Gap between items, both axes. One value, or one per breakpoint: `{ xs: 1, md: 3 }`. */
  spacing?: GridResponsiveSpacing | undefined;
  /** Gap between rows. Overrides `spacing`. */
  rowSpacing?: GridResponsiveSpacing | undefined;
  /** Gap between columns. Overrides `spacing`. */
  columnSpacing?: GridResponsiveSpacing | undefined;
  /** Which way the children flow. @default "row" */
  direction?: "row" | "row-reverse" | "column" | "column-reverse" | undefined;
  /** Whether items continue on a new line. @default "wrap" */
  wrap?: "wrap" | "nowrap" | "wrap-reverse" | undefined;
  /** CSS `align-items` for the children. */
  alignItems?: CSSProperties["alignItems"] | undefined;
  /** CSS `justify-content` for the children. */
  justifyContent?: CSSProperties["justifyContent"] | undefined;
  /** This item's span. */
  size?: GridSize | undefined;
  /** Shorthand spans per breakpoint, for migrated code: `xs={12} sm={6}`. `true` means `grow`. */
  xs?: GridSpan | true | undefined;
  /** Span from 600px up. */
  sm?: GridSpan | true | undefined;
  /** Span from 900px up. */
  md?: GridSpan | true | undefined;
  /** Span from 1200px up. */
  lg?: GridSpan | true | undefined;
  /** Span from 1536px up. */
  xl?: GridSpan | true | undefined;
  /** Accepted and ignored, for migrated code: every child of a container is an item. */
  item?: boolean | undefined;
  /** Push the item along by this many columns. */
  offset?: number | Partial<Record<GridBreakpoint, number>> | undefined;
  /** The element to render. @default "div" */
  as?: ElementType | undefined;
  /** The content. */
  children?: ReactNode;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type GridProps = GridOwnProps & Omit<HTMLAttributes<HTMLElement>, keyof GridOwnProps>;
