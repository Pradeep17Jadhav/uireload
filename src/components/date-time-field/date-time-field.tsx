/**
 * DateTimeField: a day and a time in one field, typed or picked.
 *
 * The value is a local date and time with no zone, the same text a native `datetime-local` input gives.
 */

import { forwardRef } from "react";
import {
  CalendarPanel,
  cx,
  formatDate,
  formatTime,
  fromISO,
  fromISOTime,
  parseDate,
  parseTime,
  partProps,
  today,
  toISO,
  toISOTime,
  useTranslator,
  useDefaultProps,
  usesHour12,
  useLocale,
} from "../../internal";
import { PickerField } from "../../internal/picker-field";
import { Popover } from "../popover";
import { TimePanel } from "../../internal/time-panel";
import { Button } from "../button";
import type { DateTimeFieldProps } from "./date-time-field.types";

/** The last second of a day. */
const DAY_END = 24 * 3600 - 1;

/** The time at the end of a typed text: "14:30", "2:30 PM", "PM 2:30" or "1430". */
const TIME_AT_END =
  /(?:^|[\s,T])((?:[^\d\s,]+\s*)?\d{1,2}[:.h]\d{1,2}(?:[:.]\d{1,2})?(?:\s*[^\d]+)?|(?:[^\d\s,]+\s*)?\d{1,2}\s*[ap]\.?\s?m?\.?|\d{3,4})\s*$/iu;

interface Moment {
  date: Date;
  time: number;
}

/** `YYYY-MM-DDTHH:mm` to its two halves. A date alone takes the time given in `missing`. */
function split(iso: string | null | undefined, missing: number): Moment | null {
  const [day, clock] = (iso ?? "").split(/[T ]/);
  const date = fromISO(day);
  if (date === null) return null;
  const time = clock === undefined ? missing : fromISOTime(clock);
  return time === null ? null : { date, time };
}

/**
 * A day and a time in one field, with a calendar and a clock in its popup.
 *
 * **Use when** a form needs one moment: a deadline, a publishing time, an appointment.
 *
 * **Use instead:** `DateField` for a day, `TimeField` for a time of day, `DateRangeField` for a start and
 * an end.
 *
 * **Note:** the value has no time zone: `"2026-03-15T14:30"`. Add one where you save it.
 *
 * @example
 * ```tsx
 * import { DateTimeField } from "uireload/components/date-time-field";
 *
 * <DateTimeField
 *   label="Publish on"
 *   defaultValue="2026-03-15T14:30"
 *   min="2026-01-01"
 *   onValueChange={(moment) => console.log(moment)} // "2026-03-16T09:00", or null
 * />;
 * ```
 */
