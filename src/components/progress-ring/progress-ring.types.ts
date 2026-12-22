import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";

/** Inner parts of a progress ring, for `classNames` and `slotProps`. */
export type ProgressRingPart = "root" | "ring" | "track" | "fill" | "content";

export interface ProgressRingOwnProps {
  /** How far along it is, between 0 and `max`. Values outside are drawn at the nearest end. */
  value: number;
  /** The value of a full ring. @default 100 */
  max?: number | undefined;
  /** What is progressing: "Storage used". Its accessible name. */
  label?: string | undefined;
  /** Writes the value in the middle. @default false */
  showValue?: boolean | undefined;
  /** The value in words, in the middle and for screen readers. The percentage when left out. */
  valueLabel?: string | undefined;
  /** Content for the middle, in place of the value: an icon, or a number with a caption. */
  children?: ReactNode | undefined;
  /** Diameter: a named size, a number of pixels, or any CSS length. @default "md" */
  size?: Size | number | (string & {}) | undefined;
  /** Width of the line, as a share of the diameter. @default "regular" */
  thickness?: "thin" | "regular" | "thick" | undefined;
  /** Colour of the filled part. @default "primary" */
  tone?: Tone | undefined;
  /** Leaves a gap at the bottom, like a gauge. @default "ring" */
  shape?: "ring" | "gauge" | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<ProgressRingPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<ProgressRingPart> | undefined;
  /** Merged onto the root. */
  className?: string | undefined;
  /** Inline styles for the root. */
  style?: CSSProperties | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type ProgressRingProps = ProgressRingOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof ProgressRingOwnProps>;
