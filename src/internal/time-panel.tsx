/**
 * The columns of hours and minutes that `TimeField` and `DateTimeField` open.
 *
 * Each column is a `listbox` with one tab stop. The up and down arrows choose, as in a native time field,
 * and the left and right arrows change column.
 */

import { useEffect, useRef, type KeyboardEvent, type ReactElement } from "react";
import { cx } from "./classnames";
import { dayPeriods, toISOTime, type TimeFormat } from "./time";
import type { Translate } from "./translate";
import { readDirection } from "./use-direction";
import { useIsomorphicLayoutEffect } from "./use-media-query";

export interface TimePanelProps {
  /** Seconds since midnight. */
  value: number | null;
  onSelect: (time: number) => void;
  /** Enter was pressed on a choice. */
  onDone?: (() => void) | undefined;
  format: TimeFormat;
  /** Minutes between two choices. */
  minuteStep: number;
  min: number | null;
  max: number | null;
  /** Shown first, and used for the parts nobody has chosen, while there is no value. */
  openAt?: number | null | undefined;
  /** Times that cannot be chosen, in seconds. */
  isDisabled?: ((time: number) => boolean) | undefined;
  t: Translate;
  /** Move focus in once, on mount. */
  autoFocus?: boolean | undefined;
  className?: string | undefined;
}

type Unit = "hour" | "minute" | "second" | "period";

interface Column {
  unit: Unit;
  label: string;
  options: { value: number; text: string; from: number; to: number }[];
  selected: number | null;
}

const pad = (value: number): string => String(value).padStart(2, "0");
const range = (count: number, step = 1): number[] =>
  Array.from({ length: Math.ceil(count / step) }, (_, index) => index * step);

