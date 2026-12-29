/** The button in a heading that opens the filter of its column, and the filter itself. */

import { useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import {
  capitalize,
  cx,
  foldText,
  formatDate,
  fromISO,
  getTabbableElements,
  glyph,
  type Translate,
  numberFormat,
} from "../../internal";
import { Button } from "../button";
import { CheckboxGroup } from "../checkbox-group";
import { DateField } from "../date-field";
import { IconButton } from "../icon-button";
import { NumberField } from "../number-field";
import { Popover } from "../popover";
import { RadioGroup } from "../radio-group";
import { SearchField } from "../search-field";
import { Select } from "../select";
import { Textbox } from "../textbox";
import { isCondition, isRange, isSet, needsValue } from "./filter";
import type {
  DataTableColumn,
  DataTableFilterCondition,
  DataTableFilterOperator,
  DataTableFilterOption,
  DataTableFilterRange,
  DataTableFilterValue,
} from "./data-table.types";

/** More choices than this get a search. */
const MANY = 8;

interface FilterProps<Row> {
  column: DataTableColumn<Row>;
  name: string;
  value: DataTableFilterValue | undefined;
  onChange: (value: DataTableFilterValue | undefined) => void;
  options: readonly DataTableFilterOption[];
  t: Translate;
  locale: string | undefined;
}

function Choices<Row>({ name, value, onChange, options }: FilterProps<Row>): ReactElement {
  const [query, setQuery] = useState("");
  const chosen = Array.isArray(value) ? (value as readonly string[]) : [];
  const shown = options.filter((option) => foldText(option.label).includes(foldText(query.trim())));
  return (
    <>
      {options.length > MANY ? (
        <SearchField size="sm" fullWidth value={query} onValueChange={setQuery} />
      ) : null}
      <CheckboxGroup
        size="sm"
        aria-label={name}
        className="uir-data-table__choices"
        options={shown}
        value={chosen}
        onValueChange={(next) => {
          /* What the search hides stays chosen. */
          const hidden = chosen.filter((entry) => !shown.some((option) => option.value === entry));
          onChange([...hidden, ...next]);
        }}
      />
    </>
  );
}

const TEXT_OPERATORS: readonly DataTableFilterOperator[] = [
  "contains",
  "notContains",
  "equals",
  "startsWith",
  "endsWith",
  "empty",
  "notEmpty",
];

/** The ways to compare, over the field for what to compare with. */
function Operators<Row>(props: FilterProps<Row>): ReactElement {
  const { column, name, value, onChange, t } = props;
  const isText = column.filter === "text";
  const condition: DataTableFilterCondition | null =
    value !== undefined && isCondition(value)
      ? value
      : isText
        ? { operator: "contains", value: typeof value === "string" ? value : "" }
        : null;
  const operator = condition?.operator ?? "between";
  return (
    <>
      <Select
        size="sm"
        fullWidth
        aria-label={t("dataTable.operator", { column: name })}
        options={(isText ? TEXT_OPERATORS : (["between", "empty", "notEmpty"] as const)).map(
          (entry) => ({ value: entry, label: t(`dataTable.op${capitalize(entry)}`) })
        )}
        value={operator}
        onValueChange={(next) =>
          onChange(
            next === "between"
              ? undefined
              : { operator: next as DataTableFilterOperator, value: condition?.value ?? "" }
          )
        }
      />
      {condition === null ? (
        <Control {...props} column={{ ...column, filterOperators: false }} />
      ) : needsValue(condition.operator) ? (
        <Textbox
          size="sm"
          fullWidth
          aria-label={name}
          value={String(condition.value ?? "")}
          onValueChange={(next) => onChange({ operator: condition.operator, value: next })}
        />
      ) : null}
    </>
  );
}

function Control<Row>(props: FilterProps<Row>): ReactNode {
  const { column, name, value, onChange, t, locale } = props;
  if (column.renderFilter !== undefined) return column.renderFilter({ value, onChange });
  if (
    column.filterOperators === true &&
    (column.filter === "text" || column.filter === "number" || column.filter === "date")
  ) {
    return <Operators {...props} />;
  }
  const range: DataTableFilterRange =
    value !== undefined && isRange(value) ? value : { from: undefined, to: undefined };
  switch (column.filter) {
    case "select":
      return <Choices {...props} />;
    case "boolean":
      return (
        <RadioGroup
          size="sm"
          aria-label={name}
          options={[
            { value: "any", label: t("dataTable.any") },
            { value: "yes", label: t("dataTable.yes") },
            { value: "no", label: t("dataTable.no") },
          ]}
          value={typeof value === "boolean" ? (value ? "yes" : "no") : "any"}
          onValueChange={(next) => onChange(next === "any" ? undefined : next === "yes")}
        />
      );
    case "number":
      return (["from", "to"] as const).map((end) => (
        <NumberField
          key={end}
          size="sm"
          fullWidth
          controls="none"
          label={t(end === "from" ? "dataTable.from" : "dataTable.to")}
          locale={locale}
          value={typeof range[end] === "number" ? range[end] : null}
          onValueChange={(next) => onChange({ ...range, [end]: next ?? undefined })}
        />
      ));
    case "date":
      return (["from", "to"] as const).map((end) => (
        <DateField
          key={end}
          size="sm"
          fullWidth
          label={t(end === "from" ? "dataTable.from" : "dataTable.to")}
          locale={locale}
          {...(end === "from"
            ? { max: typeof range.to === "string" ? range.to : undefined }
            : { min: typeof range.from === "string" ? range.from : undefined })}
          value={typeof range[end] === "string" ? range[end] : null}
          onValueChange={(next) => onChange({ ...range, [end]: next ?? undefined })}
        />
      ));
    default:
      return (
        <Textbox
          size="sm"
          fullWidth
          label={t("dataTable.contains")}
          value={typeof value === "string" ? value : ""}
          onValueChange={onChange}
        />
      );
  }
}

/** Takes the cursor to the filter once it opens. The page behind it stays in view, so it is no modal. */
function FilterBody({ children }: { children: ReactNode }): ReactElement {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    getTabbableElements(ref.current)[0]?.focus({ preventScroll: true });
  }, []);
  return (
    <div ref={ref} className="uir-data-table__filter-body">
      {children}
    </div>
  );
}

