/** The line under a table: rows per page, which rows these are, and the pages. */

import type { ReactElement } from "react";
import { cx, type Translate, numberFormat } from "../../internal";
import type { Messages } from "../../i18n";
import type { PartClassNames } from "../../types";
import { Pagination, type PaginationProps } from "../pagination";
import { Select } from "../select";
import { Text } from "../text";
import type { DataTablePart } from "./data-table.types";

export function TablePages({
  id,
  page,
  pageCount,
  pageSize,
  pageSizeOptions,
  total,
  onPage,
  onPageSize,
  paginationProps,
  classNames,
  messages,
  locale,
  t,
}: {
  id: string;
  page: number;
  pageCount: number;
  pageSize: number;
  pageSizeOptions: readonly number[] | undefined;
  total: number;
  onPage: (page: number) => void;
  onPageSize: (pageSize: number) => void;
  paginationProps: Partial<PaginationProps> | undefined;
  classNames: PartClassNames<DataTablePart> | undefined;
  messages: Messages | undefined;
  locale: string | undefined;
  t: Translate;
}): ReactElement {
  const from = page * pageSize + 1;
  const to = Math.min(total, (page + 1) * pageSize);
  return (
    <div className={cx("uir-data-table__footer", classNames?.footer)}>
      {pageSizeOptions !== undefined && pageSizeOptions.length > 0 ? (
        <div className={cx("uir-data-table__page-size", classNames?.["page-size"])}>
          <Text as="span" id={`${id}-page-size`} className="uir-data-table__footer-text">
            {t("dataTable.rowsPerPage")}
          </Text>
          <Select
            size="sm"
            aria-label={t("dataTable.rowsPerPage")}
            /* The current size is always a choice, or the list would show none as chosen. */
            options={(pageSizeOptions.includes(pageSize)
              ? pageSizeOptions
              : [...pageSizeOptions, pageSize].sort((a, b) => a - b)
            ).map((option) => ({
              value: String(option),
              label: String(option),
            }))}
            value={String(pageSize)}
            onValueChange={(next) => {
              const nextSize = Number(next);
              onPageSize(nextSize);
              /* Stays on the row that was at the top. */
              onPage(nextSize > 0 ? Math.floor((page * pageSize) / nextSize) : 0);
            }}
          />
        </div>
      ) : null}
      <Text
        as="span"
        className={cx("uir-data-table__footer-text", "uir-data-table__range", classNames?.range)}
      >
        {t("dataTable.range", {
          from: numberFormat(locale).format(from),
          to: numberFormat(locale).format(to),
          total: numberFormat(locale).format(total),
        })}
      </Text>
      <Pagination
        messages={messages}
        aria-label={t("dataTable.pages")}
        size="sm"
        {...paginationProps}
        page={page}
        pageCount={pageCount}
        onPageChange={onPage}
        className={cx("uir-data-table__pagination", classNames?.pagination)}
      />
    </div>
  );
}
