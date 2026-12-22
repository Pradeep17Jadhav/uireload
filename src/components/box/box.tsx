/**
 * Box: a plain element with layout shorthands, written as logical inline styles.
 */

import { forwardRef, type CSSProperties } from "react";
import { cx, useDefaultProps } from "../../internal";
import type { BoxProps, BoxSpace } from "./box.types";

function space(value: BoxSpace | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === "number" ? `calc(var(--uir-space) * ${value})` : value;
}

/**
 * A plain element with short props for spacing, size and flexbox.
 *
 * **Use when** one element needs a little padding or margin and a class would be too much.
 *
 * **Use instead:** `Stack` for a row or column, `Tile` for a visible surface, `Container` for
 * page width.
 *
 * **Note:** Numbers are multiples of `--uir-space`. Anything else goes in `style` or a class.
 *
 * @example
 * ```tsx
 * import { Box } from "uireload/components/box";
 *
 * <Box as="section" p={4} mt={2}>
 *   Content
 * </Box>;
 * ```
 */
export const Box = forwardRef<HTMLElement, BoxProps>(function Box(inProps, ref) {
  const {
    as: Element = "div",
    display,
    flexDirection,
    flexWrap,
    alignItems,
    justifyContent,
    flex,
    gap,
    p,
    px,
    py,
    m,
    mx,
    my,
    mt,
    mb,
    width,
    height,
    textAlign,
    className,
    style,
    ...rest
  } = useDefaultProps("Box", inProps);

  const computed: CSSProperties = {
    display,
    flexDirection,
    flexWrap,
    alignItems,
    justifyContent,
    flex,
    gap: space(gap),
    padding: space(p),
    paddingInline: space(px),
    paddingBlock: space(py),
    margin: space(m),
    marginInline: space(mx),
    marginBlock: space(my),
    marginBlockStart: space(mt),
    marginBlockEnd: space(mb),
    inlineSize: width,
    blockSize: height,
    textAlign,
  };
  for (const key of Object.keys(computed) as (keyof CSSProperties)[]) {
    if (computed[key] === undefined) delete computed[key];
  }

  return (
    <Element
      {...rest}
      ref={ref}
      className={cx("uir-box", className)}
      style={{ ...computed, ...style }}
    />
  );
});
