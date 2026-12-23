/**
 * List and its parts: rows of text, icons and actions on native list markup.
 */

import { forwardRef, createContext, useContext, useMemo, useRef } from "react";
import {
  cx,
  useDefaultProps,
  composeHandlers,
  composeRefs,
  DragHandle,
  useReorder,
  useTranslator,
  type Translate,
} from "../../internal";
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

/** The strings for the handles of a list whose items can be moved, or `null`. */
const MoveContext = createContext<Translate | null>(null);

/**
 * A list of rows: text, icons, links or actions, on real `<ul>` or `<ol>` markup.
 *
 * **Use when** showing settings, contacts or files, or plain bullets with `marker="disc"`.
 *
 * **Use instead:** `Table` when rows have several columns, `Menu` for a dropdown of actions,
 * `CheckList` for ticked points.
 *
 * **Note:** Put `ListItem`s inside it. For a clickable row, put a `ListItemButton` inside a
 * `ListItem` with `disablePadding`.
 *
 * @example
 * ```tsx
 * import { List, ListItem, ListItemText } from "uireload/components/list";
 *
 * <List>
 *   <ListItem divider>
 *     <ListItemText primary="Ada Lovelace" secondary="Owner" />
 *   </ListItem>
 *   <ListItem>
 *     <ListItemText primary="Alan Turing" secondary="Editor" />
 *   </ListItem>
 * </List>;
 * ```
 */
export const List = forwardRef<HTMLElement, ListProps>(function List(inProps, ref) {
  const {
    dense = false,
    disablePadding = false,
    marker = "none",
    subheader,
    onReorder,
    messages,
    as,
    className,
    children,
    onKeyDown,
    onPointerDown,
    ...rest
  } = useDefaultProps("List", inProps);
  const t = useTranslator(messages);
  const rootRef = useRef<HTMLElement | null>(null);
  const attach = useMemo(() => composeRefs<HTMLElement>(rootRef, ref), [ref]);
  const movable = onReorder !== undefined;
  const reorder = useReorder({
    enabled: movable,
    container: rootRef,
    items: ".uir-list__item[data-uir-value]",
    handle: "[data-uir-handle]",
    axis: "block",
    onMove: (order) => onReorder?.(order),
    nameOf: (value) =>
      Array.from(rootRef.current?.querySelectorAll<HTMLElement>("[data-uir-name]") ?? []).find(
        (item) => item.dataset["uirValue"] === value
      )?.dataset["uirName"] ?? value,
    t,
  });
  const Element = as ?? (marker === "decimal" ? "ol" : "ul");
  return (
    <Element
      {...rest}
      ref={attach}
      onKeyDown={composeHandlers((event: React.KeyboardEvent<HTMLElement>) => {
        reorder.onKeyDown(event);
      }, onKeyDown)}
      onPointerDown={composeHandlers(reorder.onPointerDown, onPointerDown)}
      className={cx("uir-list", className)}
      data-dense={dense ? "" : undefined}
      data-disable-padding={disablePadding ? "" : undefined}
      data-marker={marker === "none" ? undefined : marker}
    >
      {subheader}
      <MoveContext.Provider value={movable ? t : null}>{children}</MoveContext.Provider>
    </Element>
  );
});

/**
 * One row of a `List`. Renders `<li>`.
 *
 * **Use when** adding a row to a `List`. `secondaryAction` holds a control at the end of it.
 *
 * @example
 * ```tsx
 * import { List, ListItem, ListItemText } from "uireload/components/list";
 * import { Switch } from "uireload/components/switch";
 *
 * <List>
 *   <ListItem secondaryAction={<Switch aria-label="Wi-Fi" defaultChecked />}>
 *     <ListItemText primary="Wi-Fi" />
 *   </ListItem>
 * </List>;
 * ```
 */
export const ListItem = forwardRef<HTMLElement, ListItemProps>(function ListItem(
  {
    value,
    textValue = value,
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
  const t = useContext(MoveContext);
  const movable = t !== null && value !== undefined;
  return (
    <Element
      {...rest}
      ref={ref}
      className={cx("uir-list__item", className)}
      data-uir-value={movable ? value : undefined}
      data-uir-name={movable ? textValue : undefined}
      data-disable-padding={disablePadding ? "" : undefined}
      data-divider={divider ? "" : undefined}
      data-has-action={isRenderable(secondaryAction) ? "" : undefined}
    >
      {movable ? <DragHandle name={textValue ?? value} t={t} className="uir-list__handle" /> : null}
      {/* The handle belongs to this item, and a list inside it has its own. */}
      <MoveContext.Provider value={null}>{children}</MoveContext.Provider>
      {isRenderable(secondaryAction) ? (
        <span className="uir-list__action">{secondaryAction}</span>
      ) : null}
    </Element>
  );
});

/**
 * Makes a whole `List` row clickable: a button, or a link with `href`.
 *
 * **Use when** the row opens or selects something. Put it inside a `ListItem` with
 * `disablePadding`.
 *
 * @example
 * ```tsx
 * import { List, ListItem, ListItemButton, ListItemText } from "uireload/components/list";
 *
 * <List>
 *   <ListItem disablePadding>
 *     <ListItemButton href="/inbox" selected>
 *       <ListItemText primary="Inbox" />
 *     </ListItemButton>
 *   </ListItem>
 * </List>;
 * ```
 */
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

/**
 * The icon column at the start of a `List` row.
 *
 * **Use when** a row starts with an icon. Put it before `ListItemText`, so the text of every row
 * lines up.
 *
 * @example
 * ```tsx
 * import { List, ListItem, ListItemIcon, ListItemText } from "uireload/components/list";
 * import HomeOutlined from "uireload/icons/HomeOutlined";
 *
 * <List>
 *   <ListItem>
 *     <ListItemIcon>
 *       <HomeOutlined />
 *     </ListItemIcon>
 *     <ListItemText primary="Home" />
 *   </ListItem>
 * </List>;
 * ```
 */
export const ListItemIcon = forwardRef<HTMLSpanElement, ListItemIconProps>(function ListItemIcon(
  { className, ...rest },
  ref
) {
  return (
    <span {...rest} ref={ref} className={cx("uir-list__icon", className)} aria-hidden="true" />
  );
});

/**
 * The text of a `List` row: a main line and an optional second one.
 *
 * **Use when** a row has text. Put it inside `ListItem` or `ListItemButton`. `inset` lines it up
 * with rows that have an icon.
 *
 * @example
 * ```tsx
 * import { List, ListItem, ListItemText } from "uireload/components/list";
 *
 * <List>
 *   <ListItem>
 *     <ListItemText primary="Invoice 1042" secondary="Paid on 3 March" />
 *   </ListItem>
 * </List>;
 * ```
 */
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

/**
 * A heading row for a `List`.
 *
 * **Use when** naming a list or a group in it, through the `subheader` prop.
 *
 * @example
 * ```tsx
 * import { List, ListItem, ListItemText, ListSubheader } from "uireload/components/list";
 *
 * <List subheader={<ListSubheader>Today</ListSubheader>}>
 *   <ListItem>
 *     <ListItemText primary="Stand-up at 10:00" />
 *   </ListItem>
 * </List>;
 * ```
 */
export const ListSubheader = forwardRef<HTMLElement, ListSubheaderProps>(function ListSubheader(
  { sticky = false, className, ...rest },
  ref
) {
  return (
    <li
      {...rest}
      ref={ref as React.Ref<HTMLLIElement>}
      className={cx("uir-list__subheader", className)}
      data-sticky={sticky ? "" : undefined}
    />
  );
});
