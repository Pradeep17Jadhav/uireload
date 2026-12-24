import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { Shape, Size, Tone, Variant } from "../../foundations";

export interface ButtonGroupOwnProps {
  /** The buttons: `Button`, `IconButton` or `ToggleButton`. */
  children?: ReactNode | undefined;
  /** What the buttons have in common: "Text alignment". The group's accessible name. */
  label?: string | undefined;
  /** Look of every button that does not set its own. */
  variant?: Variant | undefined;
  /** Colour of every button that does not set its own. */
  tone?: Tone | undefined;
  /** Size of every button that does not set its own. */
  size?: Size | undefined;

  /** Corners of the group, or of each button when they are not `attached`. */
  shape?: Shape | undefined;
  /** Disables every button that does not say otherwise. @default false */
  disabled?: boolean | undefined;
  /** Whether the buttons run along a line or are stacked. @default "horizontal" */
  orientation?: "horizontal" | "vertical" | undefined;
  /**
   * Joins the buttons into one shape. Turned off, they keep a small gap and wrap to a new line when
   * there is no room.
   *
   * @default true
   */
  attached?: boolean | undefined;
  /** Fills the width, with every button the same size. @default false */
  fullWidth?: boolean | undefined;
  /** Merged onto the root. */
  className?: string | undefined;
  /** Inline styles for the root. */
  style?: CSSProperties | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type ButtonGroupProps = ButtonGroupOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof ButtonGroupOwnProps>;
