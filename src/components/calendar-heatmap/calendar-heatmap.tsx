/**
 * CalendarHeatmap: a square for each day, coloured by its value, in a column for each week.
 *
 * The plot is one stop for Tab, and the arrow keys go from day to day in it. A year of buttons would be 365
 * stops and as many things for a screen reader to walk through.
 */

import { cloneElement, forwardRef, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { isElement } from "../../internal/dom";
import {
  cx,
  fromISO,
  longDate,
  readDirection,
  toISO,
  today,
  useDefaultProps,
  useLocale,
  useTranslator,
  hasModifier,
  formatNumber,
} from "../../internal";
import { addDays, addMonths, monthNames, weekdayNames, weekStartFor } from "../../internal/date";
import type { CalendarHeatmapProps } from "./calendar-heatmap.types";

const DAY = 86_400_000;
/** A month name needs this many weeks, or it runs into the next one. */
const ROOM_FOR_MONTH = 3;

const ACTIVE = { "data-active": "" } as Record<string, string>;

/**
 * Many days at a glance, each a square coloured by its value.
 *
 * **Use when** the pattern over weeks and months matters: activity, daily profit, habits, attendance.
 *
 * **Use instead:** `Calendar` to pick a day, `HeatmapChart` for weekdays by hour, `Sparkline` for a short trend.
 *
 * **Note:** colour cannot be read exactly, so each value is also shown under the pointer and with the
 * arrow keys.
 *
 * @example
 * ```tsx
 * import { CalendarHeatmap } from "uireload/components/calendar-heatmap";
 *
 * <CalendarHeatmap
 *   label="Visits"
 *   from="2026-01-01"
 *   to="2026-06-30"
 *   days={[
 *     { date: "2026-03-02", value: 4 },
 *     { date: "2026-03-03", value: 9 },
 *   ]}
 * />;
 * ```
 */
export const CalendarHeatmap = forwardRef<HTMLDivElement, CalendarHeatmapProps>(
  function CalendarHeatmap(inProps, ref) {
    const {
      days,
      label,
      from: fromProp,
      to: toProp,
      scale = "sequential",
      max: maxProp,
      levels = 4,
      tone = scale === "diverging" ? "success" : "primary",
      negativeTone = "danger",
      weekStartsOn: weekStartProp,
      showMonths = true,
      showMonthTotals = false,
      splitMonths = showMonthTotals,
      showWeekdays = true,
      showLegend = true,
      size = "md",
      formatValue,
      onDayClick,
      locale: localeProp,
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("CalendarHeatmap", inProps);
    const locale = useLocale(localeProp);
    const t = useTranslator(messages, locale);
    const weekStart = weekStartProp ?? weekStartFor(locale);
    const plot = useRef<HTMLDivElement | null>(null);
    const [at, setAt] = useState<number | null>(null);

    const byDate = useMemo(() => new Map(days.map((day) => [day.date, day])), [days]);
    const newest = useMemo(
      () => days.reduce((last, { date }) => (date > last ? date : last), ""),
      [days]
    );
    const to = fromISO(toProp) ?? fromISO(newest) ?? today();
    const from = fromISO(fromProp) ?? addDays(addMonths(to, -12), 1);
    const count = Math.max(0, Math.round((to.getTime() - from.getTime()) / DAY) + 1);
    /** Empty places before the first day, so that it stands in the row of its weekday. */
    const lead = (from.getUTCDay() - weekStart + 7) % 7;
    const firstDay = from.getTime();
    const { weekOf, monthStarts } = useMemo(() => {
      /** The column of each day. Split, a month begins in a column of its own, after an empty one. */
      const columns: number[] = [];
      /** The first day of each month in the plot, and of the plot itself. */
      const starts: number[] = [];
      for (let index = 0, shift = 0; index < count; index += 1) {
        const isStart = index === 0 || addDays(new Date(firstDay), index).getUTCDate() === 1;
        if (isStart) starts.push(index);
        if (isStart && index > 0 && splitMonths) shift += (lead + index) % 7 === 0 ? 1 : 2;
        columns.push(Math.floor((lead + index) / 7) + shift);
      }
      return { weekOf: columns, monthStarts: starts };
    }, [count, firstDay, lead, splitMonths]);
    const weeks = (weekOf.at(-1) ?? -1) + 1;

    const largest = useMemo(
      () => maxProp ?? days.reduce((most, { value }) => Math.max(most, Math.abs(value)), 0),
      [days, maxProp]
    );
    /*
     * The days do not change as the pointer goes over them, and a year has 365. They are made once, and only
     * the one it is on is drawn again.
     */
    const cells = useMemo(
      () =>
        weekOf.map((week, index) => {
          const value = byDate.get(toISO(addDays(new Date(firstDay), index)))?.value;
          const level =
            value === undefined
              ? undefined
              : value === 0 || largest === 0
                ? 0
                : Math.min(levels, Math.max(1, Math.ceil((Math.abs(value) / largest) * levels)));
          return (
            <span
              key={index}
              aria-hidden="true"
              className={cx("uir-calendar-heatmap__day", classNames?.day)}
              data-day={index}
              data-level={level}
              data-tone={
                value !== undefined && value < 0 && scale === "diverging" ? negativeTone : tone
              }
              style={
                splitMonths
                  ? { gridColumnStart: week + 1, gridRowStart: ((lead + index) % 7) + 1 }
                  : index === 0
                    ? { gridRowStart: lead + 1 }
                    : undefined
              }
            />
          );
        }),
      [
        byDate,
        classNames?.day,
        firstDay,
        largest,
        lead,
        levels,
        negativeTone,
        scale,
        splitMonths,
        tone,
        weekOf,
      ]
    );
    const write = (value: number): string => formatValue?.(value) ?? formatNumber(value, locale);

    const format = useMemo(() => longDate(locale), [locale]);
    const dateAt = (index: number): string => toISO(addDays(from, index));
    const wordsOf = (index: number): string => {
      const day = byDate.get(dateAt(index));
      return [
        format.format(addDays(from, index)),
        day === undefined ? t("calendarHeatmap.none") : write(day.value),
        day?.label,
      ]
        .filter(Boolean)
        .join(", ");
    };

    const months = monthNames(locale, "short");
    /* Each month over the week its first day is in, if the next one leaves it room. */
    const headings = monthStarts
      .map((index) => ({
        week: weekOf[index] ?? 0,
        month: addDays(from, index).getUTCMonth(),
        key: dateAt(index).slice(0, 7),
      }))
      .filter((start, index, all) => start.week !== all[index - 1]?.week)
      .filter(
        (start, index, all) =>
          splitMonths || (all[index + 1]?.week ?? weeks) - start.week >= ROOM_FOR_MONTH
      );

    const firstDate = toISO(from);
    const lastDate = toISO(to);
    const known = useMemo(
      () => days.filter(({ date }) => date >= firstDate && date <= lastDate),
      [days, firstDate, lastDate]
    );
    const totals = new Map<string, number>();
    if (showMonthTotals) {
      for (const { date, value } of known) {
        const month = date.slice(0, 7);
        totals.set(month, (totals.get(month) ?? 0) + value);
      }
    }
    const summary = t("calendarHeatmap.summary", {
      count: known.length,
      from: format.format(from),
      to: format.format(to),
    });

    const go = (index: number): void => {
      if (count === 0) return;
      const next = Math.min(count - 1, Math.max(0, index));
      setAt(next);
      plot.current?.children[next]?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    };
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
      if (hasModifier(event)) return;
      const now = at ?? count - 1;
      const turn = readDirection(event.currentTarget) === "rtl" ? -1 : 1;
      const by = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7 * turn, ArrowRight: 7 * turn };
      if (event.key in by) go(now + by[event.key as keyof typeof by]);
      else if (event.key === "Home") go(0);
      else if (event.key === "End") go(count - 1);
      else if (event.key === "Escape" && at !== null) setAt(null);
      else if ((event.key === "Enter" || event.key === " ") && at !== null && onDayClick) click(at);
      else return;
      event.preventDefault();
    };
    const click = (index: number): void => {
      const date = dateAt(index);
      onDayClick?.(date, byDate.get(date) ?? null);
    };
    const indexOf = (target: EventTarget): number | null => {
      const day = isElement(target) ? target.closest<HTMLElement>("[data-day]") : null;
      return day === null ? null : Number(day.dataset["day"]);
    };

    const spotWeek = at === null ? 0 : (weekOf[at] ?? 0);
    const steps = Array.from({ length: levels }, (_, index) => index + 1);
    const tones = scale === "diverging" ? [...steps].reverse() : [];

    return (
      <div
        {...rest}
        ref={ref}
        className={cx("uir-calendar-heatmap", classNames?.root, className)}
        data-size={size}
        data-levels={levels}
      >
        <div className={cx("uir-calendar-heatmap__scroller", classNames?.scroller)}>
          <div
            className="uir-calendar-heatmap__body"
            data-months={showMonths ? "" : undefined}
            data-weekdays={showWeekdays ? "" : undefined}
          >
            {showMonths ? (
              /* The totals are nowhere else, so with them the row is read out. */
              <div
                className="uir-calendar-heatmap__months"
                aria-hidden={showMonthTotals ? undefined : true}
              >
                {headings.map(({ week, month, key }) => {
                  const total = totals.get(key);
                  return (
                    <span
                      key={key}
                      className={cx("uir-calendar-heatmap__month", classNames?.month)}
                      style={{ gridColumnStart: week + 1 }}
                    >
                      {months[month]}
                      {showMonthTotals ? (
                        <span
                          className={cx(
                            "uir-calendar-heatmap__month-total",
                            classNames?.["month-total"]
                          )}
                          data-tone={
                            scale !== "diverging" || !total
                              ? undefined
                              : total < 0
                                ? negativeTone
                                : tone
                          }
                        >
                          {total === undefined ? "–" : write(total)}
                        </span>
                      ) : null}
                    </span>
                  );
                })}
              </div>
            ) : null}
            {showWeekdays ? (
              <div className="uir-calendar-heatmap__weekdays" aria-hidden="true">
                {weekdayNames(locale, "short", weekStart).map((name, index) => (
                  <span
                    key={name}
                    className={cx("uir-calendar-heatmap__weekday", classNames?.weekday)}
                  >
                    {/* Every other one. The squares are too small for a name on each row. */}
                    {index % 2 === 1 ? name : null}
                  </span>
                ))}
              </div>
            ) : null}
            <div className="uir-calendar-heatmap__frame">
              <div
                ref={plot}
                role="group"
                aria-roledescription={t("calendarHeatmap.role")}
                aria-label={`${label}: ${summary}`}
                tabIndex={0}
                className={cx("uir-calendar-heatmap__plot", classNames?.plot)}
                data-clickable={onDayClick === undefined ? undefined : ""}
                onKeyDown={onKeyDown}
                onBlur={() => setAt(null)}
                onPointerOver={(event) => {
                  const index = indexOf(event.target);
                  if (index !== null) setAt(index);
                }}
                onPointerLeave={() => setAt(null)}
                onClick={(event) => {
                  const index = indexOf(event.target);
                  if (index !== null && onDayClick !== undefined) click(index);
                }}
              >
                {at === null
                  ? cells
                  : cells.map((cell, index) => (index === at ? cloneElement(cell, ACTIVE) : cell))}
              </div>
              {at === null ? null : (
                <span
                  className={cx("uir-calendar-heatmap__tooltip", classNames?.tooltip)}
                  aria-hidden="true"
                  data-side={
                    spotWeek < weeks / 3 ? "start" : spotWeek > (weeks * 2) / 3 ? "end" : undefined
                  }
                  data-above={(at + lead) % 7 > 3 ? "" : undefined}
                  style={{
                    ["--_week" as string]: spotWeek,
                    ["--_weekday" as string]: (at + lead) % 7,
                  }}
                >
                  {wordsOf(at)}
                </span>
              )}
            </div>
          </div>
        </div>
        {showLegend ? (
          <div
            className={cx("uir-calendar-heatmap__legend", classNames?.legend)}
            aria-hidden="true"
          >
            <span>{scale === "diverging" ? write(-largest) : t("calendarHeatmap.less")}</span>
            {tones.map((level) => (
              <span
                key={`low-${level}`}
                className="uir-calendar-heatmap__swatch"
                data-level={level}
                data-tone={negativeTone}
              />
            ))}
            <span className="uir-calendar-heatmap__swatch" data-level={0} data-tone={tone} />
            {steps.map((level) => (
              <span
                key={level}
                className="uir-calendar-heatmap__swatch"
                data-level={level}
                data-tone={tone}
              />
            ))}
            <span>{scale === "diverging" ? write(largest) : t("calendarHeatmap.more")}</span>
          </div>
        ) : null}
        <span className="uir-visually-hidden" aria-live="polite">
          {at === null ? "" : wordsOf(at)}
        </span>
      </div>
    );
  }
);
