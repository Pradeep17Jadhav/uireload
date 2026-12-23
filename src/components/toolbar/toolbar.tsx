/**
 * Toolbar: a row of actions that is one stop in the tab order, and that puts what does not fit in a menu.
 *
 * What fits is found by trying. Each layout pass that still overflows moves one more action into the
 * menu, and a new width or new items start again from none.
 */

import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
} from "react";
import {
  composeRefs,
  cx,
  glyph,
  isRenderable,
  readDirection,
  useTranslator,
  useDefaultProps,
  useIsomorphicLayoutEffect,
} from "../../internal";
import { Button } from "../button";
import { IconButton } from "../icon-button";
import { Menu, type MenuEntry } from "../menu";
import type { ToolbarAction, ToolbarEntry, ToolbarProps } from "./toolbar.types";

const MORE = "uir-toolbar-more";

const isAction = (entry: ToolbarEntry): entry is ToolbarAction => !("type" in entry);

/** The actions as rows of the menu. A switch stays a switch, and a menu becomes a submenu. */
const toMenuEntry = (action: ToolbarAction, disabled: boolean): MenuEntry => ({
  id: action.id,
  label: action.label,
  icon: action.icon,
  disabled: disabled || action.disabled,
  items: action.items,
  ...(action.pressed === undefined
    ? undefined
    : { role: "menuitemcheckbox" as const, checked: action.pressed }),
});

/** Drops separators that have nothing on one side of them. */
function tidy(entries: readonly MenuEntry[]): MenuEntry[] {
  const isLine = (entry: MenuEntry | undefined) => entry === undefined || "type" in entry;
  const kept = entries.filter((entry, index) => !(isLine(entry) && isLine(entries[index - 1])));
  return isLine(kept.at(-1)) ? kept.slice(0, -1) : kept;
}

/**
 * A row of actions with arrow-key movement, where what does not fit moves into a menu.
 *
 * **Use when** many actions work on one thing, such as an editor, a table or a file.
 *
 * **Use instead:** `ButtonGroup` for a few related actions, `Navbar` for links to pages.
 *
 * **Note:** items are data. A toolbar is one tab stop: the arrow keys move inside it.
 *
 * @example
 * ```tsx
 * import { Toolbar } from "uireload/components/toolbar";
 * import CopyOutlined from "uireload/icons/CopyOutlined";
 * import DeleteOutlined from "uireload/icons/DeleteOutlined";
 *
 * <Toolbar
 *   label="File"
 *   items={[
 *     { id: "copy", label: "Copy", icon: <CopyOutlined /> },
 *     { type: "separator" },
 *     { id: "delete", label: "Delete", icon: <DeleteOutlined />, tone: "danger" },
 *   ]}
 *   onAction={(id) => console.log(id)}
 * />;
 * ```
 */
