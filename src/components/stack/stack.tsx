/**
 * Stack: a one-dimensional flex layout with a gap.
 */

import { Children, Fragment, forwardRef, isValidElement } from "react";
import { cx, useDefaultProps } from "../../internal";
import type { StackDirection, StackProps } from "./stack.types";

const WIDTHS = ["xs", "sm", "md", "lg", "xl"] as const;

const space = (value: number | string): string =>
  typeof value === "number" ? `calc(var(--uir-space) * ${value})` : value;

/**
 * Places children in one row or column with an even gap.
 *
 * **Use when** spacing buttons, fields or cards. This is the default choice for simple layout.
 *
 * **Use instead:** `Grid` for columns that change with the screen, `Box` for one element.
 *
 * **Note:** `spacing` defaults to `0`. A number is a multiple of `--uir-space`.
 *
 * @example
 * ```tsx
 * import { Button } from "uireload/components/button";
 * import { Stack } from "uireload/components/stack";
 *
 * <Stack direction="row" spacing={2} alignItems="center">
 *   <Button>Cancel</Button>
 *   <Button variant="solid">Save</Button>
 * </Stack>;
 * ```
 */
export const Stack = forwardRef<HTMLElement, StackProps>(function Stack(inProps, ref) {
  const {
    direction = "column",
    spacing = 0,
    alignItems,
    justifyContent,
    wrap = false,
    divider,
    stackBelowSm = false,
    as: Element = "div",
    className,
    style,
    children,
    ...rest
  } = useDefaultProps("Stack", inProps);

  const items = Children.toArray(children).filter((child) => child !== null);
  const content =
    divider === undefined
      ? children
      : items.map((child, index) => (
          <Fragment key={isValidElement(child) && child.key !== null ? child.key : index}>
            {index > 0 ? divider : null}
            {child}
          </Fragment>
        ));

  /* A value for each width goes into variables, which the stylesheet reads in its media queries. */
  const perWidth: Record<string, string> = {};
  const directions = typeof direction === "object" ? direction : undefined;
  const spacings = typeof spacing === "object" ? spacing : undefined;
  let lastDirection: StackDirection = "column";
  let lastSpace = "0px";
  for (const width of WIDTHS) {
    if (directions !== undefined) {
      lastDirection = directions[width] ?? lastDirection;
      perWidth[`--uir-stack-direction-${width}`] = lastDirection;
    }
    if (spacings !== undefined) {
      const given = spacings[width];
      if (given !== undefined) lastSpace = space(given);
      perWidth[`--uir-stack-gap-${width}`] = lastSpace;
    }
  }

  return (
    <Element
      {...rest}
      ref={ref}
      className={cx("uir-stack", className)}
      style={{
        gap: typeof spacing === "object" ? undefined : space(spacing),
        alignItems,
        justifyContent,
        ...perWidth,
        ...style,
      }}
      data-direction={typeof direction === "object" ? "responsive" : direction}
      data-spacing={spacings === undefined ? undefined : "responsive"}
      data-wrap={wrap ? "" : undefined}
      data-stack-below-sm={stackBelowSm ? "" : undefined}
    >
      {content}
    </Element>
  );
});