export function TimePanel({
  value,
  onSelect,
  onDone,
  format,
  minuteStep,
  min,
  max,
  openAt = null,
  isDisabled,
  t,
  autoFocus = false,
  className,
}: TimePanelProps): ReactElement {
  const rootRef = useRef<HTMLDivElement>(null);
  const low = min ?? 0;
  const high = max ?? 24 * 3600 - 1;
  const base = Math.min(Math.max(value ?? openAt ?? low, low), Math.max(low, high));
  const hour = Math.floor(base / 3600);
  const minute = Math.floor(base / 60) % 60;
  const step = Math.min(Math.max(1, Math.round(minuteStep)), 30);
  const { names, first } = dayPeriods(format.locale);

  /* `from` and `to` are the first and last second an option stands for, which is what the limits test. */
  const columns: Column[] = [
    {
      unit: "hour",
      label: t("timeField.hours"),
      selected: value === null ? null : hour,
      options: (format.hour12 ? range(12).map((at) => at + (hour < 12 ? 0 : 12)) : range(24)).map(
        (at) => ({
          value: at,
          text: format.hour12 ? String(at % 12 === 0 ? 12 : at % 12) : pad(at),
          from: at * 3600,
          to: at * 3600 + 3599,
        })
      ),
    },
    {
      unit: "minute",
      label: t("timeField.minutes"),
      selected: value === null ? null : minute,
      options: range(60, step).map((at) => ({
        value: at,
        text: pad(at),
        from: hour * 3600 + at * 60,
        to: hour * 3600 + at * 60 + (format.seconds ? 59 : 0),
      })),
    },
  ];
  if (format.seconds) {
    columns.push({
      unit: "second",
      label: t("timeField.seconds"),
      selected: value === null ? null : base % 60,
      options: range(60).map((at) => {
        const time = hour * 3600 + minute * 60 + at;
        return { value: at, text: pad(at), from: time, to: time };
      }),
    });
  }
  if (format.hour12) {
    const period: Column = {
      unit: "period",
      label: t("timeField.period"),
      selected: value === null ? null : hour < 12 ? 0 : 1,
      options: names.map((text, at) => ({
        value: at,
        text,
        from: at * 12 * 3600,
        to: (at + 1) * 12 * 3600 - 1,
      })),
    };
    if (first) columns.unshift(period);
    else columns.push(period);
  }

  /** The nearest allowed time that keeps the part just chosen. */
  const choose = (unit: Unit, part: number): void => {
    const at = { hour, minute, second: format.seconds ? base % 60 : 0 };
    if (unit === "period") at.hour = (hour % 12) + part * 12;
    else at[unit] = part;
    if (value === null && openAt === null && unit === "hour") at.minute = at.second = 0;
    let time = at.hour * 3600 + at.minute * 60 + at.second;
    if (time < low) time = format.seconds ? low : Math.ceil(low / (step * 60)) * step * 60;
    if (time > high) time = format.seconds ? high : Math.floor(high / (step * 60)) * step * 60;
    if (time < low || time > high) time = time < low ? low : high;
    if (isDisabled?.(time) === true) {
      /* Another hour keeps the minutes, unless they are off there: then it takes the nearest that are not. */
      const start = unit === "period" ? Math.floor(time / 43_200) * 43_200 : at.hour * 3600;
      const end = start + (unit === "period" ? 43_200 : 3600);
      let nearest: number | null = null;
      for (let other = start; other < end; other += step * 60) {
        if (other < low || other > high || isDisabled(other)) continue;
        if (nearest === null || Math.abs(other - time) < Math.abs(nearest - time)) nearest = other;
      }
      if (nearest === null) return;
      time = nearest;
    }
    if (time !== value) onSelect(time);
  };

  /** Whether every time that an option of a column stands for is off. */
  const isOff = (unit: Unit, option: { from: number; to: number }): boolean => {
    if (isDisabled === undefined) return false;
    const by = unit === "second" ? 1 : step * 60;
    for (let time = option.from; time <= option.to; time += by) {
      if (time >= low && time <= high && !isDisabled(time)) return false;
    }
    return true;
  };

  const optionsOf = (list: Element): HTMLElement[] =>
    Array.from(list.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled])'));

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>, unit: Unit): void => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const list = event.currentTarget.parentElement as HTMLElement;
    const options = optionsOf(list);
    const at = options.indexOf(event.currentTarget);
    const goTo = (option: HTMLElement | undefined): void => {
      if (option === undefined) return;
      option.focus({ preventScroll: true });
      choose(unit, Number(option.dataset["value"]));
    };
    switch (event.key) {
      case "ArrowDown":
        goTo(options[(at + 1) % options.length]);
        break;
      case "ArrowUp":
        goTo(options.at(at - 1));
        break;
      case "Home":
        goTo(options[0]);
        break;
      case "End":
        goTo(options.at(-1));
        break;
      case "ArrowLeft":
      case "ArrowRight": {
        const lists = Array.from(rootRef.current?.querySelectorAll('[role="listbox"]') ?? []);
        const forward = (event.key === "ArrowRight") === (readDirection(list) === "ltr");
        const next = lists[lists.indexOf(list) + (forward ? 1 : -1)];
        next?.querySelector<HTMLElement>('[tabindex="0"]')?.focus({ preventScroll: true });
        break;
      }
      case "Enter":
      case " ":
        if (at !== -1) choose(unit, Number(event.currentTarget.dataset["value"]));
        if (event.key === "Enter") onDone?.();
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  /* Keeps each choice in view by scrolling its own column. `scrollIntoView` would move the page as well. */
  useIsomorphicLayoutEffect(() => {
    for (const list of rootRef.current?.querySelectorAll<HTMLElement>('[role="listbox"]') ?? []) {
      const option = list.querySelector<HTMLElement>('[tabindex="0"]');
      if (option !== null) {
        list.scrollTop = option.offsetTop - (list.clientHeight - option.offsetHeight) / 2;
      }
    }
  }, [value]);

  useEffect(() => {
    if (!autoFocus) return;
    rootRef.current
      ?.querySelector<HTMLElement>('[data-unit="hour"] [tabindex="0"]')
      ?.focus({ preventScroll: true });
    // Only when it opens: focus stays where the user has moved it after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={rootRef} className={cx("uir-time-panel", className)}>
      {columns.map(({ unit, label, options, selected }) => {
        const allowed = options.filter(
          (option) => option.to >= low && option.from <= high && !isOff(unit, option)
        );
        const wanted = { hour, minute, second: base % 60, period: hour < 12 ? 0 : 1 }[unit];
        /* A minute that is not one of the steps has no row, so the nearest row takes its tab stop. */
        const stop = allowed.reduce<number | undefined>(
          (best, option) =>
            best === undefined || Math.abs(option.value - wanted) < Math.abs(best - wanted)
              ? option.value
              : best,
          undefined
        );
        return (
          <div
            key={unit}
            role="listbox"
            aria-label={label}
            className="uir-time-panel__column"
            data-unit={unit}
          >
            {options.map((option) => {
              const disabled = !allowed.includes(option);
              return (
                <div
                  key={option.value}
                  role="option"
                  aria-selected={option.value === selected}
                  aria-disabled={disabled || undefined}
                  tabIndex={option.value === stop ? 0 : -1}
                  className="uir-time-panel__option"
                  data-value={option.value}
                  data-selected={option.value === selected ? "" : undefined}
                  onClick={disabled ? undefined : () => choose(unit, option.value)}
                  onKeyDown={(event) => handleKeyDown(event, unit)}
                >
                  {option.text}
                </div>
              );
            })}
          </div>
        );
      })}
      <span className="uir-visually-hidden" aria-live="polite">
        {value === null ? "" : toISOTime(value, format.seconds)}
      </span>
    </div>
  );
}
