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
  type CSSProperties,
} from "react";
import type { Tone } from "../foundations";
import type { Translate } from "./translate";
import { cx } from "./classnames";
import { composeRefs } from "./compose-refs";
import { hasModifier } from "./keys";
import { isRenderable } from "./renderable";
import {
  addDays,
  addMonths,
  clampDate,
  formatDate,
  fromISO,
  makeDate,
  monthNames,
  outOfRange,
  sameDay,
  sameMonth,
  today,
  toISO,
  toISOMonth,
  weekdayNames,
  weekStartFor,
  longDate,
} from "./date";
import { readDirection } from "./use-direction";

export type CalendarView = "day" | "month" | "year";

/** One date of a mark, or the first and last day of a period, with words of its own. */
export interface CalendarMarkDate {
  /** The day, `YYYY-MM-DD`. */
  date: string;
  /** The last day of a period, `YYYY-MM-DD`. */
  end?: string | undefined;
  /** What this day is, such as "Diwali". Read out with the day, and shown under the pointer. */
  note?: string | undefined;
  /**
   * How strong the colour of a day with `look="fill"` is, from 0 to 1, as for how much was earned on it. Without
   * it, the day has the pale fill of its tone.
   */
  strength?: number | undefined;
}

/** A mark as it is on one day. */
interface DayMark {
  mark: CalendarMark;
  note?: string | undefined;
  strength?: number | undefined;
}

/** Days that mean something: holidays, deadlines, days that are full. */
export interface CalendarMark {
  /** What the days are: "Public holiday". It is in the legend, and read out with each day. */
  label: string;
  /** The days, `YYYY-MM-DD`, or a function that says whether a day is one of them. */
  dates: readonly (string | CalendarMarkDate)[] | ((date: string) => boolean);
  /** Colour. @default "primary" */
  tone?: Tone | undefined;
  /** A dot under the number, a coloured day, or a ring around it. @default "dot" */
  look?: "dot" | "fill" | "ring" | undefined;
}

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
  /** Paints the days between two ends. `value` is then only the end that the calendar follows. */
  range?: { start: Date | null; end: Date | null } | undefined;
  /** The day under the pointer or the keyboard cursor, and `null` when there is none. */
  onDayHover?: ((date: Date | null) => void) | undefined;
  /** Words added to a day's accessible name, such as "start date". */
  dayNote?: ((date: Date) => string | undefined) | undefined;
  /** Whether a day is chosen, when several can be. `value` is then only where the calendar opens. */
  isPicked?: ((date: Date) => boolean) | undefined;
  /** Days that mean something. */
  marks?: readonly CalendarMark[] | undefined;
  /** Whether what the marks mean is written under the days. @default true */
  showLegend?: boolean | undefined;
  /** `board` fills the width, with a tall box for each day. */
  layout?: "compact" | "board" | undefined;
  /** Something under the number of a day, `YYYY-MM-DD`. */
  renderDay?: ((date: string) => ReactNode) | undefined;
  /** Something after each week, in a column of its own. */
  renderWeek?: ((week: { start: string; end: string }) => ReactNode) | undefined;
  weekLabel?: string | undefined;
  /** A column before the days with the number of each week. */
  showWeekNumbers?: boolean | undefined;
  /** A button beside the arrows that goes back to the month of today. */
  showToday?: boolean | undefined;
  /** Another month is in view. `YYYY-MM-DD`, its first day. */
  onMonthChange?: ((month: string) => void) | undefined;
  /** How many months the day view shows side by side. */
  monthsShown?: number | undefined;
  min?: Date | null | undefined;
  max?: Date | null | undefined;
  isDisabled?: ((date: Date) => boolean) | undefined;
  /** The strings of the component that draws the calendar. */
  t: Translate;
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

/** The marks on each day, as `YYYY-MM-DD`. Looked up for every day on show, so it is worked out once. */
function useMarks(marks: readonly CalendarMark[]) {
  const byDate = useMemo(() => {
    const found = new Map<string, DayMark[]>();
    const add = (iso: string, day: DayMark): void => {
      const there = found.get(iso);
      if (there === undefined) found.set(iso, [day]);
      else there.push(day);
    };
    for (const mark of marks) {
      if (typeof mark.dates === "function") continue;
      for (const entry of mark.dates) {
        const { date, end, note, strength } = typeof entry === "string" ? { date: entry } : entry;
        const last = fromISO(end);
        let day = fromISO(date);
        if (day === null) continue;
        add(toISO(day), { mark, note, strength });
        /* Ten years at most: a wrong year must not hold the page up. */
        for (let days = 0; last !== null && days < 3660; days += 1) {
          day = addDays(day, 1);
          if (day.getTime() > last.getTime()) break;
          add(toISO(day), { mark, note, strength });
        }
      }
    }
    return found;
  }, [marks]);
  return (date: Date): DayMark[] => {
    if (marks.length === 0) return [];
    const iso = toISO(date);
    const fits = marks.flatMap((mark) =>
      typeof mark.dates === "function" && mark.dates(iso) ? [{ mark }] : []
    );
    return [...(byDate.get(iso) ?? []), ...fits];
  };
}

