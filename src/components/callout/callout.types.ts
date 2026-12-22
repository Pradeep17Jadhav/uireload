import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { PartClassNames } from "../../types";

/** Inner parts of a callout, for `classNames`. */
export type CalloutPart = "root" | "icon" | "copy" | "title" | "body" | "actions";

export interface CalloutOwnProps {
  /** What it says. */
  children?: ReactNode | undefined;
  /** A short heading: "Before you start". */
  title?: ReactNode | undefined;
  /** Its icon. Each tone has one of its own, except `neutral`. `null` leaves it out. */
  icon?: ReactNode | undefined;
  /** Colour, and which icon it gets. @default "info" */
  tone?: Tone | undefined;
  /** `line` is a bar at the start with no box, for the middle of an article. @default "soft" */
  variant?: "soft" | "outline" | "line" | undefined;
  /** Text size and space. @default "md" */
  size?: Size | undefined;
  /** Links or buttons under the text. */
  actions?: ReactNode | undefined;
  /** Element of the title. Pick a heading rank if it belongs to the page's outline. @default "div" */
  titleAs?: ElementType | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<CalloutPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type CalloutProps = CalloutOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof CalloutOwnProps>;
