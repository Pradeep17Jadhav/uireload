import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone, Variant } from "../../foundations";
import type { PartClassNames } from "../../types";

/** Inner parts of a call to action, for `classNames`. */
export type CallToActionPart = "root" | "body" | "header" | "footnote";

export interface CallToActionOwnProps {
  /** The invitation, as a heading. It also names the section. */
  title: ReactNode;
  /** A short line above the heading. */
  eyebrow?: ReactNode | undefined;
  /** What the reader gets, in a sentence or two. */
  description?: ReactNode | undefined;
  /** The buttons. One should stand out. */
  actions?: ReactNode | undefined;
  /** Small print under the actions, such as "No card needed" or a `CheckList`. */
  footnote?: ReactNode | undefined;
  /**
   * `stacked` centres everything. `split` puts the actions at the far end of the row, and goes back
   * to one column on a narrow screen.
   *
   * @default "stacked"
   */
  layout?: "stacked" | "split" | undefined;
  /** How much the band stands out, from `ghost` (no surface) to `solid`. @default "soft" */
  variant?: Variant | undefined;
  /** Colour of the band. @default "primary" */
  tone?: Tone | undefined;

  /** How far the card seems to be above the page. @default "flat" */
  elevation?: "flat" | "raised" | "floating" | undefined;
  /** Size of the text and the space around it. @default "md" */
  size?: Size | undefined;
  /** The title's element. Pick the rank that fits the page outline. @default "h2" */
  titleAs?: ElementType | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<CallToActionPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type CallToActionProps = CallToActionOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof CallToActionOwnProps | "children">;
