/** The field that takes the place of a cell while it is edited. */

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { isInput } from "../../internal/dom";
import { getTabbableElements, type Translate } from "../../internal";
import { DateField } from "../date-field";
import { NumberField } from "../number-field";
import { Select } from "../select";
import { Textbox } from "../textbox";
import { dayOf } from "./filter";
import type { DataTableColumn, DataTableFilterOption, DataTableValue } from "./data-table.types";

/** Where the focus goes once the editor is gone. `null` leaves it where the user put it. */
export type EditorExit = "stay" | "down" | "next" | "previous" | null;

type EditorKind = "text" | "number" | "select" | "date" | "boolean";

export const editorOf = <Row,>(column: DataTableColumn<Row>): EditorKind =>
  column.editor ?? column.filter ?? "text";

/** Whether typing a character on a cell starts to edit it with that character. */
export const takesTyping = <Row,>(column: DataTableColumn<Row>): boolean =>
  column.renderEditor === undefined && ["text", "number"].includes(editorOf(column));

/** A value as its editor holds it, so that an unchanged one can be told apart. */
function forEditor(value: DataTableValue, kind: EditorKind): DataTableValue {
  switch (kind) {
    case "number":
      return value === null || value === undefined || value === "" ? null : Number(value);
    case "date":
      return dayOf(value);
    case "boolean":
      return Boolean(value);
    default:
      return value === null || value === undefined ? "" : String(value);
  }
}

export function CellEditor<Row>({
  column,
  row,
  value: before,
  seed,
  options,
  label,
  locale,
  onSave,
  onExit,
  t,
}: {
  column: DataTableColumn<Row>;
  row: Row;
  value: DataTableValue;
  /** What was typed on the cell to start with. */
  seed: string | undefined;
  options: readonly DataTableFilterOption[];
  label: string;
  locale: string | undefined;
  onSave: (value: DataTableValue) => unknown;
  onExit: (exit: EditorExit) => void;
  t: Translate;
}): ReactElement {
  const kind = editorOf(column);
  const first = forEditor(before, kind);
  const [value, setValue] = useState<DataTableValue>(() => {
    if (seed === undefined) return first;
    if (kind !== "number") return seed;
    return /\d/.test(seed) ? Number(seed) : null;
  });
  /* A field reports its value on Enter or as it is left, right before it is saved from here. */
  const latest = useRef(value);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const box = useRef<HTMLDivElement | null>(null);
  /* A blur can follow an Enter, and the second save of one value would be one too many. */
  const isDone = useRef(false);
  const isInside = useRef(true);

  useEffect(() => {
    const field = getTabbableElements(box.current)[0];
    if (field === undefined) return;
    field.focus({ preventScroll: true });
    if (isInput(field) && field.type === "text") {
      if (seed === undefined) field.select();
      else field.setSelectionRange(field.value.length, field.value.length);
    }
    /* Whoever edits a choice wants to see the choices. */
    if (field.getAttribute("aria-haspopup") === "listbox") {
      field.click();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as the editor opens
  }, []);

  const finish = (exit: EditorExit): void => {
    isDone.current = true;
    onExit(exit);
  };
  const commit = (next: DataTableValue, exit: EditorExit): void => {
    if (isDone.current || saving) return;
    if (Object.is(next, first)) {
      finish(exit);
      return;
    }
    const refuse = (problem: string): void => {
      setSaving(false);
      setError(problem);
      /* Tab was on its way out of here. */
      if (exit !== null) getTabbableElements(box.current)[0]?.focus({ preventScroll: true });
    };
    const problem = column.validate?.(next, row);
    if (problem !== null && problem !== undefined && problem !== "") {
      refuse(problem);
      return;
    }
    setError(null);
    const failed = (reason: unknown): void => {
      refuse(
        reason instanceof Error && reason.message !== "" ? reason.message : t("dataTable.notSaved")
      );
    };
    let result: unknown;
    try {
      result = onSave(next);
    } catch (reason) {
      failed(reason);
      return;
    }
    if (!(result instanceof Promise)) {
      finish(exit);
      return;
    }
    setSaving(true);
    result.then(() => finish(exit), failed);
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    /* A key that a list or a calendar took, or that picks a word in Japanese, is not for the cell. */
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    const inField = event.currentTarget.contains(event.target as Node);
    if (event.key === "Escape" && inField) finish("stay");
    else if (event.key === "Enter" && inField) commit(latest.current, "down");
    else if (event.key === "Tab" && inField) {
      (event.target as HTMLElement).blur();
      commit(latest.current, event.shiftKey ? "previous" : "next");
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };

  const change = (next: DataTableValue): void => {
    latest.current = next;
    setValue(next);
    setError(null);
  };
  const common = {
    size: "sm" as const,
    fullWidth: true,
    "aria-label": label,
    invalid: error !== null,
    helperText: error ?? undefined,
  };
  const chooses = kind === "select" || kind === "boolean";
  const field = (): ReactNode => {
    if (column.renderEditor !== undefined) {
      return column.renderEditor({
        row,
        value,
        onChange: change,
        commit: (next) => commit(next === undefined ? latest.current : next, "stay"),
        cancel: () => finish("stay"),
        invalid: error !== null,
        saving,
        label,
      });
    }
    if (chooses) {
      return (
        <Select
          {...common}
          disabled={saving}
          options={
            kind === "boolean"
              ? [
                  { value: "true", label: t("dataTable.yes") },
                  { value: "false", label: t("dataTable.no") },
                ]
              : options.map((option) => ({ ...option }))
          }
          value={String(value)}
          onValueChange={(next) => {
            const chosen = kind === "boolean" ? next === "true" : next;
            change(chosen);
            commit(chosen, "stay");
          }}
        />
      );
    }
    if (kind === "number") {
      return (
        <NumberField
          {...common}
          readOnly={saving}
          controls="none"
          locale={locale}
          value={typeof value === "number" ? value : null}
          onValueChange={change}
        />
      );
    }
    if (kind === "date") {
      return (
        <DateField
          {...common}
          readOnly={saving}
          locale={locale}
          value={typeof value === "string" && value !== "" ? value : null}
          onValueChange={change}
        />
      );
    }
    return (
      <Textbox {...common} readOnly={saving} value={String(value ?? "")} onValueChange={change} />
    );
  };

  return (
    <div
      ref={box}
      className="uir-data-table__editor"
      aria-busy={saving || undefined}
      onKeyDown={onKeyDown}
      onFocus={() => {
        isInside.current = true;
      }}
      onBlur={() => {
        /* The list and the calendar of a field are elsewhere in the page, and the focus may go there. */
        isInside.current = false;
        setTimeout(() => {
          if (!isInside.current && !isDone.current && box.current !== null) {
            commit(latest.current, null);
          }
        }, 0);
      }}
    >
      {field()}
      {column.renderEditor !== undefined && error !== null ? (
        <span role="alert" className="uir-data-table__editor-error">
          {error}
        </span>
      ) : null}
    </div>
  );
}
