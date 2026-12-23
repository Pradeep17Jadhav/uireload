/** What is above a table: its heading, the search, its menus, and what is selected and filtered. */

import type { ReactElement, ReactNode } from "react";
import { cx, glyph, isRenderable, type Translate } from "../../internal";
import type { PartClassNames } from "../../types";
import { Button } from "../button";
import { Chip } from "../chip";
import { IconButton } from "../icon-button";
import type { MenuEntry } from "../menu";
import { SearchField } from "../search-field";
import { Text, type TextProps } from "../text";
import { MenuButton } from "./menus";
import type { DataTablePart } from "./data-table.types";

export function TableToolbar({
  title,
  titleAs,
  titleId,
  description,
  actions,
  search,
  onSearch,
  sizeMenu,
  onExport,
  columnMenu,
  selection,
  classNames,
  t,
}: {
  title: ReactNode;
  titleAs: TextProps["as"];
  titleId: string;
  description: ReactNode;
  actions: ReactNode;
  /** `null` when the table has no search. */
  search: string | null;
  onSearch: (search: string) => void;
  sizeMenu: (() => readonly MenuEntry[]) | null;
  onExport: (() => void) | null;
  columnMenu: ReactNode;
  /** Takes the place of all of it while rows are selected. */
  selection: ReactNode;
  classNames: PartClassNames<DataTablePart> | undefined;
  t: Translate;
}): ReactElement | null {
  const hasTitle = isRenderable(title);
  const hasDescription = isRenderable(description);
  const isSelecting = isRenderable(selection);
  const hasControls =
    isRenderable(actions) ||
    search !== null ||
    sizeMenu !== null ||
    onExport !== null ||
    isRenderable(columnMenu);
  if (!hasTitle && !hasDescription && !hasControls && !isSelecting) return null;
  return (
    <div className={cx("uir-data-table__header", classNames?.header)}>
      {/* Hidden and not removed: the table takes its name from the title. */}
      <div
        className={cx("uir-data-table__heading", classNames?.heading)}
        hidden={isSelecting || !(hasTitle || hasDescription)}
      >
        {hasTitle ? (
          <Text
            as={titleAs}
            variant="h4"
            id={titleId}
            className={cx("uir-data-table__title", classNames?.title)}
          >
            {title}
          </Text>
        ) : null}
        {hasDescription ? (
          <Text
            as="div"
            tone="muted"
            className={cx("uir-data-table__description", classNames?.description)}
          >
            {description}
          </Text>
        ) : null}
      </div>
      {isSelecting ? (
        <div className={cx("uir-data-table__selection", classNames?.selection)}>{selection}</div>
      ) : hasControls ? (
        <div className={cx("uir-data-table__actions", classNames?.actions)}>
          {search === null ? null : (
            <SearchField
              size="sm"
              aria-label={t("dataTable.search")}
              placeholder={t("dataTable.search")}
              value={search}
              onValueChange={onSearch}
              className={cx("uir-data-table__search", classNames?.search)}
            />
          )}
          {actions}
          {sizeMenu === null ? null : (
            <MenuButton
              variant="outline"
              label={t("dataTable.rowSize")}
              icon={glyph("row-height")}
              items={sizeMenu}
            />
          )}
          {onExport === null ? null : (
            <IconButton
              size="sm"
              variant="outline"
              tone="neutral"
              aria-label={t("dataTable.export")}
              title={t("dataTable.export")}
              onClick={onExport}
            >
              {glyph("download")}
            </IconButton>
          )}
          {columnMenu}
        </div>
      ) : null}
    </div>
  );
}

export interface ActiveFilter {
  id: string;
  column: string;
  words: string;
}

/** The filters that are set, each with a button to remove it. */
export function ActiveFilters({
  filters,
  onRemove,
  onClear,
  className,
  t,
}: {
  filters: readonly ActiveFilter[];
  onRemove: (id: string) => void;
  onClear: () => void;
  className: string | undefined;
  t: Translate;
}): ReactElement {
  return (
    <div
      role="group"
      aria-label={t("dataTable.filters")}
      className={cx("uir-data-table__filters", className)}
    >
      {filters.map(({ id, column, words }) => (
        <Chip
          key={id}
          size="sm"
          intent="remove"
          tone="primary"
          removeLabel={t("dataTable.removeFilter", { column })}
          onRemove={() => onRemove(id)}
        >
          {t("dataTable.filterActive", { column, value: words })}
        </Chip>
      ))}
      <Button size="sm" variant="ghost" tone="neutral" onClick={onClear}>
        {t("dataTable.clearFilters")}
      </Button>
    </div>
  );
}