export function ColumnFilter<Row>(props: FilterProps<Row>): ReactElement {
  const { name, value, onChange, t } = props;
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLButtonElement | null>(null);
  const active = isSet(value);
  return (
    <>
      <IconButton
        ref={anchor}
        size="sm"
        variant="ghost"
        tone={active ? "primary" : "neutral"}
        aria-label={t("dataTable.filterBy", { column: name })}
        title={t("dataTable.filterBy", { column: name })}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-pressed={active}
        className={cx("uir-data-table__filter-button")}
        data-active={active ? "" : undefined}
        onClick={() => setOpen(!open)}
      >
        {glyph("filter")}
      </IconButton>
      <Popover
        open={open}
        onOpenChange={setOpen}
        anchor={anchor}
        placement="bottom"
        align="start"
        label={t("dataTable.filterBy", { column: name })}
        className="uir-data-table__filter"
      >
        <FilterBody>
          <Control {...props} />
          <Button
            size="sm"
            variant="ghost"
            tone="neutral"
            disabled={!active}
            onClick={() => {
              onChange(undefined);
              setOpen(false);
            }}
          >
            {t("dataTable.clearFilter")}
          </Button>
        </FilterBody>
      </Popover>
    </>
  );
}

/** A filter in a few words: "Paid, Late", "5 – 10". */
export function wordsFor(
  value: DataTableFilterValue,
  options: readonly DataTableFilterOption[],
  t: Translate,
  locale: string | undefined
): string {
  if (typeof value === "string") return `“${value.trim()}”`;
  if (typeof value === "boolean") return t(value ? "dataTable.yes" : "dataTable.no");
  if (isCondition(value)) {
    const words = t(`dataTable.op${capitalize(value.operator)}`);
    return needsValue(value.operator) ? `${words} “${String(value.value).trim()}”` : words;
  }
  if (!isRange(value)) {
    const names = value.map(
      (entry) => options.find((option) => option.value === entry)?.label ?? entry
    );
    return names.length > 2
      ? `${names.slice(0, 2).join(", ")} +${names.length - 2}`
      : names.join(", ");
  }
  const write = (end: string | number): string => {
    if (typeof end === "number") return numberFormat(locale).format(end);
    const day = fromISO(end);
    return day === null ? end : formatDate(day, "D MMM YYYY", locale);
  };
  const { from, to } = value;
  if (from !== undefined && to !== undefined) return `${write(from)} – ${write(to)}`;
  return from !== undefined ? `≥ ${write(from)}` : to !== undefined ? `≤ ${write(to)}` : "";
}
