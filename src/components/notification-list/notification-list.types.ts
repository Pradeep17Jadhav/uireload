import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** One notification. */
export interface NotificationItem {
  /** Reported by the callbacks. */
  id: string;
  /** What happened. */
  title: ReactNode;
  /** More about it. */
  description?: ReactNode | undefined;
  /** When, as people read it: "5 minutes ago". */
  time?: ReactNode | undefined;
  /** The same moment for machines: `"2026-03-15T14:30"`. */
  dateTime?: string | undefined;
  /** An icon on a tinted disc. */
  icon?: ReactNode | undefined;
  /** An `Avatar` or a picture, in place of the icon. */
  media?: ReactNode | undefined;
  /** Colour of the icon. @default "neutral" */
  tone?: Tone | undefined;
  /** Marks it as not read yet. */
  unread?: boolean | undefined;
  /** Makes it a link. */
  href?: string | undefined;
  /** Where the link opens. Only with `href`. */
  target?: string | undefined;
  /** The link's `rel`, such as `"nofollow"`. Only with `href`; never defaulted. */
  rel?: string | undefined;
  /** Called when it is pressed. Makes it a button when there is no `href`. */
  onSelect?: (() => void) | undefined;
  /** Buttons under the text, such as "Accept" and "Decline". */
  actions?: ReactNode | undefined;
  /** Heading of the group it belongs to: "Today". Shown where the group changes. */
  group?: string | undefined;
}

/** Inner parts of a notification list, for `classNames`. */
export type NotificationListPart =
  | "root"
  | "header"
  | "title"
  | "list"
  | "group"
  | "item"
  | "media"
  | "copy"
  | "item-title"
  | "description"
  | "time"
  | "actions"
  | "footer";

export interface NotificationListOwnProps {
  /** The notifications, newest first. */
  items: readonly NotificationItem[];
  /** The heading. @default "Notifications" */
  title?: ReactNode | undefined;
  /** Element of the heading. @default "h2" */
  titleAs?: ElementType | undefined;
  /** At the end of the heading's line, such as a link to the settings. */
  headerActions?: ReactNode | undefined;
  /** Called when an unread notification is pressed or marked as read. Set `unread` to false for it. */
  onRead?: ((id: string) => void) | undefined;
  /** Adds "Mark all as read", and is called by it. */
  onReadAll?: (() => void) | undefined;
  /** Adds a button that removes a notification. Take it out of `items`. */
  onDismiss?: ((id: string) => void) | undefined;
  /** Called with the `id` of a notification that is pressed. */
  onSelect?: ((id: string) => void) | undefined;
  /** Shows placeholders. @default false */
  loading?: boolean | undefined;
  /** Shown when there is nothing. */
  emptyState?: ReactNode | undefined;
  /** Under the list, such as "See all". */
  footer?: ReactNode | undefined;
  /** The height after which the list scrolls. */
  maxHeight?: number | string | undefined;
  /** Component for the links, such as your router's. @default "a" */
  linkComponent?: ElementType | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<NotificationListPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type NotificationListProps = NotificationListOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof NotificationListOwnProps | "children">;
