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
  | "content"
  | "group"
  | "more";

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
  /**
   * `horizontal` puts the events side by side, and scrolls when they do not fit. `layout` is for `vertical`.
   *
   * @default "vertical"
   */
  orientation?: "vertical" | "horizontal" | undefined;
  /**
   * A heading over the events of each day, month or year, from `dateTime`. A function names the group of an
   * event itself, and `null` leaves it in the one before.
   */
  groupBy?: "day" | "month" | "year" | ((item: TimelineItem) => string | null) | undefined;
  /** Fetches more events. Leave it out when there are no more. */
  onLoadMore?: (() => void) | undefined;
  /** More events are on their way. @default false */
  loadingMore?: boolean | undefined;
  /** `scroll` also asks for more as the end comes into view. @default "button" */
  loadMore?: "button" | "scroll" | undefined;
  /** Locale of the headings. The browser's by default. */
  locale?: string | undefined;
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
