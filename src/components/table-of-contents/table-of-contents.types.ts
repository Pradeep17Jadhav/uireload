import type { ElementType, HTMLAttributes, ReactNode, Ref, RefObject } from "react";
import type { Size } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";

/** One heading of the page. */
export interface TableOfContentsItem {
  /** `id` of the heading's element. */
  id: string;
  /** Its text. */
  label: ReactNode;
  /** How deep it is, from 1. Deeper ones are set further in. @default 1 */
  level?: number | undefined;
}

/** Inner parts of a table of contents, for `classNames`. */
export type TableOfContentsPart = "root" | "title" | "list" | "item" | "link";

export interface TableOfContentsOwnProps {
  /** The headings, in order. Leave it out to read them from `content`. */
  items?: readonly TableOfContentsItem[] | undefined;
  /** A ref to the element with the page's text. Its headings that have an `id` are listed. */
  content?: RefObject<HTMLElement | null> | undefined;
  /** Which headings to read from `content`. The first kind in the page is level 1. @default "h2, h3" */
  selector?: string | undefined;
  /** The title above the list. @default "On this page" */
  title?: ReactNode | undefined;
  /** Hides the title. It is still the list's name. @default false */
  hideTitle?: boolean | undefined;
  /** `id` of the heading people are at, when you follow it yourself. */
  active?: string | undefined;
  /** Called with the `id` of the heading people have come to. */
  onActiveChange?: ((id: string) => void) | undefined;
  /** How far under the top of the screen a heading counts as reached, in pixels. @default 96 */
  offset?: number | undefined;
  /** Draws a line along the list, with a mark at the current heading. @default true */
  line?: boolean | undefined;
  /** Text size. @default "sm" */
  size?: Size | undefined;
  /** Keeps it in view while the page scrolls. @default false */
  sticky?: boolean | undefined;
  /** Element of the title. @default "div" */
  titleAs?: ElementType | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<TableOfContentsPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type TableOfContentsProps = TableOfContentsOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof TableOfContentsOwnProps | "children">;
