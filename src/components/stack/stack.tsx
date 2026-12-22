/**
 * Stack: a one-dimensional flex layout with a gap.
 */

import { Children, Fragment, forwardRef, isValidElement } from "react";
import { cx, useDefaultProps } from "../../internal";
import type { StackProps } from "./stack.types";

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

  return (
    <Element
      {...rest}
      ref={ref}
      className={cx("uir-stack", className)}
      style={{
        gap: typeof spacing === "number" ? `calc(var(--uir-space) * ${spacing})` : spacing,
        alignItems,
        justifyContent,
        ...style,
      }}
      data-direction={direction}
      data-wrap={wrap ? "" : undefined}
      data-stack-below-sm={stackBelowSm ? "" : undefined}
    >
      {content}
    </Element>
  );
});
