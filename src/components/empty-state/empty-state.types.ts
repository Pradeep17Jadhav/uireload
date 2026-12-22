import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size, Tone } from "../../foundations";
import type { PartClassNames } from "../../types";

/** Inner parts of an empty state, for `classNames`. */
export type EmptyStatePart =
  "root" | "media" | "icon" | "copy" | "title" | "description" | "content" | "actions";

export interface EmptyStateOwnProps {
  /** What is missing, in a few words: "No invoices yet". */
  title: ReactNode;
  /** Why it is empty and what to do about it. */
  description?: ReactNode | undefined;
  /** An icon above the title, drawn in a tinted tile. Decorative. */
  icon?: ReactNode | undefined;
  /** An illustration above the title, in place of `icon`. */
  media?: ReactNode | undefined;
  /** The way out, usually one `Button`. */
  actions?: ReactNode | undefined;
  /** Extra content between the description and the actions, such as a list of suggestions. */
  children?: ReactNode | undefined;
  /** `ghost` sits on the page, `outline` has a dashed frame and `soft` a filled one. @default "ghost" */
  variant?: "ghost" | "outline" | "soft" | undefined;
  /** Colour of the icon tile. @default "neutral" */
  tone?: Tone | undefined;
  /** Size of the text and the space around it. @default "md" */
  size?: Size | undefined;
  /** Where the content lines up. @default "center" */
  align?: "start" | "center" | undefined;
  /** `inline` puts the icon beside the text when there is room, for a short panel. @default "stacked" */
  layout?: "stacked" | "inline" | undefined;
  /** Element of the title. Pick the heading rank the page needs. @default "h3" */
  titleAs?: ElementType | undefined;
  /** Reads the state out when it appears, for results that turned out empty. @default false */
  announce?: boolean | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<EmptyStatePart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type EmptyStateProps = EmptyStateOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof EmptyStateOwnProps>;
