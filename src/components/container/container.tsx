/**
 * Container: centres page content and caps its width.
 */

import { forwardRef } from "react";
import { cx, useDefaultProps } from "../../internal";
import type { ContainerProps } from "./container.types";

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
