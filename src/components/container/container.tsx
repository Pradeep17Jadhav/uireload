/**
 * Container: centres page content and caps its width.
 */

import { forwardRef } from "react";
import { cx, useDefaultProps } from "../../internal";
import type { ContainerProps } from "./container.types";

/**
 * Centers page content, limits its width and keeps it off the screen edges.
 *
 * **Use when** wrapping the content of a page or a full-width section.
 *
 * **Use instead:** `Box` or `Stack` for layout inside the page.
 *
 * @example
 * ```tsx
 * import { Container } from "uireload/components/container";
 *
 * <Container as="main" maxWidth="md">
 *   Page content
 * </Container>;
 * ```
 */
export const Container = forwardRef<HTMLElement, ContainerProps>(function Container(inProps, ref) {
  const {
    maxWidth = "lg",
    disableGutters = false,
    as: Element = "div",
    className,
    ...rest
  } = useDefaultProps("Container", inProps);

  return (
    <Element
      {...rest}
      ref={ref}
      className={cx("uir-container", className)}
      data-max-width={maxWidth}
      data-disable-gutters={disableGutters ? "" : undefined}
    />
  );
});
