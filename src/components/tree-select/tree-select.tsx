/** TreeSelect: a field that opens a tree to choose from. Built on `Tree` and `Popover`. */

import {
  forwardRef,
  useMemo,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useAnnounce } from "../../internal/use-announce";
import {
  foldText,
  markText,
  PickField,
  useControllableState,
  useDefaultProps,
  useTranslator,
} from "../../internal";
import { Checkbox } from "../checkbox";
import { Popover } from "../popover";
import { Tree, type TreeItem } from "../tree";
import { checkStates, flatten, isParent } from "../../internal/tree-selection";
import type { TreeSelectProps } from "./tree-select.types";
import { filterTree, mergeChosen, parentIds, pathTo, reported } from "./tree-values";

const NONE: readonly string[] = [];

const textOf = (item: TreeItem): string => (typeof item.label === "string" ? item.label : item.id);

/** Marks what was searched for in the labels that are text. */
function marked(items: readonly TreeItem[], query: string): TreeItem[] {
  return items.map((item) => ({
    ...item,
    label: typeof item.label === "string" ? markText(item.label, query) : item.label,
    ...(item.items === undefined ? {} : { items: marked(item.items, query) }),
  }));
}

/**
 * A dropdown whose options are inside one another, such as departments, folders or categories.
 *
 * **Use when** the options form a tree and there is no room to show it on the page.
 *
 * **Use instead:** `Select` or `MultiCombobox` for a flat list, `CascadeSelect` for a fixed number of
 * steps such as country, state and city, `Tree` when there is room.
 *
 * **Note:** `value` is always a list of ids, with one at most without `multiple`. To load items when they
 * are opened, give them `hasItems` and listen to `onExpandedChange`.
 *
 * @example
 * ```tsx
 * import { TreeSelect } from "uireload/components/tree-select";
 *
 * <TreeSelect
 *   label="Departments"
 *   multiple
 *   items={[
 *     {
 *       id: "engineering",
 *       label: "Engineering",
 *       items: [
 *         { id: "web", label: "Web" },
 *         { id: "mobile", label: "Mobile" },
 *       ],
 *     },
 *     { id: "design", label: "Design" },
 *   ]}
 *   defaultValue={["web"]}
 * />;
 * ```
 */
