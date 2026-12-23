/** PeriodNavigator: one period after the other. Built on `IconButton`, `Button`, `Text` and `ToggleButtonGroup`. */

import { forwardRef } from "react";
import {
  capitalize,
  cx,
  fromISO,
  glyph,
  today,
  useControllableState,
  useDefaultProps,
  useLocale,
  useTranslator,
} from "../../internal";
import { addDays, toISO, weekStartFor } from "../../internal/date";
import { Button } from "../button";
import { IconButton } from "../icon-button";
import { Text } from "../text";
import { ToggleButtonGroup } from "../toggle-button-group";
import { ToggleButton } from "../toggle-button";
import { periodOf, periodWords } from "./period";
import type { PeriodNavigatorProps, PeriodUnit } from "./period-navigator.types";

/**
 * Moves through days, weeks, months, quarters or years, one at a time.
 *
 * **Use when** a page shows one period and people go back and forth: a statement, a report, a schedule.
 *
 * **Use instead:** `DateRangeField` for any two dates, `MonthPicker` to jump to a month far away.
 *
 * @example
 * ```tsx
 * import { PeriodNavigator } from "uireload/components/period-navigator";
 *
 * <PeriodNavigator
 *   label="Statement"
 *   defaultValue="2026-03-14"
 *   units={["week", "month", "year"]}
 *   onValueChange={(_day, period) => console.log(period.from, period.to)}
 * />;
 * ```
 */
export const PeriodNavigator = forwardRef<HTMLDivElement, PeriodNavigatorProps>(
  function PeriodNavigator(inProps, ref) {
    const {
      value: valueProp,
      defaultValue,
      onValueChange,
      unit: unitProp,
      defaultUnit = "month",
      onUnitChange,
      units,
      min,
      max,
      showToday = true,
      weekStartsOn: weekStartProp,
      formatPeriod,
      label,
      size = "md",
      disabled = false,
      locale: localeProp,
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("PeriodNavigator", inProps);
    const locale = useLocale(localeProp);
    const t = useTranslator(messages, locale);
    const weekStart = weekStartProp ?? weekStartFor(locale);

    const [value, setValue] = useControllableState<string>({
      value: valueProp,
      defaultValue: defaultValue ?? toISO(today()),
      onChange: undefined,
    });
    const [unit, setUnit] = useControllableState<PeriodUnit>({
      value: unitProp,
      defaultValue: defaultUnit,
      onChange: undefined,
    });

    const day = fromISO(value) ?? today();
    const of = (date: Date, length = unit) => periodOf(date, length, weekStart);
    const period = of(day);
    const from = fromISO(period.from) ?? day;
    const to = fromISO(period.to) ?? day;
    const now = of(today());

    const go = (date: Date): void => {
      const next = of(date);
      if (next.from === period.from) return;
      setValue(next.from);
      onValueChange?.(next.from, next);
    };
    const isStart = min !== undefined && period.from <= min;
    const isEnd = max !== undefined && period.to >= max;
    const isAway = (min !== undefined && now.to < min) || (max !== undefined && now.from > max);

    const words = formatPeriod?.(period) ?? periodWords(from, to, unit, locale);
    const step = (where: "previous" | "next") => {
      const isNext = where === "next";
      const name = t(`period.${where}${capitalize(unit)}`);
      return (
        <IconButton
          size={size}
          variant="ghost"
          tone="neutral"
          disabled={disabled || (isNext ? isEnd : isStart)}
          aria-label={name}
          title={name}
          className={cx(`uir-period-navigator__${where}`, classNames?.[where])}
          onClick={() => go(addDays(isNext ? to : from, isNext ? 1 : -1))}
        >
          {glyph("chevron-end")}
        </IconButton>
      );
    };

    return (
      <div
        {...rest}
        ref={ref}
        role="group"
        aria-label={label ?? t("period.label")}
        className={cx("uir-period-navigator", classNames?.root, className)}
        data-size={size}
      >
        <div className="uir-period-navigator__steps">
          {step("previous")}
          <Text
            as="span"
            aria-live="polite"
            className={cx("uir-period-navigator__label", classNames?.label)}
          >
            {words}
          </Text>
          {step("next")}
        </div>
        {showToday ? (
          <Button
            size={size}
            variant="outline"
            tone="neutral"
            disabled={disabled || isAway || now.from === period.from}
            className={cx("uir-period-navigator__today", classNames?.today)}
            onClick={() => go(today())}
          >
            {t(unit === "day" ? "common.today" : "period.current")}
          </Button>
        ) : null}
        {units !== undefined && units.length > 1 ? (
          <ToggleButtonGroup
            size={size}
            label={t("period.unit")}
            value={unit}
            disabled={disabled}
            className={cx("uir-period-navigator__units", classNames?.units)}
            onValueChange={(next) => {
              if (next === null || next === unit) return;
              const chosen = next as PeriodUnit;
              setUnit(chosen);
              /* The day stays, so that a month opens at the week it was left in. */
              onUnitChange?.(chosen, of(day, chosen));
            }}
          >
            {units.map((option) => (
              <ToggleButton key={option} value={option}>
                {t(`period.${option}`)}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        ) : null}
      </div>
    );
  }
);
