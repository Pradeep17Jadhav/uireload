import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** One event of a timeline. */
export interface TimelineItem {
  /** Only needed to keep the event's identity in a list that changes. */
  id?: string | undefined;
  /** What happened. */
  title: ReactNode;
  /** When it happened, as people read it: "2 hours ago". */
  time?: ReactNode | undefined;
  /** The same moment for machines: `"2026-03-15T14:30"`. */
  dateTime?: string | undefined;
  /** A sentence about it. */
  description?: ReactNode | undefined;
  /** Beside the title, such as a `Chip` with a version number. */
  badge?: ReactNode | undefined;
  /** More content under the description: a list of changes, a picture, buttons. */
  content?: ReactNode | undefined;
  /** An icon in the marker. Without one the marker is a dot. */
  icon?: ReactNode | undefined;
  /** Something of your own in place of the marker, such as an `Avatar`. */
  marker?: ReactNode | undefined;
  /** Colour of the marker. */
  tone?: Tone | undefined;
  /** `current` rings the marker, and `upcoming` leaves it empty. @default "done" */
  state?: "done" | "current" | "upcoming" | undefined;
}

/** Inner parts of a timeline, for `classNames`. */
export type TimelinePart =
  | "root"
  | "item"
  | "rail"
  | "marker"
  | "copy"
  | "heading"
  | "title"
  | "time"
  | "description"
  | "content";

export interface TimelineOwnProps {
  /** The events, in the order they are shown. */
  items: readonly TimelineItem[];
  /** What the events are about: "Order history". The list's accessible name. */
  label?: string | undefined;
  /**
   * `start` puts everything after the line. `split` puts the time before it. `alternate` goes from side to
   * side. The last two need width, and look like `start` without it.
   *
   * @default "start"
   */
  layout?: "start" | "split" | "alternate" | undefined;
  /** Colour of the markers that do not set their own. @default "primary" */
  tone?: Tone | undefined;
  /** Text size and space. @default "md" */
  size?: Size | undefined;
  /** Element of the titles. Pick a heading rank if they are part of the page's outline. @default "div" */
  titleAs?: ElementType | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<TimelinePart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type TimelineProps = TimelineOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof TimelineOwnProps | "children">;
