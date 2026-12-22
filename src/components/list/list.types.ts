import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";

export interface ListOwnProps {
  /** Tighter rows. @default false */
  dense?: boolean | undefined;
  /** Remove the list's own block padding. @default false */
  disablePadding?: boolean | undefined;
  /**
   * Show list markers, for a list of plain text such as release notes.
   *
   * `disc` draws bullets. `decimal` numbers the items and renders an `<ol>` unless `as` says
   * otherwise. Marked items are laid out as text rather than as rows, so leave this off for items
   * holding icons, buttons or a `secondaryAction`.
   *
   * @default "none"
   */
  marker?: "none" | "disc" | "decimal" | undefined;
  /** A heading rendered as the first row, e.g. a `ListSubheader`. */
  subheader?: ReactNode | undefined;
  /** The element to render. @default "ul", or "ol" with `marker="decimal"` */
  as?: ElementType | undefined;
  /** The content. */
  children?: ReactNode;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type ListProps = ListOwnProps & Omit<HTMLAttributes<HTMLElement>, keyof ListOwnProps>;

export interface ListItemOwnProps {
  /** Content at the inline end, outside any `ListItemButton`: a menu button, a switch. */
  secondaryAction?: ReactNode | undefined;
  /** Remove the item's inline padding, for an item that holds a `ListItemButton`. */
  disablePadding?: boolean | undefined;
  /** Rule under the item. */
  divider?: boolean | undefined;
  /** The element to render. @default "li" */
  as?: ElementType | undefined;
  /** The content. */
  children?: ReactNode;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type ListItemProps = ListItemOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof ListItemOwnProps>;

export interface ListItemButtonOwnProps {
  /** The current item: `aria-current` when it is a link, `aria-selected`-like fill always. */
  selected?: boolean | undefined;
  /** Not actionable, and out of the tab order. */
  disabled?: boolean | undefined;
  /** Rule under the row. */
  divider?: boolean | undefined;
  /** Render a link or router link. A `href` alone renders `<a>`. @default "button" */
  as?: ElementType | undefined;
  /** Where it leads. Renders an `<a>`. */
  href?: string | undefined;
  /** The content. */
  children?: ReactNode;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
}

export type ListItemButtonProps = ListItemButtonOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof ListItemButtonOwnProps> & {
    [attribute: `data-${string}`]: string | undefined;
  };

export interface ListItemTextOwnProps {
  /** The main line. */
  primary?: ReactNode | undefined;
  /** The second line, smaller and muted. */
  secondary?: ReactNode | undefined;
  /** Leave room for an icon column even when there is none, so rows line up. */
  inset?: boolean | undefined;
  /** The main line, when `primary` is not set. */
  children?: ReactNode;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type ListItemTextProps = ListItemTextOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof ListItemTextOwnProps>;

export type ListItemIconProps = HTMLAttributes<HTMLSpanElement> & {
  /** Forwarded to the root element. */
  ref?: Ref<HTMLSpanElement> | undefined;
};

export type ListSubheaderProps = HTMLAttributes<HTMLElement> & {
  /** Stay at the top of a scrolling list. */
  sticky?: boolean | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLElement> | undefined;
};
