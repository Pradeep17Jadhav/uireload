/**
 * The calendar surface shared by `Calendar`, `MonthPicker` and `DateField`.
 *
 * Three views: days (a `role="grid"` month), months and years. Keyboard follows the
 * WAI-ARIA APG date picker grid: one roving tab stop, arrows by day and week, Page keys by
 * month (Shift for year), Home and End to the week's ends. Its classes are
 * `uir-calendar__*`, styled by `calendar.css`.
 */

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { BASE_MESSAGES, resolveMessage } from "../i18n";
import { cx } from "./classnames";
import { composeRefs } from "./compose-refs";
import {
  addDays,
  addMonths,
  clampDate,
  formatDate,
  makeDate,
  monthNames,
  outOfRange,
  sameDay,
  sameMonth,
  today,
  weekdayNames,
  weekStartFor,
} from "./date";
import { readDirection } from "./use-direction";

export type CalendarView = "day" | "month" | "year";

/** Years shown per page of the year view. */
const YEAR_PAGE = 12;

export interface CalendarPanelProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onSelect" | "defaultValue"
> {
  /** `date` picks a day; `month` stops at the month view. */
  mode: "date" | "month";
  value: Date | null;
  onSelect: (date: Date) => void;
  min?: Date | null | undefined;
  max?: Date | null | undefined;
  isDisabled?: ((date: Date) => boolean) | undefined;
  locale?: string | undefined;
  weekStartsOn?: number | undefined;
  /** The view to open on. Defaults to `day` (or `month` in month mode). */
  initialView?: CalendarView | undefined;
  /** Move focus to the current cell after mounting, for a popup. */
  autoFocus?: boolean | undefined;
  /** Show the days of the neighbouring months that fill the first and last weeks. */
  showOutsideDays?: boolean | undefined;
  /** Extra content under the views, such as a Today button. */
  footer?: ReactNode | undefined;
  /** The root element. */
  panelRef?: Ref<HTMLDivElement> | undefined;
}

function chevron(direction: "previous" | "next"): ReactNode {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="uir-calendar__chevron">
      <path d={direction === "previous" ? "M14.5 6.5 9 12l5.5 5.5" : "M9.5 6.5 15 12l-5.5 5.5"} />
    </svg>
  );
}

