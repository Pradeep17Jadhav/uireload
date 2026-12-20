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
} from "../../internal";
import type { CalendarProps } from "./calendar.types";

export const Calendar = forwardRef<HTMLDivElement, CalendarProps>(function Calendar(inProps, ref) {
  const {
    value: valueProp,
    defaultValue = null,
    onChange,
    granularity = "day",
    min,
    max,
    shouldDisableDate,
    locale,
    weekStartsOn,
    openTo,
    showOutsideDays = true,
    autoFocus = false,
    className,
    ...rest
  } = useDefaultProps("Calendar", inProps);

  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: onChange as ((value: string | null) => void) | undefined,
  });

  const isDisabled = useCallback(
    (date: Date) => shouldDisableDate?.(toISO(date)) ?? false,
    [shouldDisableDate]
  );

  return (
    <CalendarPanel
      {...rest}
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