/**
 * The number of a week. A week belongs to the year that most of its days are in, as in ISO 8601, whatever
 * day it starts on.
 */
function weekNumber(first: Date, weekStartsOn: number): number {
  const middle = addDays(first, 3);
  const january = makeDate(middle.getUTCFullYear(), 0, 1);
  const lead = (january.getUTCDay() - weekStartsOn + 7) % 7;
  const start = addDays(january, lead <= 3 ? -lead : 7 - lead);
  return Math.round((first.getTime() - start.getTime()) / 604_800_000) + 1;
}

/** The strength of a coloured day as a share of its tone, for the stylesheet. */
function strengthOf(day: DayMark | undefined): CSSProperties | undefined {
  if (day?.strength === undefined || day.mark.look !== "fill") return undefined;
  const strength = Math.min(1, Math.max(0, day.strength));
  return { ["--uir-calendar-day-strength" as string]: `${Math.round(10 + strength * 45)}%` };
}

const NO_MARKS: readonly CalendarMark[] = [];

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
    range,
    onDayHover,
    dayNote,
    isPicked,
    marks = NO_MARKS,
    showLegend = true,
    monthsShown = 1,
    layout = "compact",
    renderDay,
    renderWeek,
    weekLabel,
    showWeekNumbers = false,
    showToday = false,
    onMonthChange,
    min = null,
    max = null,
    isDisabled,
    t,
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

  /*
   * The first month on show. With one month it is the cursor's. With more it only moves when the
   * cursor leaves the months on show, so a click in the second month does not shuffle them.
   */
  const several = monthsShown > 1;
  const cursorMonth = makeDate(year, month, 1);
  const [firstShown, setFirstShown] = useState(cursorMonth);
  let first = several ? firstShown : cursorMonth;
  if (cursorMonth.getTime() < first.getTime()) first = cursorMonth;
  else if (cursorMonth.getTime() > addMonths(first, monthsShown - 1).getTime()) {
    first = addMonths(cursorMonth, 1 - monthsShown);
  }
  if (several && first.getTime() !== firstShown.getTime()) setFirstShown(first);
  const lastShown = addMonths(first, monthsShown - 1);
  const inView = toISO(first);
  const wasInView = useRef(inView);
  useEffect(() => {
    if (wasInView.current === inView) return;
    wasInView.current = inView;
    onMonthChange?.(inView);
  }, [inView, onMonthChange]);
  // The same object all day, and a new one after midnight for a calendar that stays on the page.
  const todayIso = toISO(today());
  const todayDate = useMemo(() => fromISO(todayIso) ?? today(), [todayIso]);
  const months = useMemo(() => monthNames(locale, "short"), [locale]);
  const longMonths = useMemo(() => monthNames(locale, "long"), [locale]);
  const weekdays = useMemo(
    () => weekdayNames(locale, layout === "board" ? "short" : "narrow", weekStartsOn),
    [layout, locale, weekStartsOn]
  );
  const weekdaysLong = useMemo(
    () => weekdayNames(locale, "long", weekStartsOn),
    [locale, weekStartsOn]
  );
  const fullDate = useMemo(() => longDate(locale), [locale]);

  const marksOn = useMarks(marks);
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
    if (view === "day") {
      setCursor(addMonths(cursor, direction));
      setFirstShown(addMonths(first, direction));
    } else if (view === "month") setCursor(addMonths(cursor, direction * 12));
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

  /* From the day that has focus, which a click on a day that cannot be chosen moves off the cursor. */
  const onDayKey = (event: KeyboardEvent<HTMLElement>, from: Date) => {
    if (hasModifier(event)) return;
    const flip = rtl() ? -1 : 1;
    let next: Date | null = null;
    switch (event.key) {
      case "ArrowLeft":
        next = addDays(from, -flip);
        break;
      case "ArrowRight":
        next = addDays(from, flip);
        break;
      case "ArrowUp":
        next = addDays(from, -7);
        break;
      case "ArrowDown":
        next = addDays(from, 7);
        break;
      case "Home":
        next = addDays(from, -((from.getUTCDay() - weekStartsOn + 7) % 7));
        break;
      case "End":
        next = addDays(from, 6 - ((from.getUTCDay() - weekStartsOn + 7) % 7));
        break;
      case "PageUp":
        next = addMonths(from, event.shiftKey ? -12 : -1);
        break;
      case "PageDown":
        next = addMonths(from, event.shiftKey ? 12 : 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        pickDay(from);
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
    if (hasModifier(event)) return;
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
      /* The same month of another year, or the same place on another page of years. */
      case "PageUp":
        next = index - count;
        break;
      case "PageDown":
        next = index + count;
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
      ? several
        ? `${formatDate(first, "MMM YYYY", locale)} – ${formatDate(lastShown, "MMM YYYY", locale)}`
        : formatDate(cursor, "MMMM YYYY", locale)
      : view === "month"
        ? String(year)
        : `${yearPageStart} – ${yearPageStart + YEAR_PAGE - 1}`;

  const previousLabel = t(
    view === "day"
      ? "date.previousMonth"
      : view === "month"
        ? "date.previousYear"
        : "date.previousYears"
  );
  const nextLabel = t(
    view === "day" ? "date.nextMonth" : view === "month" ? "date.nextYear" : "date.nextYears"
  );

  const previousDisabled =
    min !== null &&
    (view === "day"
      ? addDays(first, -1).getTime() < min.getTime()
      : view === "month"
        ? year - 1 < min.getUTCFullYear()
        : yearPageStart - 1 < min.getUTCFullYear());
  const nextDisabled =
    max !== null &&
    (view === "day"
      ? addMonths(lastShown, 1).getTime() > max.getTime()
      : view === "month"
        ? year + 1 > max.getUTCFullYear()
        : yearPageStart + YEAR_PAGE > max.getUTCFullYear());

  /* ---- Day grid ------------------------------------------------------ */

  const weeksOf = (shown: Date): Date[][] => {
    const shownMonth = shown.getUTCMonth();
    const lead = (shown.getUTCDay() - weekStartsOn + 7) % 7;
    const start = addDays(shown, -lead);
    const rows: Date[][] = [];
    for (let week = 0; week < 6; week += 1) {
      const row: Date[] = [];
      for (let day = 0; day < 7; day += 1) row.push(addDays(start, week * 7 + day));
      rows.push(row);
    }
    // Drop the rows that are entirely next month: the sixth, and the fifth of a February that fits in four.
    while (rows.length > 1 && rows.at(-1)?.[0]?.getUTCMonth() !== shownMonth) rows.pop();
    return rows;
  };

  const renderMonth = (shown: Date): ReactNode => (
    <table
      key={shown.getTime()}
      className="uir-calendar__grid"
      role="grid"
      aria-labelledby={several ? `${titleId}-${toISOMonth(shown)}` : titleId}
      aria-multiselectable={isPicked === undefined && range === undefined ? undefined : true}
      onPointerLeave={onDayHover === undefined ? undefined : () => onDayHover(null)}
    >
      {several ? (
        <caption className="uir-calendar__caption" id={`${titleId}-${toISOMonth(shown)}`}>
          {formatDate(shown, "MMMM YYYY", locale)}
        </caption>
      ) : null}
      <thead>
        <tr>
          {showWeekNumbers ? (
            <th scope="col" className="uir-calendar__weekday" abbr={t("calendar.weekNumber")}>
              <span aria-hidden="true">#</span>
              <span className="uir-visually-hidden">{t("calendar.weekNumber")}</span>
            </th>
          ) : null}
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
          {renderWeek === undefined ? null : (
            <th scope="col" className="uir-calendar__weekday">
              {weekLabel ?? t("calendar.week")}
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {weeksOf(shown).map((week) => (
          <tr key={week[0]?.getTime()}>
            {showWeekNumbers ? (
              <th scope="row" className="uir-calendar__number">
                <span className="uir-visually-hidden">{`${t("calendar.weekNumber")} `}</span>
                {weekNumber(week[0] ?? shown, weekStartsOn)}
              </th>
            ) : null}
            {week.map((date) => {
              const outside = date.getUTCMonth() !== shown.getUTCMonth();
              const isStart = range !== undefined && sameDay(date, range.start);
              const isEnd = range !== undefined && sameDay(date, range.end);
              const selected =
                isPicked?.(date) ?? (range === undefined ? sameDay(date, value) : isStart || isEnd);
              const inRange =
                range !== undefined &&
                range.start !== null &&
                range.end !== null &&
                !outOfRange(date, range.start, range.end);
              const disabled = dayDisabled(date);
              const isCursor = sameDay(date, cursor);
              /* Two months side by side would show the days between them twice. */
              if (outside && (!showOutsideDays || several)) {
                return <td key={date.getTime()} role="presentation" />;
              }
              const marked = marksOn(date);
              const painted = marked.find(
                ({ mark }) => mark.look === "fill" || mark.look === "ring"
              );
              const dots = marked.filter(({ mark }) => (mark.look ?? "dot") === "dot");
              const meaning = marked.map(({ mark, note }) => note ?? mark.label);
              const content = renderDay?.(toISO(date));
              const contentId = `${titleId}-${date.getTime()}`;
              const words = [fullDate.format(date), dayNote?.(date), ...meaning].filter(Boolean);
              return (
                <td
                  key={date.getTime()}
                  role="gridcell"
                  aria-selected={selected || inRange || undefined}
                  data-in-range={inRange ? "" : undefined}
                  data-range-start={inRange && isStart ? "" : undefined}
                  data-range-end={inRange && isEnd ? "" : undefined}
                >
                  <button
                    type="button"
                    className="uir-calendar__day"
                    tabIndex={isCursor ? 0 : -1}
                    aria-label={words.join(", ")}
                    aria-describedby={isRenderable(content) ? contentId : undefined}
                    title={meaning.length === 0 ? undefined : meaning.join(", ")}
                    aria-current={sameDay(date, todayDate) ? "date" : undefined}
                    aria-disabled={disabled || undefined}
                    data-cursor={isCursor ? "" : undefined}
                    data-selected={selected ? "" : undefined}
                    data-today={sameDay(date, todayDate) ? "" : undefined}
                    data-outside={outside ? "" : undefined}
                    data-disabled={disabled ? "" : undefined}
                    data-mark={painted?.mark.look}
                    data-tone={painted === undefined ? undefined : (painted.mark.tone ?? "primary")}
                    style={strengthOf(painted)}
                    onClick={() => pickDay(date)}
                    onKeyDown={(event) => onDayKey(event, date)}
                    onPointerEnter={onDayHover === undefined ? undefined : () => onDayHover(date)}
                    onFocus={onDayHover === undefined ? undefined : () => onDayHover(date)}
                  >
                    {date.getUTCDate()}
                    {isRenderable(content) ? (
                      <span id={contentId} className="uir-calendar__content">
                        {content}
                      </span>
                    ) : null}
                    {dots.length === 0 ? null : (
                      <span className="uir-calendar__marks">
                        {/* More than three do not fit, and the name of the day holds them all. */}
                        {dots.slice(0, 3).map(({ mark }, index) => (
                          <span
                            key={index}
                            className="uir-calendar__mark"
                            data-tone={mark.tone ?? "primary"}
                          />
                        ))}
                      </span>
                    )}
                  </button>
                </td>
              );
            })}
            {renderWeek === undefined ? null : (
              <td className="uir-calendar__week">
                {renderWeek({
                  start: toISO(week[0] ?? shown),
                  end: toISO(week.at(-1) ?? shown),
                })}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div
      {...rest}
      ref={composeRefs(rootRef, panelRef)}
      className={cx("uir-calendar", className)}
      data-view={view}
      data-mode={mode}
      data-layout={layout}
      data-months={several ? "" : undefined}
      data-week-numbers={showWeekNumbers ? "" : undefined}
      data-roomy={renderDay !== undefined && layout === "compact" ? "" : undefined}
    >
      <div className="uir-calendar__header">
        <button
          type="button"
          className="uir-calendar__title"
          id={titleId}
          aria-live="polite"
          aria-label={`${title}, ${t(view === "year" ? "date.showMonths" : "date.showYears")}`}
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
          {showToday ? (
            <button
              type="button"
              className="uir-calendar__today"
              disabled={outOfRange(todayDate, min, max)}
              onClick={() => {
                moveTo(todayDate);
                setView(mode === "month" ? "month" : "day");
              }}
            >
              {t("common.today")}
            </button>
          ) : null}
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
        several ? (
          <div className="uir-calendar__months">
            {Array.from({ length: monthsShown }, (_, index) =>
              renderMonth(addMonths(first, index))
            )}
          </div>
        ) : (
          renderMonth(first)
        )
      ) : view === "month" ? (
        <div className="uir-calendar__cells" role="group" aria-labelledby={titleId}>
          {months.map((name, m) => {
            const disabled = monthDisabled(year, m);
            const selected =
              isPicked === undefined && value !== null && sameMonth(value, makeDate(year, m, 1));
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
            const selected =
              isPicked === undefined && value !== null && value.getUTCFullYear() === y;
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

      {view === "day" && showLegend && marks.length > 0 ? (
        <ul className="uir-calendar__legend" aria-label={t("calendar.legend")}>
          {marks.map((mark, index) => (
            <li key={index} className="uir-calendar__legend-item">
              <span
                className="uir-calendar__swatch"
                aria-hidden="true"
                data-look={mark.look ?? "dot"}
                data-tone={mark.tone ?? "primary"}
              />
              {mark.label}
            </li>
          ))}
        </ul>
      ) : null}

      {footer === undefined ? null : <div className="uir-calendar__footer">{footer}</div>}
    </div>
  );
}