export function CalendarPanel(props: CalendarPanelProps) {
  const {
    mode,
    value,
    onSelect,
    min = null,
    max = null,
    isDisabled,
    locale,
    weekStartsOn: weekStartsOnProp,
    initialView,
    autoFocus = false,
    showOutsideDays = true,
    footer,
    panelRef,
    className,
    ...rest
  } = props;

  const weekStartsOn = weekStartsOnProp ?? weekStartFor(locale);
  const titleId = `uir-cal-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const shouldFocus = useRef(autoFocus);

  const [view, setView] = useState<CalendarView>(
    initialView ?? (mode === "month" ? "month" : "day")
  );
  const [cursor, setCursor] = useState<Date>(() =>
    clampDate(value ?? today(), min ?? null, max ?? null)
  );

  /* Follow an outside value change to its month. */
  const valueTime = value?.getTime();
  useEffect(() => {
    if (value !== null) setCursor(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueTime]);

  /* After a keyboard move, focus follows the cursor. */
  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    rootRef.current?.querySelector<HTMLElement>("[data-cursor]")?.focus();
  });

  const year = cursor.getUTCFullYear();
  const month = cursor.getUTCMonth();
  const todayDate = useMemo(() => today(), []);
  const months = useMemo(() => monthNames(locale, "short"), [locale]);
  const longMonths = useMemo(() => monthNames(locale, "long"), [locale]);
  const weekdays = useMemo(
    () => weekdayNames(locale, "narrow", weekStartsOn),
    [locale, weekStartsOn]
  );
  const weekdaysLong = useMemo(
    () => weekdayNames(locale, "long", weekStartsOn),
    [locale, weekStartsOn]
  );
  const fullDate = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }),
    [locale]
  );

  const dayDisabled = useCallback(
    (date: Date) => outOfRange(date, min, max) || (isDisabled?.(date) ?? false),
    [isDisabled, max, min]
  );
  const monthDisabled = useCallback(
    (y: number, m: number) =>
      (min !== null && makeDate(y, m + 1, 0).getTime() < min.getTime()) ||
      (max !== null && makeDate(y, m, 1).getTime() > max.getTime()),
    [max, min]
  );
  const yearDisabled = useCallback(
    (y: number) =>
      (min !== null && y < min.getUTCFullYear()) || (max !== null && y > max.getUTCFullYear()),
    [max, min]
  );

  const moveTo = (next: Date) => {
    shouldFocus.current = true;
    setCursor(next);
  };

  const yearPageStart = year - (((year % YEAR_PAGE) + YEAR_PAGE) % YEAR_PAGE);

  const step = (direction: 1 | -1) => {
    if (view === "day") setCursor(addMonths(cursor, direction));
    else if (view === "month") setCursor(addMonths(cursor, direction * 12));
    else setCursor(addMonths(cursor, direction * 12 * YEAR_PAGE));
  };

  const pickDay = (date: Date) => {
    if (dayDisabled(date)) return;
    setCursor(date);
    onSelect(date);
  };

  const pickMonth = (m: number) => {
    if (monthDisabled(year, m)) return;
    const next = makeDate(year, m, 1);
    if (mode === "month") {
      setCursor(next);
      onSelect(next);
      return;
    }
    shouldFocus.current = true;
    setCursor(clampDate(makeDate(year, m, Math.min(cursor.getUTCDate(), 28)), min, max));
    setView("day");
  };

  const pickYear = (y: number) => {
    if (yearDisabled(y)) return;
    shouldFocus.current = true;
    setCursor(clampDate(makeDate(y, month, 1), min, max));
    setView("month");
  };

  const rtl = () => readDirection(rootRef.current) === "rtl";

  const onDayKey = (event: KeyboardEvent<HTMLElement>) => {
    const flip = rtl() ? -1 : 1;
    let next: Date | null = null;
    switch (event.key) {
      case "ArrowLeft":
        next = addDays(cursor, -flip);
        break;
      case "ArrowRight":
        next = addDays(cursor, flip);
        break;
      case "ArrowUp":
        next = addDays(cursor, -7);
        break;
      case "ArrowDown":
        next = addDays(cursor, 7);
        break;
      case "Home":
        next = addDays(cursor, -((cursor.getUTCDay() - weekStartsOn + 7) % 7));
        break;
      case "End":
        next = addDays(cursor, 6 - ((cursor.getUTCDay() - weekStartsOn + 7) % 7));
        break;
      case "PageUp":
        next = addMonths(cursor, event.shiftKey ? -12 : -1);
        break;
      case "PageDown":
        next = addMonths(cursor, event.shiftKey ? 12 : 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        pickDay(cursor);
        return;
      default:
        return;
    }
    event.preventDefault();
    moveTo(next);
  };

  const onGridKey = (
    event: KeyboardEvent<HTMLElement>,
    index: number,
    count: number,
    columns: number,
    go: (index: number) => void,
    pick: () => void
  ) => {
    const flip = rtl() ? -1 : 1;
    let next = index;
    switch (event.key) {
      case "ArrowLeft":
        next = index - flip;
        break;
      case "ArrowRight":
        next = index + flip;
        break;
      case "ArrowUp":
        next = index - columns;
        break;
      case "ArrowDown":
        next = index + columns;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = count - 1;
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        pick();
        return;
      default:
        return;
    }
    event.preventDefault();
    shouldFocus.current = true;
    go(next);
  };

  /* ---- Header -------------------------------------------------------- */

  const title =
    view === "day"
      ? formatDate(cursor, "MMMM YYYY", locale)
      : view === "month"
        ? String(year)
        : `${yearPageStart} – ${yearPageStart + YEAR_PAGE - 1}`;

  const previousLabel = resolveMessage(
    undefined,
    BASE_MESSAGES,
    view === "day"
      ? "date.previousMonth"
      : view === "month"
        ? "date.previousYear"
        : "date.previousYears"
  );
  const nextLabel = resolveMessage(
    undefined,
    BASE_MESSAGES,
    view === "day" ? "date.nextMonth" : view === "month" ? "date.nextYear" : "date.nextYears"
  );

  const previousDisabled =
    min !== null &&
    (view === "day"
      ? makeDate(year, month, 0).getTime() < min.getTime()
      : view === "month"
        ? year - 1 < min.getUTCFullYear()
        : yearPageStart - 1 < min.getUTCFullYear());
  const nextDisabled =
    max !== null &&
    (view === "day"
      ? makeDate(year, month + 1, 1).getTime() > max.getTime()
      : view === "month"
        ? year + 1 > max.getUTCFullYear()
        : yearPageStart + YEAR_PAGE > max.getUTCFullYear());

  /* ---- Day grid ------------------------------------------------------ */

  const weeks = useMemo(() => {
    const first = makeDate(year, month, 1);
    const lead = (first.getUTCDay() - weekStartsOn + 7) % 7;
    const start = addDays(first, -lead);
    const rows: Date[][] = [];
    for (let week = 0; week < 6; week += 1) {
      const row: Date[] = [];
      for (let day = 0; day < 7; day += 1) row.push(addDays(start, week * 7 + day));
      rows.push(row);
    }
    // Drop a sixth row that is entirely next month.
    const last = rows[5];
    if (last !== undefined && last[0] !== undefined && last[0].getUTCMonth() !== month) rows.pop();
    return rows;
  }, [month, weekStartsOn, year]);

  return (
    <div
      {...rest}
      ref={composeRefs(rootRef, panelRef)}
      className={cx("uir-calendar", className)}
      data-view={view}
      data-mode={mode}
    >
      <div className="uir-calendar__header">
        <button
          type="button"
          className="uir-calendar__title"
          id={titleId}
          aria-live="polite"
          aria-label={`${title}, ${resolveMessage(
            undefined,
            BASE_MESSAGES,
            view === "year" ? "date.showMonths" : "date.showYears"
          )}`}
          onClick={() => {
            if (view === "year") setView(mode === "month" ? "month" : "day");
            else setView("year");
          }}
        >
          <span>{title}</span>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
            className="uir-calendar__caret"
            data-open={view === "year" ? "" : undefined}
          >
            <path d="M7 10l5 5 5-5" />
          </svg>
        </button>
        <div className="uir-calendar__nav">
          <button
            type="button"
            className="uir-calendar__nav-button"
            aria-label={previousLabel}
            disabled={previousDisabled}
            onClick={() => step(-1)}
          >
            {chevron("previous")}
          </button>
          <button
            type="button"
            className="uir-calendar__nav-button"
            aria-label={nextLabel}
            disabled={nextDisabled}
            onClick={() => step(1)}
          >
            {chevron("next")}
          </button>
        </div>
      </div>

      {view === "day" ? (
        <table className="uir-calendar__grid" role="grid" aria-labelledby={titleId}>
          <thead>
            <tr>
              {weekdays.map((name, index) => (
                <th
                  key={weekdaysLong[index]}
                  scope="col"
                  abbr={weekdaysLong[index]}
                  className="uir-calendar__weekday"
                >
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week[0]?.getTime()}>
                {week.map((date) => {
                  const outside = date.getUTCMonth() !== month;
                  const selected = sameDay(date, value);
                  const disabled = dayDisabled(date);
                  const isCursor = sameDay(date, cursor);
                  if (outside && !showOutsideDays) {
                    return <td key={date.getTime()} role="presentation" />;
                  }
                  return (
                    <td key={date.getTime()} role="gridcell" aria-selected={selected || undefined}>
                      <button
                        type="button"
                        className="uir-calendar__day"
                        tabIndex={isCursor ? 0 : -1}
                        aria-label={fullDate.format(date)}
                        aria-current={sameDay(date, todayDate) ? "date" : undefined}
                        aria-disabled={disabled || undefined}
                        data-cursor={isCursor ? "" : undefined}
                        data-selected={selected ? "" : undefined}
                        data-today={sameDay(date, todayDate) ? "" : undefined}
                        data-outside={outside ? "" : undefined}
                        data-disabled={disabled ? "" : undefined}
                        onClick={() => pickDay(date)}
                        onKeyDown={onDayKey}
                      >
                        {date.getUTCDate()}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      ) : view === "month" ? (
        <div className="uir-calendar__cells" role="group" aria-labelledby={titleId}>
          {months.map((name, m) => {
            const disabled = monthDisabled(year, m);
            const selected = value !== null && sameMonth(value, makeDate(year, m, 1));
            const isCursor = m === month;
            return (
              <button
                key={name}
                type="button"
                className="uir-calendar__cell"
                tabIndex={isCursor ? 0 : -1}
                aria-label={`${longMonths[m] ?? name} ${year}`}
                aria-pressed={selected}
                aria-disabled={disabled || undefined}
                data-cursor={isCursor ? "" : undefined}
                data-selected={selected ? "" : undefined}
                data-today={sameMonth(todayDate, makeDate(year, m, 1)) ? "" : undefined}
                data-disabled={disabled ? "" : undefined}
                onClick={() => pickMonth(m)}
                onKeyDown={(event) =>
                  onGridKey(
                    event,
                    m,
                    12,
                    3,
                    (next) =>
                      setCursor(makeDate(year + Math.floor(next / 12), ((next % 12) + 12) % 12, 1)),
                    () => pickMonth(m)
                  )
                }
              >
                {name}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="uir-calendar__cells" role="group" aria-labelledby={titleId}>
          {Array.from({ length: YEAR_PAGE }, (_, index) => yearPageStart + index).map((y) => {
            const disabled = yearDisabled(y);
            const selected = value !== null && value.getUTCFullYear() === y;
            const isCursor = y === year;
            return (
              <button
                key={y}
                type="button"
                className="uir-calendar__cell"
                tabIndex={isCursor ? 0 : -1}
                aria-pressed={selected}
                aria-disabled={disabled || undefined}
                data-cursor={isCursor ? "" : undefined}
                data-selected={selected ? "" : undefined}
                data-today={todayDate.getUTCFullYear() === y ? "" : undefined}
                data-disabled={disabled ? "" : undefined}
                onClick={() => pickYear(y)}
                onKeyDown={(event) =>
                  onGridKey(
                    event,
                    y - yearPageStart,
                    YEAR_PAGE,
                    3,
                    (next) => setCursor(makeDate(yearPageStart + next, month, 1)),
                    () => pickYear(y)
                  )
                }
              >
                {y}
              </button>
            );
          })}
        </div>
      )}

      {footer === undefined ? null : <div className="uir-calendar__footer">{footer}</div>}
    </div>
  );
}
