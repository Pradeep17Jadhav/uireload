import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { Shape, Size, Tone } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";

/** The corner of the content that the badge sits on. */
export type BadgePlacement = "top-start" | "top-end" | "bottom-start" | "bottom-end";

/** Inner parts of a badge, for `classNames` and `slotProps`. */
export type BadgePart = "root" | "mark";

export interface BadgeOwnProps {
  /** What the badge sits on, such as an `IconButton` or `Avatar`. Leave it out for a badge on its own. */
  children?: ReactNode | undefined;
  /** The count or short text. A number above `max` is cut, and `0` is hidden unless `showZero` is set. */
  content?: ReactNode | undefined;
  /** Shows a dot in place of `content`, for "something is new" with no number. @default false */
  dot?: boolean | undefined;
  /** Highest number shown; a larger one reads as "99+". @default 99 */
  max?: number | undefined;
  /** Shows the badge when `content` is `0`. @default false */
  showZero?: boolean | undefined;
  /** Hides the badge and keeps the content. @default false */
  hidden?: boolean | undefined;
  /** Colour of the badge. @default "danger" */
  tone?: Tone | undefined;
  /** How strongly the badge is painted. @default "solid" */
  variant?: "outline" | "soft" | "solid" | undefined;
  /** Size of the badge. @default "md" */
  size?: Size | undefined;

  /** Corners of the badge and of the dot. @default "pill" */
  shape?: Shape | undefined;
  /** Corner of the content that the badge sits on. @default "top-end" */
  placement?: BadgePlacement | undefined;
  /** Shape of the content. `circular` moves the badge in, so that it touches a round edge. @default "rectangular" */
  overlap?: "rectangular" | "circular" | undefined;
  /** Draws a ring in the page colour around the badge, to separate it from the content. @default true */
  ring?: boolean | undefined;
  /** Sends out a slow pulse, for something live. Stops under reduced motion. @default false */
  pulse?: boolean | undefined;
  /** What the badge means, such as "3 unread messages". Read out in place of `content`. */
  label?: string | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<BadgePart> | undefined;
  /** Extra props per inner part. */
  slotProps?: PartSlotProps<BadgePart> | undefined;
  /** Extra class name for the root element. */
  className?: string | undefined;
  /** Extra styles for the root element. */
  style?: CSSProperties | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLSpanElement> | undefined;
}

export type BadgeProps = BadgeOwnProps & Omit<HTMLAttributes<HTMLSpanElement>, keyof BadgeOwnProps>;
