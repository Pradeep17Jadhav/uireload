import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";

export interface ListOwnProps {
  /** Tighter rows. */
  dense?: boolean | undefined;
  /** Remove the list's own block padding. */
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
  /** @default "ul", or "ol" with `marker="decimal"` */
  as?: ElementType | undefined;
  children?: ReactNode;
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
  /** @default "li" */
  as?: ElementType | undefined;
  children?: ReactNode;
  ref?: Ref<HTMLElement> | undefined;
}

export type ListItemProps = ListItemOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof ListItemOwnProps>;

export interface ListItemButtonOwnProps {
  /** The current item: `aria-current` when it is a link, `aria-selected`-like fill always. */
  selected?: boolean | undefined;
  disabled?: boolean | undefined;
  /** Rule under the row. */
  divider?: boolean | undefined;
  /** Render a link or router link. A `href` alone renders `<a>`. @default "button" */
  as?: ElementType | undefined;
  href?: string | undefined;
  children?: ReactNode;
  ref?: Ref<HTMLElement> | undefined;
}

export type ListItemButtonProps = ListItemButtonOwnProps &
  Omit<HTMLAttributes<HTMLElement>, keyof ListItemButtonOwnProps> & {
    [attribute: `data-${string}`]: string | undefined;
  };

export interface ListItemTextOwnProps {
  primary?: ReactNode | undefined;
  secondary?: ReactNode | undefined;
  /** Leave room for an icon column even when there is none, so rows line up. */
  inset?: boolean | undefined;
  children?: ReactNode;
  ref?: Ref<HTMLDivElement> | undefined;
}

export type ListItemTextProps = ListItemTextOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof ListItemTextOwnProps>;

export type ListItemIconProps = HTMLAttributes<HTMLSpanElement> & {
  ref?: Ref<HTMLSpanElement> | undefined;
};

export type ListSubheaderProps = HTMLAttributes<HTMLElement> & {
  /** Stay at the top of a scrolling list. */
  sticky?: boolean | undefined;
  ref?: Ref<HTMLElement> | undefined;
};
