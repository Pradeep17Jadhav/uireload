/**
 * Grid: a responsive column grid on flexbox.
 *
 * Spans are written into custom properties (`--uir-grid-xs` …) and the stylesheet picks the
 * one for the current breakpoint, so the layout is pure CSS and renders the same on the
 * server. A container tells its items its column count and gap through context, so each
 * item's width accounts for the gaps exactly, even in nested grids with different spacing.
 */

import { createContext, forwardRef, useContext, type CSSProperties } from "react";
import { cx, useDefaultProps } from "../../internal";
import type {
  GridBreakpoint,
  GridProps,
  GridResponsiveSpacing,
  GridSpacing,
  GridSpan,
} from "./grid.types";

const BREAKPOINTS: readonly GridBreakpoint[] = ["xs", "sm", "md", "lg", "xl"];

/** A gap as CSS: one for every width, or one from each breakpoint up. */
type Gap = string | Record<GridBreakpoint, string>;

interface Parent {
  columns: number;
  columnGap: Gap;
}

const GridContext = createContext<Parent | null>(null);

function space(value: GridSpacing): string {
  return typeof value === "number" ? `calc(var(--uir-space) * ${value})` : value;
}

function gapOf(value: GridResponsiveSpacing | undefined): Gap {
  if (value === undefined) return "0px";
  if (typeof value !== "object") return space(value);
  let last = "0px";
  return Object.fromEntries(
    BREAKPOINTS.map((breakpoint) => {
      const given = value[breakpoint];
      if (given !== undefined) last = space(given);
      return [breakpoint, last];
    })
  ) as Record<GridBreakpoint, string>;
}

/**
 * A responsive grid of 12 columns.
 *
 * **Use when** a page or form lays out differently on phones and desktops.
 *
 * **Use instead:** `Stack` for one row or column, `Table` for data.
 *
 * **Note:** The parent needs `container`. Each child is a `Grid` whose `size` is a number of
 * columns, or one per breakpoint.
 *
 * @example
 * ```tsx
 * import { Grid } from "uireload/components/grid";
 *
 * <Grid container spacing={2}>
 *   <Grid size={{ xs: 12, md: 8 }}>Main</Grid>
 *   <Grid size={{ xs: 12, md: 4 }}>Sidebar</Grid>
 * </Grid>;
 * ```
 */
export const Grid = forwardRef<HTMLElement, GridProps>(function Grid(inProps, ref) {
  const {
    container = false,
    columns = 12,
    minItemWidth,
    spacing,
    rowSpacing,
    columnSpacing,
    direction,
    wrap,
    alignItems,
    justifyContent,
    size,
    xs,
    sm,
    md,
    lg,
    xl,
    item: _item,
    offset,
    as: Element = "div",
    className,
    style,
    children,
    ...rest
  } = useDefaultProps("Grid", inProps);

  const parent = useContext(GridContext);

  /* Spans per breakpoint, from `size` and the shorthands (shorthands win). */
  const spans: Partial<Record<GridBreakpoint, GridSpan>> =
    size === undefined ? {} : typeof size === "object" ? { ...size } : { xs: size };
  const shorthand = { xs, sm, md, lg, xl };
  for (const breakpoint of BREAKPOINTS) {
    const value = shorthand[breakpoint];
    if (value !== undefined) spans[breakpoint] = value === true ? "grow" : value;
  }

  const offsets: Partial<Record<GridBreakpoint, number>> =
    offset === undefined ? {} : typeof offset === "number" ? { xs: offset } : offset;

  const vars: Record<string, string | number> = {};
  for (const breakpoint of BREAKPOINTS) {
    const span = spans[breakpoint];
    if (typeof span === "number") vars[`--uir-grid-${breakpoint}`] = span;
    const shift = offsets[breakpoint];
    if (shift !== undefined) vars[`--uir-grid-offset-${breakpoint}`] = shift;
  }
  const kind = (breakpoint: GridBreakpoint): string | undefined => {
    const span = spans[breakpoint];
    return span === undefined ? undefined : typeof span === "number" ? "span" : span;
  };
  const shifted = (breakpoint: GridBreakpoint): "" | undefined =>
    offsets[breakpoint] === undefined ? undefined : "";
  /* Written out, not built from the breakpoint name, so every emitted attribute is greppable. */
  const data = {
    "data-xs": kind("xs"),
    "data-sm": kind("sm"),
    "data-md": kind("md"),
    "data-lg": kind("lg"),
    "data-xl": kind("xl"),
    "data-offset-xs": shifted("xs"),
    "data-offset-sm": shifted("sm"),
    "data-offset-md": shifted("md"),
    "data-offset-lg": shifted("lg"),
    "data-offset-xl": shifted("xl"),
  };

  if (parent !== null) {
    vars["--uir-grid-parent-columns"] = parent.columns;
    /* Each item is told for itself: an item that is a container too has a gap of its own. */
    if (typeof parent.columnGap === "string") vars["--uir-grid-parent-gap"] = parent.columnGap;
    else {
      for (const breakpoint of BREAKPOINTS) {
        vars[`--uir-grid-parent-gap-${breakpoint}`] = parent.columnGap[breakpoint];
      }
    }
  }

  const rowGap = gapOf(rowSpacing ?? spacing);
  const columnGap = gapOf(columnSpacing ?? spacing);
  const perWidth = typeof rowGap === "object" || typeof columnGap === "object";
  if (container && perWidth) {
    for (const breakpoint of BREAKPOINTS) {
      vars[`--uir-grid-row-gap-${breakpoint}`] =
        typeof rowGap === "string" ? rowGap : rowGap[breakpoint];
      vars[`--uir-grid-column-gap-${breakpoint}`] =
        typeof columnGap === "string" ? columnGap : columnGap[breakpoint];
    }
  }

  const containerStyle: CSSProperties = container
    ? {
        ...(typeof rowGap === "string" && typeof columnGap === "string"
          ? { rowGap, columnGap }
          : {}),
        flexDirection: direction,
        flexWrap: wrap,
        alignItems,
        justifyContent,
        ...(minItemWidth === undefined
          ? {}
          : {
              "--uir-grid-min":
                typeof minItemWidth === "number" ? `${minItemWidth}px` : minItemWidth,
            }),
      }
    : {};

  const node = (
    <Element
      {...rest}
      {...data}
      ref={ref}
      className={cx("uir-grid", className)}
      style={{ ...containerStyle, ...vars, ...style }}
      data-container={container ? "" : undefined}
      data-auto={container && minItemWidth !== undefined ? "" : undefined}
      data-item={parent !== null ? "" : undefined}
      data-spacing={container && perWidth ? "responsive" : undefined}
      data-parent-spacing={
        parent !== null && typeof parent.columnGap === "object" ? "responsive" : undefined
      }
    >
      {children}
    </Element>
  );

  return container ? (
    <GridContext.Provider value={{ columns, columnGap }}>{node}</GridContext.Provider>
  ) : (
    node
  );
});
