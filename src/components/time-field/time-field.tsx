/**
 * TimeField: a typed time with a picker.
 *
 * The frame, with its typing rules, is shared with `DateTimeField`. This file knows what a time is.
 */

import { forwardRef } from "react";
import {
  formatTime,
  fromISOTime,
  parseTime,
  partProps,
  toISOTime,
  useTranslator,
  useDefaultProps,
  usesHour12,
  useLocale,
} from "../../internal";
import { PickerField } from "../../internal/picker-field";
import { Popover } from "../popover";
import { TimePanel } from "../../internal/time-panel";
import type { TimeFieldProps } from "./time-field.types";

/**
 * A time that can be typed or picked, on a 12 or 24-hour clock.
 *
 * **Use when** a form needs a time of day: opening hours, a reminder, the start of a meeting.
 *
 * **Use instead:** `DateTimeField` for a day and a time, `NumberField` for a length of time.
 *
 * **Note:** the value is always `"HH:mm"` on a 24-hour clock, whatever the field shows.
 *
 * @example
 * ```tsx
 * import { TimeField } from "uireload/components/time-field";
 *
 * <TimeField
 *   label="Starts at"
 *   defaultValue="09:30"
 *   min="08:00"
 *   max="18:00"
 *   onValueChange={(time) => console.log(time)} // "14:05", or null when cleared
 * />;
 * ```
 */
export const TimeField = forwardRef<HTMLInputElement, TimeFieldProps>(
  function TimeField(inProps, ref) {
    const {
      value,
      defaultValue = null,
      onValueChange,
      hour12: hour12Prop,
      seconds = false,
      minuteStep = 5,
      min: minProp,
      max: maxProp,
      shouldDisableTime,
      openTo,
      locale: localeProp,
      label,
      floatingLabel,
      helperText,
      invalidTimeText,
      invalid,
      status,
      size = "md",
      fullWidth = false,
      clearable = false,
      messages,
      classNames,
      slotProps,
      placeholder,
      ...rest
    } = useDefaultProps("TimeField", inProps);
    const locale = useLocale(localeProp);
    const t = useTranslator(messages, locale);

    const hour12 = hour12Prop ?? (locale === undefined ? false : usesHour12(locale));
    const format = { hour12, seconds, locale };
    const min = fromISOTime(minProp);
    const max = fromISOTime(maxProp);
    const isOff =
      shouldDisableTime === undefined
        ? undefined
        : (time: number) => shouldDisableTime(toISOTime(time, seconds));
    const allowed = (time: number): boolean =>
      (min === null || time >= min) && (max === null || time <= max) && isOff?.(time) !== true;

    const parse = (text: string, whole: boolean): string | null => {
      const time = parseTime(text, format, { whole });
      return time === null || !allowed(time) ? null : toISOTime(time, seconds);
    };

    const example = formatTime(14 * 3600 + 30 * 60, format);
    const problem = (text: string): string => {
      const time = parseTime(text, format);
      if (time === null) return t("timeField.invalid", { example });
      if ((min === null || time >= min) && (max === null || time <= max)) {
        return t("timeField.unavailable");
      }
      const from = min === null ? null : formatTime(min, format);
      const to = max === null ? null : formatTime(max, format);
      if (from !== null && to !== null) return t("timeField.between", { min: from, max: to });
      return from !== null
        ? t("timeField.tooEarly", { min: from })
        : t("timeField.tooLate", { max: to ?? "" });
    };

    return (
      <PickerField
        {...rest}
        base="uir-time-field"
        inputRef={ref}
        surface={(popup) => (
          <Popover
            {...popup}
            placement="bottom"
            align="start"
            offset={4}
            autoFocus={false}
            restoreFocus={false}
          />
        )}
        value={value}
        defaultValue={defaultValue}
        onChange={onValueChange}
        display={(iso) => {
          const time = fromISOTime(iso);
          return time === null ? "" : formatTime(time, format);
        }}
        parse={parse}
        problem={(text) => invalidTimeText ?? problem(text)}
        label={label}
        floatingLabel={floatingLabel}
        helperText={helperText}
        invalid={invalid}
        status={status}
        size={size}
        fullWidth={fullWidth}
        clearable={clearable}
        classNames={classNames}
        slotProps={slotProps}
        placeholder={placeholder ?? (hour12 ? example : seconds ? "hh:mm:ss" : "hh:mm")}
        inputMode={rest.inputMode ?? (hour12 ? "text" : "numeric")}
        buttonLabel={t("timeField.choose")}
        icon="clock"
        t={t}
      >
        {({ value: current, pick, close }) => (
          <TimePanel
            className={partProps("time", "uir-time-field__time", classNames, slotProps).className}
            value={fromISOTime(current)}
            onSelect={(time) => pick(toISOTime(time, seconds))}
            onDone={close}
            format={format}
            minuteStep={minuteStep}
            min={min}
            max={max}
            isDisabled={isOff}
            openAt={fromISOTime(openTo)}
            t={t}
            autoFocus
          />
        )}
      </PickerField>
    );
  }
);
