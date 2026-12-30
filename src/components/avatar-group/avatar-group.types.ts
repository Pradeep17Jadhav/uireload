import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { AvatarShape, AvatarSize } from "../avatar";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** Inner parts of an avatar group, for `classNames`. */
export type AvatarGroupPart = "root" | "item" | "more";

export interface AvatarGroupOwnProps {
  /** The avatars. Give each one an `alt`, which is the person's name. */
  children?: ReactNode | undefined;
  /** Who they are together: "Reviewers". The group's accessible name. */
  label?: string | undefined;
  /** The most avatars to draw. The rest are counted in a "+3" at the end. All of them when left out. */
  max?: number | undefined;
  /** How many people there are, when `children` holds only the first of them. */
  total?: number | undefined;
  /** Size of every avatar that does not set its own. @default "md" */
  size?: AvatarSize | number | (string & {}) | undefined;
  /** Shape of every avatar that does not set its own. @default "circular" */
  shape?: AvatarShape | undefined;

  /** The older name of `shape`. @deprecated Use `shape`. */
  variant?: AvatarShape | undefined;
  /** How much each avatar covers the one before it. @default "normal" */
  overlap?: "none" | "loose" | "normal" | "tight" | undefined;
  /** Which avatar lies on top where two meet. @default "last" */
  stacking?: "first" | "last" | undefined;
  /** Makes the "+3" a button, for showing everyone. */
  onMoreClick?: (() => void) | undefined;
  /** Draws the count your own way. It gets the number of people left out. */
  renderMore?: ((count: number) => ReactNode) | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<AvatarGroupPart> | undefined;
  /** Merged onto the root. */
  className?: string | undefined;
  /** Inline styles for the root. */
  style?: CSSProperties | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type AvatarGroupProps = AvatarGroupOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof AvatarGroupOwnProps>;
