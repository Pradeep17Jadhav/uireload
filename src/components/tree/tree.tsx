/**
 * Tree: nested items that open, close and can be selected.
 *
 * Focus sits on the `treeitem` itself, one at a time. The arrow and the box in a row are drawn for the
 * pointer only: the same things are done with the arrow keys and Space, as the pattern asks.
 */

import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type Ref,
} from "react";
import { activeElementOf, isElement } from "../../internal/dom";
import {
  composeRefs,
  cx,
  foldText,
  glyph,
  idPart,
  isRenderable,
  readDirection,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useSafeId,
  composeHandlers,
  isScroll,
  useDrag,
  useRefocus,
  type DropPlace,
} from "../../internal";
import { Spinner } from "../spinner";
import { checkStates, flatten, isParent, toggleChecked } from "../../internal/tree-selection";
import { useAnnounce } from "../../internal/use-announce";
import { placeOf } from "./move";
import type { TreeItem, TreeProps, TreeMove } from "./tree.types";

/** How long letters typed one after another count as one word. */
const TYPING_PAUSE = 500;

const NONE: readonly string[] = [];

/** Whether a press was on a control in `endContent`, which is not a press on the row. */
const isControl = (target: EventTarget): boolean =>
  isElement(target) && target.closest("a, button, input, select, textarea, label") !== null;

/**
 * Nested items that expand, for folders, categories and organisations.
 *
 * **Use when** people browse a hierarchy and pick one or more items from it.
 *
 * **Use instead:** `SideNav` for the pages of an app, `Accordion` for sections of text, `Menu` with
 * submenus for actions.
 *
 * **Note:** items are data, nested through `items`. To load on demand, set `hasItems`, listen to
 * `onExpandedChange` and set `loading` on the way.
 *
 * @example
 * ```tsx
 * import { Tree } from "uireload/components/tree";
 *
 * <Tree
 *   label="Folders"
 *   defaultExpanded={["work"]}
 *   items={[
 *     { id: "work", label: "Work", items: [{ id: "invoices", label: "Invoices" }] },
 *     { id: "home", label: "Home" },
 *   ]}
 *   onSelectedChange={(ids) => console.log(ids)}
 * />;
 * ```
 */
