import type { ReactNode } from "react";
import type { IconProps as SetIconProps, IconSize } from "../../icons/_create-icon";

export type { IconSize };

/** How content is painted by default. Each element may still set its own `fill` and `stroke`. */
export type IconVariant = "filled" | "outlined";

export interface IconOwnProps {
  /** SVG content: paths, circles, groups. */
  children?: ReactNode;

  /**
   * The coordinate system of `children`.
   *
   * @default "0 0 24 24"
   */
  viewBox?: string | undefined;

  /**
   * `filled` paints with `fill: currentColor`; `outlined` uses the set's line tuning
   * (a 1.75 stroke in `currentColor`, round caps and joins, no fill).
   *
   * @default "filled"
   */
  variant?: IconVariant | undefined;
}

/** Props of the generic `Icon`. Every set icon's props, plus content and a viewBox. */
export type IconProps = IconOwnProps & SetIconProps;

/** Props every icon made by `createIcon` accepts: the set's own. */
export type CreatedIconProps = SetIconProps;

export interface CreateIconOptions {
  /** Whether the drawing is filled or outlined. @default "filled" */
  variant?: IconVariant | undefined;
  /** The drawing's coordinate system. @default "0 0 24 24" */
  viewBox?: string | undefined;
}