export const TreeSelect = forwardRef<HTMLButtonElement, TreeSelectProps>(
  function TreeSelect(inProps, ref) {
    const {
      items,
      value: valueProp,
      defaultValue = NONE,
      onValueChange,
      multiple = false,
      cascade = true,
      valueItems = "top",
      parentsSelectable = true,
      searchable = true,
      getItemText = textOf,
      showPath = false,
      separator = " / ",
      maxVisibleChips,
      renderChip,
      showSelectAll = false,
      closeOnSelect = !multiple,
      expanded: expandedProp,
      defaultExpanded,
      onExpandedChange,
      guides = false,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      placeholder,
      tone = "primary",
      size = "md",
      messages,
      ...rest
    } = useDefaultProps("TreeSelect", inProps);
    const t = useTranslator(messages);
    const announce = useAnnounce();

    const [value, setValue, resetValue] = useControllableState<readonly string[]>({
      value: valueProp,
      defaultValue,
      onChange: (next) => onValueChange?.([...next]),
    });
    const [open, setOpen] = useControllableState<boolean>({
      value: openProp,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });
    const [query, setQuery] = useState("");
    const [wasOpen, setWasOpen] = useState(open);
    if (open !== wasOpen) {
      setWasOpen(open);
      if (!open) setQuery("");
    }
    const groups = multiple && cascade;

    /* The items around the chosen ones are open, so that the choice is in sight. */
    const [openIds, setOpenIds] = useControllableState<readonly string[]>({
      value: expandedProp,
      defaultValue:
        defaultExpanded === "all"
          ? parentIds(items)
          : (defaultExpanded ?? [
              ...new Set(
                value.flatMap((id) => (pathTo(items, id) ?? []).slice(0, -1).map((item) => item.id))
              ),
            ]),
      onChange: (next) => onExpandedChange?.([...next]),
    });

    const needle = foldText(query.trim());
    const shown = useMemo(
      () =>
        needle === ""
          ? items
          : filterTree(items, (item) => foldText(getItemText(item)).includes(needle)),
      [getItemText, items, needle]
    );
    /* While searching, everything that was found is open, apart from what is closed by hand. */
    const [closedBySearch, setClosedBySearch] = useState<{
      needle: string;
      ids: readonly string[];
    }>({
      needle: "",
      ids: NONE,
    });
    const closed = closedBySearch.needle === needle ? closedBySearch.ids : NONE;
    const found = useMemo(() => (needle === "" ? NONE : parentIds(shown)), [needle, shown]);
    const drawn = useMemo(
      () => (needle === "" ? shown : marked(shown, query)),
      [needle, query, shown]
    );

    const change = (next: readonly string[]): void => {
      const clean = groups
        ? reported(items, next, valueItems)
        : multiple
          ? /* In the order of the tree, however they were pressed. */
            reportedFlat(items, next)
          : next.slice(0, 1);
      if (clean.length === value.length && clean.every((id, at) => id === value[at])) return;
      setValue(clean);
      if (multiple) announce(t("multiCombobox.count", { count: clean.length }));
    };

    const labelOf = (id: string): string => {
      const path = pathTo(items, id);
      if (path === null) return id;
      return showPath
        ? path.map(getItemText).join(separator)
        : getItemText(path.at(-1) as TreeItem);
    };
    const drawnValue = (id: string): ReactNode => {
      const path = pathTo(items, id);
      const item = path?.at(-1);
      if (renderChip !== undefined) return renderChip(id, item);
      return item === undefined || showPath ? labelOf(id) : item.label;
    };

    const pick = (next: readonly string[]): void => {
      if (multiple) {
        change(needle === "" ? next : mergeChosen(items, shown, value, next, cascade));
        if (closeOnSelect) setOpen(false);
        return;
      }
      const item = pathTo(items, next[0] ?? "")?.at(-1);
      if (item === undefined || (!parentsSelectable && isParent(item))) return;
      change(next);
      if (closeOnSelect) setOpen(false);
    };

    /** The tree reports no change when the chosen one is pressed again, and that is an answer too. */
    const keepChosen = (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>): void => {
      if (multiple || !closeOnSelect || ("key" in event && !["Enter", " "].includes(event.key))) {
        return;
      }
      const row = (event.target as Element).closest<HTMLElement>('[role="treeitem"]');
      if (row === null || row.dataset["treeId"] !== value[0]) return;
      event.preventDefault();
      setOpen(false);
    };

    /* ---- Everything at once --------------------------------------------------- */

    const free = useMemo(
      () => flatten(shown).filter(({ item }) => item.disabled !== true && !isParent(item)),
      [shown]
    );
    const states = useMemo(
      () => checkStates(items, new Set(value), groups),
      [groups, items, value]
    );
    const on = free.filter(({ item }) => states.get(item.id) === true).length;
    const allOn = free.length > 0 && on === free.length;
    const toggleAll = (): void => {
      const ids = free.map(({ item }) => item.id);
      const rest = (groups ? reported(items, value, "leaves") : value).filter(
        (id) => !ids.includes(id)
      );
      change(allOn ? rest : [...rest, ...ids]);
    };

    const words = value.map(labelOf);
    return (
      <PickField
        {...rest}
        base="uir-tree-select"
        t={t}
        triggerRef={ref}
        tone={tone}
        size={size}
        placeholder={placeholder ?? t("select.placeholder")}
        open={open}
        onOpenChange={setOpen}
        text={words.join(", ")}
        shown={value[0] === undefined ? undefined : drawnValue(value[0])}
        chips={
          multiple
            ? value.map((id) => ({
                key: id,
                label: drawnValue(id),
                onRemove: () => change(value.filter((other) => other !== id)),
              }))
            : undefined
        }
        maxVisibleChips={maxVisibleChips}
        onClear={() => change(NONE)}
        onRemoveLast={multiple ? () => change(value.slice(0, -1)) : undefined}
        onReset={resetValue}
        values={value}
        search={searchable ? { text: query, onChange: setQuery } : undefined}
        findOption={(panel) => panel.querySelector('[role="treeitem"][tabindex="0"]')}
        onSearchEnter={() => {
          /* The first one that was searched for, not the folder around it. */
          const first = flatten(shown).find(
            ({ item }) =>
              foldText(getItemText(item)).includes(needle) &&
              item.disabled !== true &&
              (multiple || parentsSelectable || !isParent(item))
          )?.item.id;
          if (needle === "" || first === undefined) return;
          if (!multiple) pick([first]);
          else if (states.get(first) === true) change(without(items, value, first, groups));
          else change([...value, first]);
        }}
        panel={
          items.length === 0 || shown.length === 0 ? null : (
            <>
              {multiple && showSelectAll ? (
                <Checkbox
                  className="uir-tree-select__all"
                  size="sm"
                  tone={tone}
                  label={t("multiCombobox.selectAll")}
                  checked={allOn}
                  indeterminate={on > 0 && !allOn}
                  onChange={toggleAll}
                />
              ) : null}
              <Tree
                items={drawn}
                label={typeof rest.label === "string" ? rest.label : t("select.placeholder")}
                selectionMode={multiple ? "multiple" : "single"}
                cascade={cascade}
                selected={value}
                onSelectedChange={pick}
                onClick={keepChosen}
                onKeyDown={keepChosen}
                expanded={needle === "" ? openIds : found.filter((id) => !closed.includes(id))}
                onExpandedChange={(next) => {
                  if (needle === "") setOpenIds(next);
                  else setClosedBySearch({ needle, ids: found.filter((id) => !next.includes(id)) });
                }}
                expandOnClick={!multiple && !parentsSelectable}
                guides={guides}
                tone={tone}
                size={size}
                messages={messages}
              />
            </>
          )
        }
        surface={(props) => (
          <Popover {...props} placement="bottom" align="stretch" offset={4} autoFocus={false} />
        )}
      />
    );
  }
);

/** The chosen ids in the order of the tree, each once. Unknown ones come first. */
function reportedFlat(items: readonly TreeItem[], chosen: readonly string[]): string[] {
  const order = flatten(items).map(({ item }) => item.id);
  const wanted = new Set(chosen);
  return [
    ...[...wanted].filter((id) => !order.includes(id)),
    ...order.filter((id) => wanted.has(id)),
  ];
}

/** The choice without one item, and without what is in it when it stands for that. */
function without(
  items: readonly TreeItem[],
  chosen: readonly string[],
  id: string,
  groups: boolean
): string[] {
  if (!groups) return chosen.filter((other) => other !== id);
  const target = pathTo(items, id)?.at(-1);
  const inside = new Set(
    target === undefined ? [id] : flatten([target]).map(({ item }) => item.id)
  );
  return reported(items, chosen, "leaves").filter((other) => !inside.has(other));
}
