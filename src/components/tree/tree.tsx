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
import {
  composeRefs,
  cx,
  glyph,
  idPart,
  isRenderable,
  readDirection,
  translator,
  useControllableState,
  useDefaultProps,
  useSafeId,
} from "../../internal";
import { Spinner } from "../spinner";
import { checkStates, flatten, isParent, toggleChecked } from "./selection";
import type { TreeItem, TreeProps } from "./tree.types";

/** How long letters typed one after another count as one word. */
const TYPING_PAUSE = 500;

const NONE: readonly string[] = [];

/** Whether a press was on a control in `endContent`, which is not a press on the row. */
const isControl = (target: EventTarget): boolean =>
  target instanceof Element && target.closest("a, button, input, select, textarea, label") !== null;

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
    expandOnClick = false,
    guides = false,
    tone = "primary",
    size = "md",
    empty,
    messages,
    classNames,
    className,
    onKeyDown,
    ...rest
  } = useDefaultProps("Tree", inProps);
  const t = translator(messages);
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
    const active = rootRef.current?.ownerDocument.activeElement;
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

  const typed = useRef("");
  const typedTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(typedTimer.current), []);
  const find = (key: string, from: number): void => {
    clearTimeout(typedTimer.current);
    typed.current += key.toLowerCase();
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
      return text.trim().toLowerCase().startsWith(query);
    });
    focusRow(match?.item.id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const node = event.target as HTMLElement;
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
      aria-multiselectable={multiple || undefined}
      className={cx("uir-tree", classNames?.root, className)}
      data-size={size}
      data-tone={tone}
      data-guides={guides ? "" : undefined}
      data-selection-mode={selectionMode}
      onKeyDown={handleKeyDown}
    >
      {renderItems(items, 1, false)}
    </ul>
  );
});
