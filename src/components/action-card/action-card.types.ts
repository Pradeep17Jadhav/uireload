import type { ElementType, HTMLAttributes, MouseEventHandler, ReactNode, Ref } from "react";
import type { Tone } from "../../foundations";
import type { PartClassNames } from "../../types";

/** Inner parts of an action card, for `classNames`. */
export type ActionCardPart =
  "root" | "body" | "icon" | "copy" | "title" | "link" | "description" | "content" | "arrow";

export interface ActionCardOwnProps {
  /** Where the card leads, or what it does. This is the link's name, so it must stand on its own. */
  title: ReactNode;
  /** A sentence of detail under the title. */
  description?: ReactNode | undefined;
  /** A decorative icon. Hidden from assistive technology. */
  icon?: ReactNode | undefined;
  /** More content under the description, such as a price or a `Chip`. */
  children?: ReactNode | undefined;
  /** Where the card leads. Without it the card is a button, and needs `onClick`. */
  href?: string | undefined;
  /** Where the link opens. Only with `href`. */
  target?: string | undefined;
  /** The link's `rel`. Only with `href`; never defaulted. */
  rel?: string | undefined;
  /** Called when the card is activated. */
  onClick?: MouseEventHandler<HTMLElement> | undefined;
  /**
   * What renders the link: a router's link component, for client-side navigation. It receives
   * `href`, `className`, `onClick` and the children, and must pass them to an `<a>`.
   *
   * @default "a"
   */
  linkComponent?: ElementType | undefined;
  /** `vertical` puts the icon above the text. @default "horizontal" */
  orientation?: "horizontal" | "vertical" | undefined;
  /** Show the arrow in the corner. @default true */
  arrow?: boolean | undefined;
  /** Colour of the icon, and of the border on hover. @default "primary" */
  tone?: Tone | undefined;

  /** How far the card seems to be above the page. @default "flat" */
  elevation?: "flat" | "raised" | "floating" | undefined;
  /** The title's element. Pick the rank that fits the page outline. @default "h3" */
  titleAs?: ElementType | undefined;
  /** Extra class names per inner part. */
  classNames?: PartClassNames<ActionCardPart> | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type ActionCardProps = ActionCardOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof ActionCardOwnProps>;
