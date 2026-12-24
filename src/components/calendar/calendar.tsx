/**
 * Calendar: an inline month grid for picking a day, or a month grid for picking a month.
 *
 * Values are ISO strings (`YYYY-MM-DD`, or `YYYY-MM`), so the component never deals in
 * time zones. Built on the platform's `Intl`; there is no date library.
 */

import { forwardRef, useCallback, useState } from "react";
import {
  CalendarPanel,
  fromISO,
  fromISOUpper,
  toISO,
  toISOMonth,
  useControllableState,
  useDefaultProps,
  useLocale,
  useTranslator,
  canEndAt,
  type RangeRules,
} from "../../internal";
import type { CalendarProps, CalendarRange } from "./calendar.types";

/**
 * A calendar that is always visible, for picking a day, several days, a period or a month.
 *
 * **Use when** the calendar is the main thing on screen, such as booking a slot.
 *
 * **Use instead:** `DateField` or `MonthPicker` in a form, which open this calendar in a popup.
 *
 * **Note:** Values are ISO strings: `"YYYY-MM-DD"`, or `"YYYY-MM"` with `granularity="month"`. Each
 * `selectionMode` has props of its own: `value`, `dates` or `range`.
 *
 * @example
 * ```tsx
 * import { Calendar } from "uireload/components/calendar";
 *
 * <Calendar defaultValue="2026-03-15" onValueChange={(date) => console.log(date)} />;
 * ```
 */
export const Calendar = forwardRef<HTMLDivElement, CalendarProps>(function Calendar(inProps, ref) {
  const {
    value: valueProp,
    defaultValue = null,
    onChange,
    onValueChange,
    selectionMode = "single",
    dates: datesProp,
    defaultDates = [],
    onDatesChange,
    maxDates = Number.POSITIVE_INFINITY,
    range: rangeProp,
    defaultRange = null,
    onRangeChange,
    marks,
    showLegend = true,
    months = 1,
    layout = "compact",
    renderDay,
    renderWeek,
    weekLabel,
    showWeekNumbers,
    showToday,
    size = "md",
    rangeUnit = "days",
    minDays,
    maxDays,
    allowDisabledInside = true,
    onMonthChange,
    granularity = "day",
    min,
    max,
    shouldDisableDate,
    locale: localeProp,
    messages,
    weekStartsOn,
    openTo,
    showOutsideDays = true,
    autoFocus = false,
    className,
    ...rest
  } = useDefaultProps("Calendar", inProps);
  const locale = useLocale(localeProp);
  const t = useTranslator(messages, locale);

  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: (next) => {
      if (next === null) return;
      onValueChange?.(next);
      onChange?.(next);
    },
  });

  const [dates, setDates] = useControllableState<readonly string[]>({
    value: datesProp,
    defaultValue: defaultDates,
    onChange: (next) => onDatesChange?.([...next]),
  });
  const [range, setRange] = useControllableState<CalendarRange | null>({
    value: rangeProp,
    defaultValue: defaultRange,
    onChange: (next) => {
      if (next !== null) onRangeChange?.(next);
    },
  });
  const byDay = granularity === "day";
  const several = byDay && selectionMode === "multiple";
  const spans = byDay && selectionMode === "range";

  /* A period being chosen: its first end, and the day that the pointer or the keyboard is at. */
  const [from, setFrom] = useState<Date | null>(null);
  const [hovered, setHovered] = useState<Date | null>(null);
  /* Only where it opens. The first of several days changes as they are chosen, and must not move the view. */
  const [opensAt] = useState(() => fromISO(dates[0] ?? null));

  const isDisabled = useCallback(
    (date: Date) => shouldDisableDate?.(toISO(date)) ?? false,
    [shouldDisableDate]
  );
  const rules: RangeRules = {
    min: fromISO(min),
    max: fromISOUpper(max),
    minLength: minDays,
    maxLength: maxDays,
    unit: rangeUnit,
    isOff: shouldDisableDate === undefined ? undefined : isDisabled,
    allowOffInside: allowDisabledInside,
  };
  /* Once a period has started, only the days that it can end on are left. */
  const cannotEnd =
    spans && from !== null ? (date: Date) => !canEndAt(from, date, rules) : undefined;
  const full = several && dates.length >= maxDates;

  const pick = (date: Date): void => {
    const iso = toISO(date);
    if (several) {
      setDates(
        dates.includes(iso) ? dates.filter((other) => other !== iso) : [...dates, iso].sort()
      );
    } else if (spans) {
      if (from === null) {
        setFrom(date);
        return;
      }
      const [start, end] = date.getTime() < from.getTime() ? [date, from] : [from, date];
      setFrom(null);
      setRange({ start: toISO(start), end: toISO(end) });
    } else setValue(byDay ? iso : toISOMonth(date));
  };

  const other = hovered !== null && cannotEnd?.(hovered) !== true ? hovered : from;
  const band = !spans
    ? undefined
    : from === null || other === null
      ? { start: fromISO(range?.start), end: fromISO(range?.end) }
      : other.getTime() < from.getTime()
        ? { start: other, end: from }
        : { start: from, end: other };

  return (
    <CalendarPanel
      {...rest}
      t={t}
      panelRef={ref}
      className={className}
      mode={granularity === "month" ? "month" : "date"}
      value={several ? opensAt : spans ? (from ?? fromISO(range?.start)) : fromISO(value)}
      onSelect={pick}
      range={band}
      onDayHover={spans ? setHovered : undefined}
      isPicked={several ? (date) => dates.includes(toISO(date)) : undefined}
      dayNote={
        band === undefined
          ? undefined
          : (date) =>
              date.getTime() === band.start?.getTime()
                ? t("dateRange.start")
                : date.getTime() === band.end?.getTime()
                  ? t("dateRange.end")
                  : undefined
      }
      marks={marks}
      showLegend={showLegend}
      monthsShown={months}
      layout={layout}
      renderDay={renderDay}
      renderWeek={renderWeek}
      weekLabel={weekLabel}
      showWeekNumbers={showWeekNumbers}
      showToday={showToday}
      data-size={size}
      onMonthChange={onMonthChange}
      min={fromISO(min)}
      max={fromISOUpper(max)}
      isDisabled={
        cannotEnd !== undefined
          ? cannotEnd
          : full
            ? (date) => isDisabled(date) || !dates.includes(toISO(date))
            : shouldDisableDate === undefined
              ? undefined
              : isDisabled
      }
      locale={locale}
      weekStartsOn={weekStartsOn}
      initialView={openTo}
      showOutsideDays={showOutsideDays}
      autoFocus={autoFocus}
    />
  );
});
