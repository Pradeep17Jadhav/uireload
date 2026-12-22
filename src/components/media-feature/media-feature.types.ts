import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size } from "../../foundations";
import type { PartClassNames } from "../../types";
import type { CheckListItem } from "../check-list";

/** One feature with its picture. */
export interface MediaFeatureItem {
  /** Only needed to keep the row's identity in a list that changes. */
  id?: string | undefined;
  /** The picture, video or example. */
  media: ReactNode;
  /** What the feature does for people. */
  title: ReactNode;
  /** A short line above the title. */
  eyebrow?: ReactNode | undefined;
  /** A few sentences about it. */
  description?: ReactNode | undefined;
  /** Details as a list with ticks. */
  points?: readonly (string | CheckListItem)[] | undefined;
  /** Buttons or links under the text. */
  actions?: ReactNode | undefined;
}

/** Inner parts of a media feature, for `classNames`. */
export type MediaFeaturePart =
  "root" | "row" | "media" | "copy" | "eyebrow" | "title" | "description" | "points" | "actions";

export interface MediaFeatureOwnProps {
  /** The features, one row each. */
  items: readonly MediaFeatureItem[];
  /** The side of the pictures. `alternate` starts at the end and changes with each row. @default "alternate" */
  mediaSide?: "start" | "end" | "alternate" | undefined;
  /** Where the text is against its picture. @default "center" */
  align?: "start" | "center" | undefined;
  /** Size of the text and the space between the rows. @default "md" */
  size?: Size | undefined;
  /** Element of the titles. @default "h3" */
  titleAs?: ElementType | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<MediaFeaturePart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type MediaFeatureProps = MediaFeatureOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof MediaFeatureOwnProps | "children">;
