/**
 * List and its parts: rows of text, icons and actions on native list markup.
 */

import { forwardRef } from "react";
import { cx, useDefaultProps } from "../../internal";
import type {
  ListItemButtonProps,
  ListItemIconProps,
  ListItemProps,
  ListItemTextProps,
  ListProps,
  ListSubheaderProps,
} from "./list.types";

function isRenderable(node: unknown): boolean {
  return node !== undefined && node !== null && node !== false;
}

export const List = forwardRef<HTMLElement, ListProps>(function List(inProps, ref) {
  const {
    dense = false,
    disablePadding = false,
    marker = "none",
    subheader,
    as,
    className,
    children,
    ...rest
  } = useDefaultProps("List", inProps);
  const Element = as ?? (marker === "decimal" ? "ol" : "ul");
  return (
    <Element
      {...rest}
      ref={ref}
      className={cx("uir-list", className)}
      data-dense={dense ? "" : undefined}
      data-disable-padding={disablePadding ? "" : undefined}
      data-marker={marker === "none" ? undefined : marker}
    >
      {subheader}
      {children}
    </Element>
  );
});

export const ListItem = forwardRef<HTMLElement, ListItemProps>(function ListItem(
  {
    secondaryAction,
    disablePadding = false,
    divider = false,
    as: Element = "li",
    className,
    children,
    ...rest
  },
  ref
) {
  return (
    <Element
      {...rest}
      ref={ref}
      className={cx("uir-list__item", className)}
      data-disable-padding={disablePadding ? "" : undefined}
      data-divider={divider ? "" : undefined}
      data-has-action={isRenderable(secondaryAction) ? "" : undefined}
    >
      {children}
      {isRenderable(secondaryAction) ? (
        <span className="uir-list__action">{secondaryAction}</span>
      ) : null}
    </Element>
  );
});

export const ListItemButton = forwardRef<HTMLElement, ListItemButtonProps>(function ListItemButton(
  {
    selected = false,
    disabled = false,
    divider = false,
    as,
    href,
    className,
    children,
    onClick,
    ...rest
  },
  ref
) {
  const Element = as ?? (href !== undefined ? "a" : "button");
  const isNativeButton = Element === "button";
  const isLink = href !== undefined;
  return (
    <Element
      {...rest}
      ref={ref}
      href={disabled ? undefined : href}
      type={isNativeButton ? "button" : undefined}
      disabled={isNativeButton ? disabled : undefined}
      aria-disabled={!isNativeButton && disabled ? true : undefined}
      aria-current={selected && isLink ? "page" : rest["aria-current"]}
      className={cx("uir-list__button", className)}
      data-selected={selected ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-divider={divider ? "" : undefined}
      onClick={
        disabled
          ? (event: React.MouseEvent) => {
              event.preventDefault();
            }
          : onClick
      }
    >
      {children}
    </Element>
  );
});

export const ListItemIcon = forwardRef<HTMLSpanElement, ListItemIconProps>(function ListItemIcon(
  { className, ...rest },
  ref
) {
  return (
    <span {...rest} ref={ref} className={cx("uir-list__icon", className)} aria-hidden="true" />
  );
});

export const ListItemText = forwardRef<HTMLDivElement, ListItemTextProps>(function ListItemText(
  { primary, secondary, inset = false, className, children, ...rest },
  ref
) {
  return (
    <div
      {...rest}
      ref={ref}
      className={cx("uir-list__text", className)}
      data-inset={inset ? "" : undefined}
    >
      <span className="uir-list__primary">{primary ?? children}</span>
      {isRenderable(secondary) ? <span className="uir-list__secondary">{secondary}</span> : null}
    </div>
  );
});

export const ListSubheader = forwardRef<HTMLElement, ListSubheaderProps>(function ListSubheader(
  { sticky = false, className, ...rest },
  ref
) {
  return (
    <li
      {...rest}
      ref={ref as React.Ref<HTMLLIElement>}
      role="presentation"
      className={cx("uir-list__subheader", className)}
      data-sticky={sticky ? "" : undefined}
    />
  );
});
