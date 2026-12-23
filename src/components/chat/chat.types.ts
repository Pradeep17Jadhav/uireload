import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** How far a message of the user has come. */
export type ChatMessageStatus = "sending" | "sent" | "delivered" | "read" | "failed";

/** One message. */
export interface ChatMessage {
  /** Stable identity. */
  id: string;
  /** Who wrote it: the user, somebody else, or nobody, for a line such as "Asha joined". */
  from: "me" | "other" | "system";
  /** What it says. A text keeps its line breaks. */
  content: ReactNode;
  /** The writer's name. Messages that follow each other from one writer are drawn as a group. */
  author?: string | undefined;
  /** The writer's picture. An `Avatar` with initials, made from `author`, when it is left out. */
  avatar?: ReactNode;
  /** When it was sent, as people read it: "14:30". */
  time?: ReactNode;
  /** The same moment for machines: `"2026-03-15T14:30"`. The days between messages are drawn from it. */
  dateTime?: string | undefined;
  /** How far it has come, for a message of the user. */
  status?: ChatMessageStatus | undefined;
  /** What went wrong, under a message with `status: "failed"`. */
  error?: ReactNode;
  /** Its text is still arriving. Draws a cursor behind it, and reads it out once it is whole. */
  streaming?: boolean | undefined;
  /** Colour of the message, in place of the one that belongs to its side. */
  tone?: Tone | undefined;
  /** Under the text, inside the message: pictures, files, sources. */
  attachments?: ReactNode;
  /** Buttons that belong to the message, such as copy. They show for the pointer, the keyboard, and on touch. */
  actions?: ReactNode;
  /** Under the message, outside of it: reactions, a note. */
  footer?: ReactNode;
}

/**
 * - `bubble`: every message in a filled shape.
 * - `outline`: the messages of others in a frame.
 * - `assistant`: the user's messages in a shape, and answers as plain text over the whole width.
 * - `plain`: no shapes, only names and text.
 */
export type ChatVariant = "bubble" | "outline" | "assistant" | "plain";

/** Inner parts of a chat, for `classNames`. */
export type ChatPart =
  | "root"
  | "header"
  | "scroller"
  | "list"
  | "day"
  | "unread"
  | "system"
  | "message"
  | "avatar"
  | "author"
  | "bubble"
  | "text"
  | "meta"
  | "error"
  | "actions"
  | "footer"
  | "typing"
  | "earlier"
  | "empty"
  | "latest"
  | "composer";

export interface ChatOwnProps {
  /** The messages, oldest first. */
  items: readonly ChatMessage[];
  /** What the conversation is: "Chat with support". Its accessible name. "Conversation" by default. */
  label?: string | undefined;
  /** Draws the content of a message, such as Markdown with a library of your own. */
  renderMessage?: ((message: ChatMessage) => ReactNode) | undefined;
  /** Buttons for each message, when it has no `actions` of its own. */
  renderActions?: ((message: ChatMessage) => ReactNode) | undefined;

  /** What the messages look like. @default "bubble" */
  variant?: ChatVariant | undefined;
  /** `sides` puts the user's messages at the end. `start` puts all of them at the start. @default "sides" */
  layout?: "sides" | "start" | undefined;
  /** Colour of the user's messages. @default "primary" */
  tone?: Tone | undefined;
  /** Text size and space. @default "md" */
  size?: Size | undefined;
  /** Whose pictures show. @default "others" */
  avatars?: "none" | "others" | "all" | undefined;
  /** Whose names show, over the first message of a group. @default "others" */
  names?: "none" | "others" | "all" | undefined;
  /** Minutes between two messages of one writer that still are a group. @default 5 */
  groupWithin?: number | undefined;
  /** A line for each new day, from `dateTime`. @default true */
  showDays?: boolean | undefined;
  /** The `id` of the first message that was not read. A line goes above it. */
  unreadFrom?: string | undefined;

  /**
   * Somebody is writing. `true` draws moving dots, and a text goes beside them: "Asha is typing",
   * "Thinking".
   *
   * @default false
   */
  typing?: ReactNode;
  /** The picture beside the dots. */
  typingAvatar?: ReactNode;
  /** The first messages are on their way: draws placeholders while `items` is empty. @default false */
  loading?: boolean | undefined;
  /**
   * There are earlier messages, and this fetches them. Called when the reader comes near the top, and by
   * the button there. What is on the screen stays where it is.
   */
  onLoadEarlier?: (() => void) | undefined;
  /** Earlier messages are being fetched. @default false */
  loadingEarlier?: boolean | undefined;
  /** Shown while there are no messages. An `EmptyState` fits. */
  empty?: ReactNode;
  /** Called by "Try again" under a message with `status: "failed"`. Without it there is no button. */
  onRetry?: ((message: ChatMessage) => void) | undefined;

  /** Stays at the newest message while the reader is there. @default true */
  followLatest?: boolean | undefined;
  /** Called when the reader comes to the end, or leaves it. For marking messages as read. */
  onAtLatestChange?: ((atLatest: boolean) => void) | undefined;

  /** Above the messages, and always in view. */
  header?: ReactNode;
  /** Under the messages, and always in view. A `ChatComposer` fits. */
  composer?: ReactNode;
  /** Height of the whole chat. A number is pixels. It fills its container when left out. */
  height?: number | string | undefined;
  /** Widest the messages and the composer get, in the middle of the chat. A number is pixels. */
  contentWidth?: number | string | undefined;
  /** Language of the days. The browser's by default. */
  locale?: string | undefined;
  /** Replaces the built-in strings, for translation. The messages of the chat are `items`. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<ChatPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type ChatProps = ChatOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof ChatOwnProps | "children">;
