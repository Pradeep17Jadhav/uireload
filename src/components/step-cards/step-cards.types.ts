import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Tone } from "../../foundations";
import type { PartClassNames } from "../../types";

/** One step. */
export interface StepCardsItem {
  /** Stable identity, for a list that changes. The position is used without it. */
  id?: string | undefined;
  /** What happens in this step. */
  title: ReactNode;
  /** How, in a sentence or two. */
  description?: ReactNode | undefined;
  /** A decorative icon, at the far end of the number's row. Hidden from assistive technology. */
  icon?: ReactNode | undefined;
}

/** Inner parts of the step cards, for `classNames`. */
export type StepCardsPart =
  "root" | "item" | "body" | "marker" | "number" | "icon" | "title" | "description";

export interface StepCardsOwnProps {
  /** The steps, in order. */
  items: readonly StepCardsItem[];
  /**
   * The most columns to show. Fewer are used when a card would get too narrow to read.
   *
   * @default 3
   */
  columns?: 1 | 2 | 3 | 4 | undefined;
  /** The first step's number, for a sequence that continues from another list. @default 1 */
  start?: number | undefined;
  /** Colour of the numbers. @default "primary" */
  tone?: Tone | undefined;

  /** How far the card seems to be above the page. @default "flat" */
  elevation?: "flat" | "raised" | "floating" | undefined;
  /** The titles' element. Pick the rank that fits the page outline. @default "h3" */
  titleAs?: ElementType | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<StepCardsPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLOListElement> | undefined;
}

export type StepCardsProps = StepCardsOwnProps &
  Omit<HTMLAttributes<HTMLOListElement>, keyof StepCardsOwnProps | "children">;
