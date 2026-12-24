import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Tone } from "../../foundations";
import type { PartClassNames } from "../../types";

/** One point in a feature list. */
export interface FeatureListItem {
  /** Stable identity, for a list that changes. The position is used without it. */
  id?: string | undefined;
  /** The point itself, in a few words. */
  title: ReactNode;
  /** What it means for the reader. */
  description?: ReactNode | undefined;
  /** A decorative icon. Hidden from assistive technology. */
  icon?: ReactNode | undefined;
}

/** Inner parts of a feature list, for `classNames`. */
export type FeatureListPart = "root" | "item" | "body" | "icon" | "copy" | "title" | "description";

export interface FeatureListOwnProps {
  /** The points, in reading order. */
  items: readonly FeatureListItem[];
  /**
   * The most columns to show. Fewer are used when an item would get too narrow to read.
   *
   * @default 2
   */
  columns?: 1 | 2 | 3 | 4 | undefined;
  /**
   * `inline` puts the icon beside the text, with no frame. `card` gives each point its own tile,
   * with the icon on top.
   *
   * @default "inline"
   */
  layout?: "inline" | "card" | undefined;
  /** Colour of the icons. @default "primary" */
  tone?: Tone | undefined;

  /** How far the card seems to be above the page. With `layout="card"`. @default "flat" */
  elevation?: "flat" | "raised" | "floating" | undefined;
  /** The titles' element. Pick the rank that fits the page outline. @default "h3" */
  titleAs?: ElementType | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<FeatureListPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLUListElement> | undefined;
}

export type FeatureListProps = FeatureListOwnProps &
  Omit<HTMLAttributes<HTMLUListElement>, keyof FeatureListOwnProps | "children">;
