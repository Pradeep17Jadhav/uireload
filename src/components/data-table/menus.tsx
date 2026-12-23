/** The menus of a table: of a heading, of a row, and of the table itself. */

import { useRef, useState, type ReactElement, type ReactNode } from "react";
import { glyph, type Translate } from "../../internal";
import { IconButton } from "../icon-button";
import { Menu, type MenuEntry } from "../menu";
import { nameOfColumn, pinColumn, type Pin } from "./columns";
import type { DataTableColumn, DataTablePinnedColumns, DataTableSort } from "./data-table.types";

/** An icon button that opens a menu. */
export function MenuButton({
  label,
  icon,
  items,
  variant = "ghost",
  className,
}: {
  label: string;
  icon: ReactNode;
  items: () => readonly MenuEntry[];
  variant?: "ghost" | "outline";
  className?: string | undefined;
}): ReactElement {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLButtonElement | null>(null);
  return (
    <>
      <IconButton
        ref={anchor}
        size="sm"
        variant={variant}
        tone="neutral"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        className={className}
        onClick={() => setOpen(!open)}
      >
        {icon}
      </IconButton>
      {/* A long table has many of these, and a menu that is closed has nothing to do. */}
      {open ? (
        <Menu label={label} items={items()} anchor={anchor} open onOpenChange={setOpen} />
      ) : null}
    </>
  );
}

/** Everything that can be done with one column. */
export function headingItems<Row>({
  column,
  pin,
  pinned,
  sort,
  isGrouped,
  canHide,
  onSort,
  onPin,
  onGroup,
  onHide,
  t,
}: {
  column: DataTableColumn<Row>;
  pin: Pin | undefined;
  pinned: DataTablePinnedColumns;
  sort: DataTableSort | undefined;
  isGrouped: boolean;
  canHide: boolean;
  onSort: (direction: "asc" | "desc" | null) => void;
  onPin: (pinned: DataTablePinnedColumns) => void;
  onGroup: () => void;
  onHide: () => void;
  t: Translate;
}): MenuEntry[] {
  const name = nameOfColumn(column);
  const pinTo = (to: Pin | undefined, label: string): MenuEntry => ({
    id: `pin-${to ?? "none"}`,
    label,
    icon: glyph("pin-column", to === "end" ? "uir-data-table__mirror" : undefined),
    onSelect: () => onPin(pinColumn(pinned, column.id, to)),
  });
  const sections: MenuEntry[][] = [
    column.sortable === true
      ? [
          ...(["asc", "desc"] as const).map((direction) => ({
            id: direction,
            label: t(direction === "asc" ? "dataTable.sortAsc" : "dataTable.sortDesc"),
            icon: glyph("arrow-up", direction === "desc" ? "uir-data-table__upside" : undefined),
            disabled: sort?.direction === direction,
            onSelect: () => onSort(direction),
          })),
          ...(sort === undefined
            ? []
            : [
                {
                  id: "unsort",
                  label: t("dataTable.unsort"),
                  icon: glyph("close"),
                  onSelect: () => onSort(null),
                },
              ]),
        ]
      : [],
    column.pinnable === false
      ? []
      : [
          ...(pin === "start" ? [] : [pinTo("start", t("dataTable.pinStart"))]),
          ...(pin === "end" ? [] : [pinTo("end", t("dataTable.pinEnd"))]),
          ...(pin === undefined ? [] : [pinTo(undefined, t("dataTable.unpin"))]),
        ],
    [
      ...(column.groupable === true
        ? [
            {
              id: "group",
              label: t(isGrouped ? "dataTable.ungroup" : "dataTable.group", { column: name }),
              icon: glyph("row-group"),
              onSelect: onGroup,
            },
          ]
        : []),
      ...(canHide
        ? [
            {
              id: "hide",
              label: t("dataTable.hideColumn"),
              icon: glyph("eye-off"),
              onSelect: onHide,
            },
          ]
        : []),
    ],
  ];
  return sections
    .filter((section) => section.length > 0)
    .flatMap((section, index) =>
      index === 0 ? section : [{ type: "separator" as const, id: `line-${index}` }, ...section]
    );
}
