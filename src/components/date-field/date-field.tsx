/**
 * DateField: a typed date entry with a calendar popup.
 *
 * The text is the source of truth while typing; the ISO value is reported only once the
 * text is a complete, valid, in-range date, and the text is re-formatted on blur. Values
 * in and out are ISO strings, so no time zone is ever involved. No date library.
 */

import { forwardRef, useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  CalendarPanel,
  composeRefs,
  cx,
  formatDate,
  fromISO,
  fromISOUpper,
  outOfRange,
  parseDate,
  partProps,
  toISO,
  toISOMonth,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useSafeId,
} from "../../internal";
import { BASE_MESSAGES, formatMessage, resolveMessage } from "../../i18n";
import { Popover } from "../popover";
import type { DateFieldProps } from "./date-field.types";

function isRenderable(node: unknown): boolean {
  return node !== undefined && node !== null && node !== false;
}

/**
 * A date input the user can type into, with a calendar popup.
 *
 * **Use when** a form needs one date.
 *
 * **Use instead:** `DateRangeField` for a start and an end, `MonthPicker` for a month,
 * `Calendar` when the calendar should always be
 * visible.
 *
 * **Note:** Values are ISO strings (`"2026-03-15"`) or `null`, never `Date` objects. `format`
 * only changes what is displayed.
 *
 * @example
 * ```tsx
 * import { DateField } from "uireload/components/date-field";
 *
 * <DateField
 *   label="Start date"
 *   min="2026-01-01"
 *   onChange={(date) => console.log(date)} // "2026-03-15", or null when cleared
 * />;
 * ```
 */
