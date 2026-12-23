/**
 * Calendar: an inline month grid for picking a day, or a month grid for picking a month.
 *
 * Values are ISO strings (`YYYY-MM-DD`, or `YYYY-MM`), so the component never deals in
 * time zones. Built on the platform's `Intl`; there is no date library.
 */

import { forwardRef, useCallback } from "react";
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
} from "../../internal";
import type { CalendarProps } from "./calendar.types";

/**
 * A calendar that is always visible, for picking a day or a month.
 *
 * **Use when** the calendar is the main thing on screen, such as booking a slot.
 *
 * **Use instead:** `DateField` or `MonthPicker` in a form, which open this calendar in a popup.
 *
 * **Note:** Values are ISO strings: `"YYYY-MM-DD"`, or `"YYYY-MM"` with `granularity="month"`.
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

  const isDisabled = useCallback(
    (date: Date) => shouldDisableDate?.(toISO(date)) ?? false,
    [shouldDisableDate]
  );

  return (
    <CalendarPanel
      {...rest}
      t={t}
      panelRef={ref}
      className={className}
      mode={granularity === "month" ? "month" : "date"}
      value={fromISO(value)}
      onSelect={(date) => setValue(granularity === "month" ? toISOMonth(date) : toISO(date))}
      min={fromISO(min)}
      max={fromISOUpper(max)}
      isDisabled={shouldDisableDate === undefined ? undefined : isDisabled}
      locale={locale}
      weekStartsOn={weekStartsOn}
      initialView={openTo}
      showOutsideDays={showOutsideDays}
      autoFocus={autoFocus}
    />
  );
});
