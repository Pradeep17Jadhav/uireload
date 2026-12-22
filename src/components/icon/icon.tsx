/**
 * Icon and createIcon.
 *
 * The generic SVG wrapper: any content, with the icon set's accessibility contract
 * (decorative unless given a `title`), its sizing contract (`1em`, a size token or any CSS
 * length) and its class name. `createIcon` turns content into a reusable component, which
 * is how an app adds glyphs of its own without a second icon system.
 */

import { forwardRef } from "react";
import type { ForwardRefExoticComponent, ReactNode, RefAttributes } from "react";
import { LINE_TUNING, SvgBase, svgIcon } from "../../icons/_create-icon";
import type { IconTuning } from "../../icons/_create-icon";
import { useDefaultProps } from "../../internal/defaults";
import type { CreateIconOptions, CreatedIconProps, IconProps, IconVariant } from "./icon.types";

const FILLED: IconTuning = { fill: "currentColor" };

function tuningFor(variant: IconVariant | undefined): IconTuning {
  return variant === "outlined" ? LINE_TUNING : FILLED;
}

/**
 * Wraps your own SVG content so it sizes and colors like the built-in icons.
 *
 * **Use when** one custom drawing is needed in one place.
 *
 * **Use instead:** a ready-made icon from `uireload/icons/<Name>`, or `createIcon` for one you
 * reuse.
 *
 * **Note:** It is hidden from screen readers unless it has a `title`.
 *
 * @example
 * ```tsx
 * import { Icon } from "uireload/components/icon";
 *
 * <Icon viewBox="0 0 24 24" size="lg" title="Trend">
 *   <path d="M4 17l5-5 4 4 7-7" fill="none" stroke="currentColor" strokeWidth={2} />
 * </Icon>;
 * ```
 */
export const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon(inProps, ref) {
  const { children, viewBox, variant = "filled", ...rest } = useDefaultProps("Icon", inProps);

  return (
    <SvgBase
      {...rest}
      ref={ref}
      viewBox={viewBox}
      tuning={tuningFor(variant)}
      content={children}
      data-variant={variant}
    />
  );
});

Icon.displayName = "Icon";

/**
 * Make an icon component from SVG content.
 *
 * ```tsx
 * const Candle = createIcon("Candle", <path d="M11 4h2v16h-2z" />);
 * <Candle size="sm" title="Candles" />
 * ```
 */
export function createIcon(
  displayName: string,
  content: ReactNode,
  options: CreateIconOptions = {}
): ForwardRefExoticComponent<CreatedIconProps & RefAttributes<SVGSVGElement>> {
  const component = svgIcon(displayName, content, tuningFor(options.variant), options.viewBox);
  component.displayName = displayName;
  return component;
}