export const DateTimeField = forwardRef<HTMLInputElement, DateTimeFieldProps>(
  function DateTimeField(inProps, ref) {
    const {
      value,
      defaultValue = null,
      onValueChange,
      format: pattern = "DD/MM/YYYY",
      hour12: hour12Prop,
      seconds = false,
      minuteStep = 5,
      min: minProp,
      max: maxProp,
      defaultTime = "09:00",
      shouldDisableDate,
      marks,
      renderDay,
      presets,
      showWeekNumbers = false,
      locale: localeProp,
      weekStartsOn,
      label,
      floatingLabel,
      helperText,
      invalidText,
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
    } = useDefaultProps("DateTimeField", inProps);
    const locale = useLocale(localeProp);
    const t = useTranslator(messages, locale);

    const hour12 = hour12Prop ?? (locale === undefined ? false : usesHour12(locale));
    const clock = { hour12, seconds, locale };
    const min = split(minProp, 0);
    const max = split(maxProp, DAY_END);

    const toValue = ({ date, time }: Moment): string =>
      `${toISO(date)}T${toISOTime(time, seconds)}`;
    const write = ({ date, time }: Moment): string =>
      `${formatDate(date, pattern, locale)} ${formatTime(time, clock)}`;

    /** The allowed times of one day. A limit cuts into the first and the last day only. */
    const earliest = (date: Date): number | null =>
      min !== null && toISO(date) === toISO(min.date) ? min.time : null;
    const latest = (date: Date): number | null =>
      max !== null && toISO(date) === toISO(max.date) ? max.time : null;
    const allowed = ({ date, time }: Moment): boolean =>
      (min === null || date > min.date || time >= (earliest(date) ?? DAY_END + 1)) &&
      (max === null || date < max.date || time <= (latest(date) ?? -1)) &&
      shouldDisableDate?.(toISO(date)) !== true;

    const read = (text: string, whole: boolean): Moment | null => {
      const match = TIME_AT_END.exec(text);
      if (match === null) return null;
      const date = parseDate(text.slice(0, match.index), pattern, locale, { fullYear: whole });
      const time = parseTime(match[1] ?? "", clock, { whole });
      return date === null || time === null ? null : { date, time };
    };

    const start = fromISOTime(defaultTime) ?? 0;
    const example = write({ date: fromISO("2026-03-15") as Date, time: 14 * 3600 + 30 * 60 });

    return (
      <PickerField
        {...rest}
        base="uir-date-time-field"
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
          const moment = split(iso, 0);
          return moment === null ? "" : write(moment);
        }}
        parse={(text, whole) => {
          const moment = read(text, whole);
          return moment === null || !allowed(moment) ? null : toValue(moment);
        }}
        problem={(text) =>
          invalidText ??
          (read(text, false) === null
            ? t("dateTimeField.invalid", { example })
            : t("dateTimeField.outOfRange"))
        }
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
        placeholder={placeholder ?? `${pattern.toLowerCase()} ${seconds ? "hh:mm:ss" : "hh:mm"}`}
        buttonLabel={t("dateTimeField.choose")}
        icon="calendar"
        t={t}
      >
        {({ value: current, pick, close }) => {
          const moment = split(current, 0);
          /** A new day keeps the time, moved inside that day's limits. */
          const pickDay = (date: Date): void => {
            const time = Math.max(moment?.time ?? start, earliest(date) ?? 0);
            pick(toValue({ date, time: Math.min(time, latest(date) ?? DAY_END) }));
          };
          const day = moment?.date ?? null;
          return (
            <>
              <div {...partProps("picker", "uir-date-time-field__picker", classNames, slotProps)}>
                <CalendarPanel
                  t={t}
                  marks={marks}
                  renderDay={renderDay}
                  showWeekNumbers={showWeekNumbers}
                  className={cx(classNames?.calendar, slotProps?.calendar?.className)}
                  mode="date"
                  value={day}
                  onSelect={pickDay}
                  min={min?.date ?? null}
                  max={max?.date ?? null}
                  isDisabled={
                    shouldDisableDate === undefined
                      ? undefined
                      : (date) => shouldDisableDate(toISO(date))
                  }
                  locale={locale}
                  weekStartsOn={weekStartsOn}
                  autoFocus
                />
                <TimePanel
                  className={cx(
                    "uir-date-time-field__time",
                    classNames?.time,
                    slotProps?.time?.className
                  )}
                  value={moment?.time ?? null}
                  onSelect={(time) => {
                    if (day !== null) {
                      pick(toValue({ date: day, time }));
                      return;
                    }
                    /* A time picked first is for today, or the nearest day that is allowed. */
                    let date = today();
                    if (min !== null && date < min.date) date = min.date;
                    if (max !== null && date > max.date) date = max.date;
                    if (allowed({ date, time })) pick(toValue({ date, time }));
                  }}
                  onDone={close}
                  format={clock}
                  minuteStep={minuteStep}
                  min={day === null ? null : earliest(day)}
                  max={day === null ? null : latest(day)}
                  openAt={start}
                  t={t}
                />
              </div>
              {presets === undefined || presets.length === 0 ? null : (
                <div
                  {...partProps("presets", "uir-date-time-field__presets", classNames, slotProps)}
                >
                  {presets.map((preset) => {
                    const read = (): string | null => {
                      const wanted =
                        typeof preset.value === "function" ? preset.value() : preset.value;
                      const at = split(wanted, start);
                      return at === null || !allowed(at) ? null : toValue(at);
                    };
                    const iso = read();
                    return (
                      <button
                        {...partProps(
                          "preset",
                          "uir-date-time-field__preset",
                          classNames,
                          slotProps
                        )}
                        key={preset.label}
                        type="button"
                        disabled={iso === null}
                        aria-pressed={iso !== null && moment !== null && iso === toValue(moment)}
                        onClick={() => {
                          /* Once more: "in an hour" is another time than when the calendar was opened. */
                          const now = read();
                          if (now === null) return;
                          pick(now);
                          close();
                        }}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              )}
              <div {...partProps("footer", "uir-date-time-field__footer", classNames, slotProps)}>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    const now = new Date();
                    const time = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
                    const at = { date: today(), time: seconds ? time : time - (time % 60) };
                    if (allowed(at)) pick(toValue(at));
                  }}
                >
                  {t("dateTimeField.now")}
                </Button>
                <Button size="sm" variant="solid" tone="primary" onClick={close}>
                  {t("dateTimeField.done")}
                </Button>
              </div>
            </>
          );
        }}
      </PickerField>
    );
  }
);
