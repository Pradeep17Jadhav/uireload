import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import type { Size } from "../../foundations";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";
import type { BreadcrumbItem, BreadcrumbsStructuredData } from "../breadcrumbs";

/** Inner parts of a page header, for `classNames`. */
export type PageHeaderPart =
  | "root"
  | "breadcrumbs"
  | "main"
  | "back"
  | "media"
  | "copy"
  | "eyebrow"
  | "heading"
  | "title"
  | "status"
  | "description"
  | "meta"
  | "actions"
  | "content";

/** The way back from a page. */
export interface PageHeaderBack {
  /** Where it goes: "Back to orders". @default "Back" */
  label?: string | undefined;
  /** Makes it a link. */
  href?: string | undefined;
  /** Called when it is pressed. */
  onClick?: (() => void) | undefined;
}

export interface PageHeaderOwnProps {
  /** The title of the page. */
  title: ReactNode;
  /** Small text above the title, such as the section it belongs to. */
  eyebrow?: ReactNode | undefined;
  /** The path to the page, as in `Breadcrumbs`. */
  breadcrumbs?: readonly BreadcrumbItem[] | undefined;
  /** Adds the path as structured data for search engines, as in `Breadcrumbs`. @default false */
  structuredData?: BreadcrumbsStructuredData | undefined;
  /** An arrow before the title that leads back. */
  back?: PageHeaderBack | undefined;
  /** An avatar, a logo or an icon before the title. */
  media?: ReactNode | undefined;
  /** Beside the title, such as a `Chip` with "Draft". */
  status?: ReactNode | undefined;
  /** A sentence under the title. */
  description?: ReactNode | undefined;
  /** Small facts under the description: an owner, a date. */
  meta?: ReactNode | undefined;
  /** The buttons of the page. They go under the title when there is no room beside it. */
  actions?: ReactNode | undefined;
  /** Under everything else, such as a `TabBar`. */
  children?: ReactNode | undefined;
  /** Size of the title and the space around it. @default "md" */
  size?: Size | undefined;
  /** Draws a line under the header. @default false */
  divider?: boolean | undefined;
  /** Keeps the header in view while the page scrolls. @default false */
  sticky?: boolean | undefined;
  /** Element of the title. A page has one `h1`. @default "h1" */
  titleAs?: ElementType | undefined;
  /** Component for the links, such as your router's. @default "a" */
  linkComponent?: ElementType | undefined;
  /** Replaces the built-in strings, for translation. */
  messages?: Messages | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<PageHeaderPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type PageHeaderProps = PageHeaderOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof PageHeaderOwnProps>;