export const Tree = forwardRef<HTMLUListElement, TreeProps>(function Tree(inProps, ref) {
  const {
    items,
    label,
    expanded: expandedProp,
    defaultExpanded = NONE,
    onExpandedChange,
    selectionMode = "single",
    selected: selectedProp,
    defaultSelected = NONE,
    onSelectedChange,
    cascade = true,
    onItemAction,
    onItemMove,
    canMoveItem,
    dragHandle = false,
    expandOnClick = false,
    guides = false,
    tone = "primary",
    size = "md",
    empty,
    messages,
    classNames,
    className,
    onKeyDown,
    onPointerDown,
    ...rest
  } = useDefaultProps("Tree", inProps);
  const t = useTranslator(messages);
  const announce = useAnnounce();
  const baseId = useSafeId("uir-tree");
  const rootRef = useRef<HTMLUListElement>(null);

  const [expandedIds, setExpanded] = useControllableState<readonly string[]>({
    value: expandedProp,
    defaultValue: defaultExpanded,
    onChange: (next) => onExpandedChange?.([...next]),
  });
  const [selectedIds, setSelected] = useControllableState<readonly string[]>({
    value: selectedProp,
    defaultValue: defaultSelected,
    onChange: (next) => onSelectedChange?.([...next]),
  });
  const expanded = useMemo(() => new Set(expandedIds), [expandedIds]);
  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);
  const multiple = selectionMode === "multiple";
  const states = useMemo(
    () => checkStates(items, selected, multiple && cascade),
    [cascade, items, multiple, selected]
  );

  const rows = flatten(items, expanded);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  /* One row is always in the tab order: the last one used, or the first selected, or the first. */
  const tabStop =
    rows.find(({ item }) => item.id === focusedId) ??
    rows.find(({ item }) => states.get(item.id) === true) ??
    rows[0];

  const nodeOf = (id: string): HTMLElement | undefined =>
    Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? []).find(
      (node) => node.dataset["treeId"] === id
    );
  const focusRow = (id: string | undefined): void => {
    if (id !== undefined) nodeOf(id)?.focus();
  };

  const setOpen = (ids: readonly string[], open: boolean): void => {
    const change = ids.filter((id) => expanded.has(id) !== open);
    if (change.length === 0) return;
    if (open) {
      setExpanded([...expandedIds, ...change]);
      return;
    }
    /* Focus inside a branch that closes would be lost with it. */
    const active = activeElementOf(rootRef.current);
    for (const id of change) {
      const node = nodeOf(id);
      if (node !== undefined && node !== active && node.contains(active ?? null)) node.focus();
    }
    setExpanded(expandedIds.filter((id) => !change.includes(id)));
  };
  const toggleOpen = (item: TreeItem): void => {
    if (isParent(item) && item.disabled !== true) setOpen([item.id], !expanded.has(item.id));
  };

  const select = (item: TreeItem): void => {
    if (item.disabled === true || selectionMode === "none") return;
    if (multiple) {
      setSelected(toggleChecked(items, selected, item, cascade));
    } else if (selectedIds.length !== 1 || selectedIds[0] !== item.id) {
      setSelected([item.id]);
    }
  };

  /* ---- Moving items ------------------------------------------------------ */

  const allowed = (move: TreeMove): boolean => {
    const from = placeOf(items, move.id);
    if (from === undefined || onItemMove === undefined) return false;
    if (from.parentId === move.parentId && from.index === move.index) return false;
    /* An item cannot go into itself, or into anything that is in it. */
    if (move.parentId !== null && placeOf([from.item], move.parentId) !== undefined) return false;
    return canMoveItem?.(move) ?? true;
  };
  const refocus = useRefocus(nodeOf);
  const moveItem = (move: TreeMove): void => {
    if (!allowed(move)) return;
    const name = nodeOf(move.id)?.querySelector(".uir-tree__label")?.textContent ?? move.id;
    const target = move.parentId === null ? undefined : placeOf(items, move.parentId)?.item;
    const others = (move.parentId === null ? items : (target?.items ?? [])).filter(
      (item) => item.id !== move.id
    );
    /* Into a closed item it would be out of sight, and the focus with it. */
    if (move.parentId !== null) setOpen([move.parentId], true);
    refocus(move.id);
    onItemMove?.(move);
    announce(
      t("reorder.moved", { item: name, position: move.index + 1, total: others.length + 1 })
    );
  };
  /** Where Alt and an arrow key take an item. */
  const keyMove = (id: string, key: string, rtl: boolean): TreeMove | undefined => {
    const from = placeOf(items, id);
    if (from === undefined) return undefined;
    const { siblings, index, parentId } = from;
    if (key === "ArrowUp" && index > 0) return { id, parentId, index: index - 1 };
    if (key === "ArrowDown" && index < siblings.length - 1) {
      return { id, parentId, index: index + 1 };
    }
    if (key === (rtl ? "ArrowLeft" : "ArrowRight")) {
      const before = siblings[index - 1];
      if (before === undefined) return undefined;
      return { id, parentId: before.id, index: before.items?.length ?? 0 };
    }
    if (key === (rtl ? "ArrowRight" : "ArrowLeft") && parentId !== null) {
      const parent = placeOf(items, parentId);
      if (parent !== undefined) return { id, parentId: parent.parentId, index: parent.index + 1 };
    }
    return undefined;
  };
  const dropMove = (id: string, overId: string, place: DropPlace): TreeMove | undefined => {
    const over = placeOf(items, overId);
    const from = placeOf(items, id);
    if (over === undefined || from === undefined || id === overId) return undefined;
    if (place === "inside") {
      const count = (over.item.items ?? []).filter((item) => item.id !== id).length;
      return { id, parentId: overId, index: count };
    }
    const index = over.siblings.filter((item) => item.id !== id).indexOf(over.item);
    return { id, parentId: over.parentId, index: place === "before" ? index : index + 1 };
  };
  const startDrag = useDrag<string>({
    start: (event) => {
      if (onItemMove === undefined || isScroll(event, "[data-uir-handle]")) return null;
      if (!isElement(event.target)) return null;
      const row = event.target.closest(".uir-tree__row");
      const node = row?.parentElement;
      const id = node?.dataset["treeId"];
      if (id === undefined || node == null || isControl(event.target)) return null;
      return placeOf(items, id)?.item.disabled === true ? null : { element: node, data: id };
    },
    over: (id, event) => {
      const rowsHere = rootRef.current?.querySelectorAll<HTMLElement>(".uir-tree__row") ?? [];
      const element = Array.from(rowsHere).find((node) => {
        const box = node.getBoundingClientRect();
        return event.clientY >= box.top && event.clientY < box.bottom;
      });
      const overId = element?.parentElement?.dataset["treeId"];
      if (element === undefined || overId === undefined) return null;
      const box = element.getBoundingClientRect();
      const at = (event.clientY - box.top) / box.height;
      /* The middle of a row is the item itself, and its edges are the gaps around it. */
      const place = at < 0.25 ? "before" : at > 0.75 ? "after" : "inside";
      const move = dropMove(id, overId, place);
      return move !== undefined && allowed(move) ? { element, place } : null;
    },
    drop: (id, element, place) => {
      const overId = element.parentElement?.dataset["treeId"];
      const move = overId === undefined ? undefined : dropMove(id, overId, place);
      if (move !== undefined) moveItem(move);
    },
  });

  const typed = useRef("");
  const typedTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(typedTimer.current), []);
  const find = (key: string, from: number): void => {
    clearTimeout(typedTimer.current);
    typed.current += foldText(key);
    typedTimer.current = setTimeout(() => {
      typed.current = "";
    }, TYPING_PAUSE);
    const again = [...typed.current].every((letter) => letter === typed.current[0]);
    const query = again ? (typed.current[0] ?? "") : typed.current;
    /* One letter moves on to the next match. More letters may still fit the row they found. */
    const start = again ? from + 1 : from;
    const order = [...rows.slice(start), ...rows.slice(0, start)];
    const match = order.find(({ item }) => {
      const text = nodeOf(item.id)?.querySelector(".uir-tree__label")?.textContent ?? "";
      return foldText(text.trim()).startsWith(query);
    });
    focusRow(match?.item.id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.ctrlKey || event.metaKey) return;
    const node = event.target as HTMLElement;
    if (event.altKey) {
      const id = node.dataset["treeId"];
      if (onItemMove === undefined || id === undefined || !event.key.startsWith("Arrow")) return;
      /* Also when it cannot go further: Alt and a left arrow would leave the page. */
      event.preventDefault();
      const disabled = placeOf(items, id)?.item.disabled === true;
      const move = keyMove(id, event.key, readDirection(event.currentTarget) === "rtl");
      if (move !== undefined && !disabled) moveItem(move);
      return;
    }
    /* A control in `endContent` keeps its own keys. */
    if (node.getAttribute("role") !== "treeitem") return;
    const at = rows.findIndex(({ item }) => item.id === node.dataset["treeId"]);
    const row = rows[at];
    if (row === undefined) return;
    const { item } = row;
    const open = expanded.has(item.id);
    const rtl = readDirection(event.currentTarget) === "rtl";

    switch (event.key) {
      case "ArrowDown":
        focusRow(rows[at + 1]?.item.id);
        break;
      case "ArrowUp":
        focusRow(rows[at - 1]?.item.id);
        break;
      case "Home":
        focusRow(rows[0]?.item.id);
        break;
      case "End":
        focusRow(rows.at(-1)?.item.id);
        break;
      case "ArrowLeft":
      case "ArrowRight":
        if ((event.key === "ArrowRight") !== rtl) {
          if (isParent(item) && !open) toggleOpen(item);
          else if (rows[at + 1]?.parent === item.id) focusRow(rows[at + 1]?.item.id);
        } else if (isParent(item) && open && item.disabled !== true) toggleOpen(item);
        else focusRow(row.parent ?? undefined);
        break;
      case "*": {
        const siblings = rows.filter((other) => other.parent === row.parent);
        setOpen(
          siblings
            .filter((other) => isParent(other.item) && other.item.disabled !== true)
            .map((other) => other.item.id),
          true
        );
        break;
      }
      case "Enter":
        if (item.disabled === true) break;
        if (!multiple) select(item);
        if (onItemAction === undefined) toggleOpen(item);
        else onItemAction(item.id);
        break;
      case " ":
        select(item);
        break;
      default:
        if (event.key.length !== 1) return;
        find(event.key, at);
    }
    event.preventDefault();
  };

  const renderItems = (
    list: readonly TreeItem[],
    level: number,
    parentDisabled: boolean
  ): ReactElement[] =>
    list.map((item) => {
      const parent = isParent(item);
      const open = parent && expanded.has(item.id);
      const state = states.get(item.id) ?? false;
      const disabled = item.disabled === true || parentDisabled;
      const icon = open && isRenderable(item.expandedIcon) ? item.expandedIcon : item.icon;
      const labelId = `${baseId}-${idPart(item.id)}`;

      return (
        <li
          key={item.id}
          role="treeitem"
          aria-labelledby={labelId}
          aria-level={level}
          aria-expanded={parent ? open : undefined}
          aria-selected={selectionMode === "single" ? state === true : undefined}
          aria-checked={multiple ? state : undefined}
          aria-disabled={disabled || undefined}
          aria-busy={item.loading === true || undefined}
          tabIndex={item.id === tabStop?.item.id ? 0 : -1}
          className={cx("uir-tree__item", classNames?.item)}
          data-tree-id={item.id}
          onFocus={(event) => {
            if (event.target === event.currentTarget) setFocusedId(item.id);
          }}
        >
          <div
            className={cx("uir-tree__row", classNames?.row)}
            data-selected={selectionMode === "single" && state === true ? "" : undefined}
            data-disabled={disabled ? "" : undefined}
            onClick={(event: MouseEvent<HTMLElement>) => {
              if (event.defaultPrevented || isControl(event.target)) return;
              (event.currentTarget.parentElement as HTMLElement).focus({ preventScroll: true });
              if (disabled) return;
              select(item);
              if (expandOnClick) toggleOpen(item);
            }}
            onDoubleClick={(event) => {
              if (disabled || isControl(event.target)) return;
              if (onItemAction !== undefined) onItemAction(item.id);
              else if (!expandOnClick) toggleOpen(item);
            }}
          >
            {onItemMove !== undefined && dragHandle ? (
              /* For a finger. A mouse drags the whole row, and the keyboard has Alt with an arrow key. */
              <span
                className={cx("uir-tree__handle", classNames?.handle)}
                aria-hidden="true"
                data-uir-handle={disabled ? undefined : ""}
              >
                {disabled ? null : glyph("grip")}
              </span>
            ) : null}
            <span
              className={cx("uir-tree__toggle", classNames?.toggle)}
              aria-hidden="true"
              data-open={open ? "" : undefined}
              onClick={(event) => {
                if (!parent) return;
                event.stopPropagation();
                nodeOf(item.id)?.focus({ preventScroll: true });
                toggleOpen(item);
              }}
              onDoubleClick={(event) => {
                if (parent) event.stopPropagation();
              }}
            >
              {parent ? glyph("chevron-end") : null}
            </span>
            {multiple ? (
              <span
                className={cx("uir-tree__checkbox", classNames?.checkbox)}
                aria-hidden="true"
                data-state={state === "mixed" ? "mixed" : state ? "checked" : "unchecked"}
              >
                {state === false ? null : glyph(state === "mixed" ? "minus" : "check")}
              </span>
            ) : null}
            {isRenderable(icon) ? (
              <span className={cx("uir-tree__icon", classNames?.icon)} aria-hidden="true">
                {icon}
              </span>
            ) : null}
            <span id={labelId} className={cx("uir-tree__label", classNames?.label)}>
              {item.label}
            </span>
            {isRenderable(item.endContent) ? (
              <span className={cx("uir-tree__end-content", classNames?.["end-content"])}>
                {item.endContent}
              </span>
            ) : null}
          </div>
          {open ? (
            item.items !== undefined && item.items.length > 0 ? (
              <ul role="group" className={cx("uir-tree__group", classNames?.group)}>
                {renderItems(item.items, level + 1, disabled)}
              </ul>
            ) : item.loading === true ? (
              <div className={cx("uir-tree__loading", classNames?.loading)}>
                <Spinner size="sm" tone="inherit" aria-hidden="true" />
                {t("common.loading")}
              </div>
            ) : null
          ) : null}
        </li>
      );
    });

  const name = label ?? rest["aria-label"];
  if (items.length === 0) {
    return isRenderable(empty) ? (
      <div
        {...(rest as HTMLAttributes<HTMLDivElement>)}
        ref={ref as Ref<HTMLDivElement>}
        className={cx("uir-tree", classNames?.root, className)}
        data-size={size}
        data-empty=""
      >
        {empty}
      </div>
    ) : null;
  }

  return (
    <ul
      {...rest}
      ref={composeRefs(rootRef, ref)}
      role="tree"
      aria-label={name}
      aria-describedby={
        rest["aria-describedby"] ?? (onItemMove === undefined ? undefined : `${baseId}-help`)
      }
      aria-multiselectable={multiple || undefined}
      className={cx("uir-tree", classNames?.root, className)}
      data-size={size}
      data-tone={tone}
      data-guides={guides ? "" : undefined}
      data-selection-mode={selectionMode}
      onKeyDown={handleKeyDown}
      onPointerDown={composeHandlers(startDrag, onPointerDown)}
    >
      {renderItems(items, 1, false)}
      {onItemMove === undefined ? null : (
        <li id={`${baseId}-help`} role="none" hidden>
          {t("reorder.help")}
        </li>
      )}
    </ul>
  );
});
