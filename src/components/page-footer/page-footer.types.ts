import type { ElementType, HTMLAttributes, MouseEventHandler, ReactNode, Ref } from "react";
import type { PartClassNames } from "../../types";
import type { Messages } from "../../i18n";

/** One link in a page footer. */
export interface PageFooterLink {
  /** Stable identity, for a list that changes. The position is used without it. */
  id?: string | undefined;
  /** The link's text. */
  label: ReactNode;
  /** Where it goes. */
  href: string;
  /** Where it opens. */
  target?: string | undefined;
  /** The link's `rel`. Never defaulted. */
  rel?: string | undefined;
  /** Draw the marker for a link that leaves the site. */
  external?: boolean | undefined;
  /** Called when the link is clicked. */
  onClick?: MouseEventHandler<HTMLElement> | undefined;
}

/** A titled column of links. */
export interface PageFooterGroup {
  /** Stable identity, for a list that changes. The position is used without it. */
  id?: string | undefined;
  /** The column's heading. */
  title: ReactNode;
  /** The column's links, in order. */
  links: readonly PageFooterLink[];
}

/** Inner parts of a page footer, for `classNames`. */
export type PageFooterPart =
  | "root"
  | "main"
  | "about"
  | "brand"
  | "description"
  | "nav"
  | "group"
  | "group-title"
  | "links"
  | "link"
  | "bottom"
  | "bottom-start"
  | "bottom-end";

export interface PageFooterOwnProps {
  /** The product's name or logo. */
  brand?: ReactNode | undefined;
  /** A line about the product, under the brand. */
  description?: ReactNode | undefined;
  /** Columns of links. */
  groups?: readonly PageFooterGroup[] | undefined;
  /** The start of the last row, usually the copyright line. */
  bottomStart?: ReactNode | undefined;
  /** The end of the last row, such as social links or a theme switch. */
  bottomEnd?: ReactNode | undefined;
  /** Accessible name of the link columns. @default "Footer" */
  label?: string | undefined;
  /**
   * What renders each link: a router's link component, for client-side navigation. It receives
   * `href`, `className`, `onClick` and the children, and must pass them to an `<a>`.
   *
   * @default "a"
   */
  linkComponent?: ElementType | undefined;
  /** The column headings' element. Pick the rank that fits the page outline. @default "h2" */
  titleAs?: ElementType | undefined;
  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<PageFooterPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type PageFooterProps = PageFooterOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof PageFooterOwnProps | "children">;