export const DateField = forwardRef<HTMLInputElement, DateFieldProps>(
  function DateField(inProps, ref) {
    const field = useFieldContext();
    const {
      value: valueProp,
      defaultValue = null,
      onChange,
      granularity = "day",
      format: formatProp,
      min,
      max,
      shouldDisableDate,
      locale,
      weekStartsOn,
      openTo,
      closeOnSelect = true,
      label,
      helperText,
      invalidDateText,
      invalid: invalidProp = field?.invalid ?? false,
      required = field?.required ?? false,
      disabled = field?.disabled ?? false,
      readOnly = false,
      size = "md",
      fullWidth = false,
      classNames,
      slotProps,
      className,
      style,
      id: idProp,
      placeholder,
      name,
      onBlur,
      onKeyDown,
      ...rest
    } = useDefaultProps("DateField", inProps);

    const month = granularity === "month";
    const pattern = formatProp ?? (month ? "MMMM YYYY" : "DD/MM/YYYY");
    const generated = useSafeId(month ? "uir-month" : "uir-date");
    const id = idProp ?? field?.id ?? generated;

    // A month field compares months, so a lower bound in the middle of one still allows that month.
    const minDate = fromISO(month ? min?.slice(0, 7) : min);
    const maxDate = fromISOUpper(max);

    const [value, setValue] = useControllableState<string | null>({
      value: valueProp === "" ? null : valueProp,
      defaultValue: defaultValue === "" ? null : defaultValue,
      onChange,
    });

    const display = useCallback(
      (iso: string | null) => {
        const date = fromISO(iso);
        return date === null ? "" : formatDate(date, pattern, locale);
      },
      [locale, pattern]
    );

    const [text, setText] = useState(() => display(value));
    const [badText, setBadText] = useState(false);
    const [open, setOpen] = useState(false);
    const editing = useRef(false);

    /* Follow outside value changes, unless the user is mid-edit. */
    useEffect(() => {
      if (editing.current) return;
      setText(display(value));
      setBadText(false);
    }, [display, value]);

    const disabledDay = useCallback(
      (date: Date) => shouldDisableDate?.(toISO(date)) ?? false,
      [shouldDisableDate]
    );

    const toValue = (date: Date) => (month ? toISOMonth(date) : toISO(date));

    const acceptable = (date: Date | null): date is Date =>
      date !== null && !outOfRange(date, minDate, maxDate) && !(!month && disabledDay(date));

    const controlRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const buttonRef = useRef<HTMLButtonElement | null>(null);

    const commitText = () => {
      // Nothing was typed, so there is nothing to read back. A name the parser cannot take apart, or a
      // value outside the limits, is not the user's mistake.
      if (!editing.current) return;
      editing.current = false;
      if (text.trim() === "") {
        setBadText(false);
        if (value !== null) setValue(null);
        return;
      }
      const date = parseDate(text, pattern, locale);
      if (acceptable(date)) {
        setBadText(false);
        const next = toValue(date);
        if (next !== value) setValue(next);
        setText(formatDate(date, pattern, locale));
      } else {
        setBadText(true);
      }
    };

    const pick = (date: Date) => {
      editing.current = false;
      setBadText(false);
      setValue(toValue(date));
      setText(formatDate(date, pattern, locale));
      if (closeOnSelect) {
        setOpen(false);
        inputRef.current?.focus({ preventScroll: true });
      }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.nativeEvent.isComposing) return;
      if (event.key === "ArrowDown" && event.altKey && !disabled && !readOnly) {
        event.preventDefault();
        setOpen(true);
      } else if (event.key === "Enter") {
        commitText();
      }
    };

    const invalid = invalidProp || badText;
    const helperContent = badText
      ? (invalidDateText ??
        outOfRangeText(parseDate(text, pattern, locale), minDate, maxDate) ??
        formatMessage(resolveMessage(undefined, BASE_MESSAGES, "date.invalid"), {
          format: pattern,
        }))
      : helperText;
    const hasHelper = isRenderable(helperContent);
    const helperId = hasHelper ? `${id}-helper` : field?.helperId;
    const chooseLabel = resolveMessage(
      undefined,
      BASE_MESSAGES,
      month ? "date.chooseMonth" : "date.choose"
    );

    return (
      <div
        {...partProps("root", "uir-date-field", classNames, slotProps, className)}
        style={{ ...slotProps?.root?.style, ...style }}
        data-size={size}
        data-granularity={granularity}
        data-open={open ? "" : undefined}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-full-width={fullWidth ? "" : undefined}
      >
        {isRenderable(label) ? (
          <label
            {...partProps("label", "uir-date-field__label", classNames, slotProps)}
            htmlFor={id}
          >
            {label}
            {required ? (
              <>
                <span aria-hidden="true" className="uir-date-field__required">
                  {" *"}
                </span>
                <span className="uir-visually-hidden">
                  {` ${resolveMessage(undefined, BASE_MESSAGES, "common.required")}`}
                </span>
              </>
            ) : null}
          </label>
        ) : null}

        <div
          {...partProps("control", "uir-date-field__control", classNames, slotProps)}
          ref={controlRef}
        >
          <input
            {...slotProps?.input}
            {...rest}
            ref={composeRefs(ref, inputRef)}
            id={id}
            className={cx("uir-date-field__input", classNames?.input, slotProps?.input?.className)}
            type="text"
            inputMode={pattern.includes("MMM") ? "text" : "numeric"}
            autoComplete="off"
            placeholder={placeholder ?? pattern.toLowerCase()}
            value={text}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            aria-invalid={invalid ? true : rest["aria-invalid"]}
            aria-describedby={rest["aria-describedby"] ?? helperId}
            onChange={(event) => {
              editing.current = true;
              const next = event.target.value;
              setText(next);
              setBadText(false);
              const date = parseDate(next, pattern, locale, { fullYear: true });
              if (acceptable(date)) {
                const iso = toValue(date);
                if (iso !== value) setValue(iso);
              } else if (next.trim() === "" && value !== null) {
                setValue(null);
              }
            }}
            onBlur={(event) => {
              onBlur?.(event);
              commitText();
            }}
            onKeyDown={handleKeyDown}
          />
          <button
            {...partProps("button", "uir-date-field__button", classNames, slotProps)}
            ref={buttonRef}
            type="button"
            aria-label={chooseLabel}
            aria-haspopup="dialog"
            aria-expanded={open}
            disabled={disabled || readOnly}
            onClick={() => setOpen((current) => !current)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <rect x="3.875" y="5.375" width="16.25" height="14.75" rx="2.5" />
              <path d="M3.875 10h16.25M8 3.5v3.5M16 3.5v3.5" />
            </svg>
          </button>
        </div>

        {hasHelper ? (
          <div
            {...partProps("helper", "uir-date-field__helper", classNames, slotProps)}
            id={helperId}
            aria-live={badText ? "polite" : undefined}
          >
            {helperContent}
          </div>
        ) : null}

        {name === undefined ? null : (
          <input type="hidden" name={name} value={value ?? ""} disabled={disabled} />
        )}

        <Popover
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            if (!next) buttonRef.current?.focus({ preventScroll: true });
          }}
          anchor={controlRef}
          placement="bottom"
          align="start"
          offset={4}
          autoFocus={false}
          restoreFocus={false}
          className={cx("uir-date-field__popover", classNames?.popup, slotProps?.popup?.className)}
          label={chooseLabel}
        >
          <CalendarPanel
            className={cx(classNames?.calendar, slotProps?.calendar?.className)}
            mode={month ? "month" : "date"}
            value={fromISO(value)}
            onSelect={pick}
            min={minDate}
            max={maxDate}
            isDisabled={shouldDisableDate === undefined ? undefined : disabledDay}
            locale={locale}
            weekStartsOn={weekStartsOn}
            initialView={openTo}
            autoFocus
          />
        </Popover>
      </div>
    );
  }
);

function outOfRangeText(date: Date | null, min: Date | null, max: Date | null): string | undefined {
  if (date === null || !outOfRange(date, min, max)) return undefined;
  return resolveMessage(undefined, BASE_MESSAGES, "date.outOfRange");
}