export const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar(inProps, ref) {
  const {
    items,
    label,
    onAction,
    collapse = true,
    variant = "ghost",
    tone = "neutral",
    size = "md",
    frame = "plain",
    disabled = false,
    moreLabel,
    messages,
    classNames,
    className,
    onKeyDown,
    ...rest
  } = useDefaultProps("Toolbar", inProps);
  const t = useTranslator(messages);
  const rootRef = useRef<HTMLDivElement>(null);

  /* ---- What fits -------------------------------------------------------- */

  const movable = items.filter(
    (entry): entry is ToolbarAction =>
      isAction(entry) && entry.overflow !== "never" && entry.overflow !== "always"
  );
  const [tried, setTried] = useState(0);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const root = rootRef.current;
    if (!collapse || root === null || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(root.clientWidth));
    observer.observe(root);
    return () => observer.disconnect();
  }, [collapse]);

  const measureKey = `${width}|${size}|${items
    .map((entry) =>
      isAction(entry) ? `${entry.id}:${entry.label}:${entry.showLabel}` : `${entry.type}`
    )
    .join("|")}`;
  const measured = useRef(measureKey);
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!collapse || root === null) return;
    if (measured.current !== measureKey) {
      measured.current = measureKey;
      if (tried !== 0) {
        setTried(0);
        return;
      }
    }
    if (root.scrollWidth > root.clientWidth + 1 && tried < movable.length) setTried(tried + 1);
  }, [collapse, measureKey, movable.length, tried]);

  const count = collapse ? Math.min(tried, movable.length) : 0;
  const moved = new Set(movable.slice(movable.length - count).map((action) => action.id));
  const inMenu = (entry: ToolbarEntry): boolean =>
    isAction(entry) && (entry.overflow === "always" || moved.has(entry.id));
  const hasMore = items.some(inMenu);

  /** Whether something is still shown before and after a line, which has nothing to separate otherwise. */
  const showsLine = (index: number): boolean => {
    const shown = (entry: ToolbarEntry): boolean =>
      isAction(entry) ? !inMenu(entry) : entry.type === "custom";
    /* Reading back from the line, something has to be shown before the next line or spacer. */
    let at = index - 1;
    while (at >= 0) {
      const entry = items[at] as ToolbarEntry;
      if (shown(entry)) break;
      if (!isAction(entry)) return false;
      at -= 1;
    }
    return at >= 0 && items.slice(index + 1).some(shown);
  };

  const run = (action: ToolbarAction): void => {
    action.onSelect?.();
    onAction?.(action.id);
  };

  /* ---- One tab stop ----------------------------------------------------- */

  const stops = [
    ...items.filter((entry): entry is ToolbarAction => isAction(entry) && !inMenu(entry)),
    ...(hasMore ? [{ id: MORE }] : []),
  ].map((entry) => entry.id);
  const [lastUsed, setLastUsed] = useState<string | null>(null);
  const tabStop = lastUsed !== null && stops.includes(lastUsed) ? lastUsed : stops[0];
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const openRef = useRef<HTMLElement | null>(null);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement;
    /* A control of the caller's own keeps its keys. */
    const current = target.dataset["uirToolbarItem"];
    if (current === undefined) return;
    const nodes = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>("[data-uir-toolbar-item]")
    );
    const at = nodes.indexOf(target);
    const rtl = readDirection(event.currentTarget) === "rtl";
    let next: number;
    switch (event.key) {
      case "ArrowRight":
        next = at + (rtl ? -1 : 1);
        break;
      case "ArrowLeft":
        next = at + (rtl ? 1 : -1);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = nodes.length - 1;
        break;
      case "ArrowDown":
        if (target.getAttribute("aria-haspopup") !== "menu") return;
        event.preventDefault();
        target.click();
        return;
      default:
        return;
    }
    event.preventDefault();
    nodes[(next + nodes.length) % nodes.length]?.focus({ preventScroll: true });
  };

  const stopProps = (id: string) => ({
    "data-uir-toolbar-item": id,
    tabIndex: id === tabStop ? 0 : -1,
    onFocus: () => setLastUsed(id),
  });

  const renderAction = (action: ToolbarAction): ReactElement => {
    const off = disabled || action.disabled === true;
    const menu = action.items !== undefined;
    const open = openMenu === action.id && !off;
    const withText = action.showLabel === true || !isRenderable(action.icon);
    const pressed = action.pressed === true;
    const shared = {
      ...stopProps(action.id),
      variant: action.variant ?? (pressed ? "soft" : variant),
      tone: action.tone ?? (pressed && tone === "neutral" ? "primary" : tone),
      size,
      /* `aria-disabled` rather than `disabled`, so the arrow keys and a screen reader still find it. */
      "aria-disabled": off || undefined,
      "aria-pressed": action.pressed,
      "aria-haspopup": menu ? ("menu" as const) : undefined,
      "aria-expanded": menu ? open : undefined,
      className: cx("uir-toolbar__item", classNames?.item),
      onClick: (event: { currentTarget: EventTarget }) => {
        if (off) return;
        if (!menu) {
          run(action);
          return;
        }
        openRef.current = event.currentTarget as HTMLElement;
        setOpenMenu(open ? null : action.id);
      },
    };
    return (
      <span key={action.id} className="uir-toolbar__slot">
        {withText ? (
          <Button
            {...shared}
            startIcon={action.icon}
            endIcon={menu ? glyph("chevron-down") : undefined}
          >
            {action.label}
          </Button>
        ) : (
          <IconButton {...shared} aria-label={action.label} title={action.label}>
            {action.icon}
          </IconButton>
        )}
        {action.items === undefined ? null : (
          <Menu
            anchor={openRef}
            open={open}
            onOpenChange={(next) => {
              if (!next) setOpenMenu(null);
            }}
            items={action.items}
            onAction={onAction}
            label={action.label}
            className={classNames?.menu}
          />
        )}
      </span>
    );
  };

  const moreName = moreLabel ?? t("toolbar.more");
  const moreEntries = tidy(
    items.flatMap((entry): MenuEntry[] => {
      if (!isAction(entry)) return entry.type === "separator" ? [{ type: "separator" }] : [];
      return inMenu(entry) ? [toMenuEntry(entry, disabled)] : [];
    })
  );

  return (
    <div
      aria-label={label}
      {...rest}
      ref={composeRefs(rootRef, ref)}
      role="toolbar"
      className={cx("uir-toolbar", classNames?.root, className)}
      data-size={size}
      data-frame={frame}
      data-collapse={collapse ? "" : undefined}
      onKeyDown={handleKeyDown}
    >
      {items.map((entry, index) => {
        if (isAction(entry)) return inMenu(entry) ? null : renderAction(entry);
        const key = entry.id ?? `${entry.type}-${index}`;
        if (entry.type === "custom") {
          return (
            <div key={key} className={cx("uir-toolbar__custom", classNames?.custom)}>
              {entry.content}
            </div>
          );
        }
        if (entry.type === "spacer") {
          return (
            <span
              key={key}
              className={cx("uir-toolbar__spacer", classNames?.spacer)}
              aria-hidden="true"
            />
          );
        }
        return showsLine(index) ? (
          <span
            key={key}
            role="separator"
            aria-orientation="vertical"
            className={cx("uir-toolbar__separator", classNames?.separator)}
          />
        ) : null;
      })}
      {hasMore ? (
        <span className="uir-toolbar__slot">
          <IconButton
            {...stopProps(MORE)}
            variant={variant}
            tone={tone}
            size={size}
            aria-label={moreName}
            aria-haspopup="menu"
            aria-expanded={openMenu === MORE}
            className={cx("uir-toolbar__more", classNames?.more)}
            onClick={(event) => {
              openRef.current = event.currentTarget;
              setOpenMenu(openMenu === MORE ? null : MORE);
            }}
          >
            {glyph("more")}
          </IconButton>
          <Menu
            anchor={openRef}
            open={openMenu === MORE}
            onOpenChange={(next) => {
              if (!next) setOpenMenu(null);
            }}
            items={moreEntries}
            onAction={(id) => {
              const action = items.find((entry) => isAction(entry) && entry.id === id);
              if (action !== undefined && isAction(action)) run(action);
              else onAction?.(id);
            }}
            label={moreName}
            className={classNames?.menu}
          />
        </span>
      ) : null}
    </div>
  );
});
