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
  FloatingNotch,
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
  useFormReset,
  useInvalidText,
  useTranslator,
  useLocale,
  withStatus,
  isRenderable,
} from "../../internal";
import { Popover } from "../popover";
import type { DateFieldProps } from "./date-field.types";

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
 *   onValueChange={(date) => console.log(date)} // "2026-03-15", or null when cleared
 * />;
 * ```
 */
export const DateField = forwardRef<HTMLInputElement, DateFieldProps>(
  function DateField(inProps, ref) {
    const field = useFieldContext();
    const {
      value: valueProp,
      defaultValue = null,
      onValueChange,
      granularity = "day",
      format: formatProp,
      min,
      max,
      shouldDisableDate,
      marks,
      renderDay,
      presets,
      showWeekNumbers = false,
      clearable = false,
      locale: localeProp,
      weekStartsOn,
      openTo,
      closeOnSelect = true,
      label,
      floatingLabel = false,
      helperText,
      status: statusProp,
      invalidDateText,
      onInvalidChange,
      invalid: invalidProp = field?.invalid ?? false,
      required = field?.required ?? false,
      disabled = field?.disabled ?? false,
      readOnly = false,
      size = "md",
      fullWidth = false,
      classNames,
      slotProps,
      messages,
      className,
      style,
      id: idProp,
      placeholder,
      name,
      onBlur,
      onKeyDown,
      ...rest
    } = useDefaultProps("DateField", inProps);
    const locale = useLocale(localeProp);
    const t = useTranslator(messages, locale);

    const month = granularity === "month";
    const pattern = formatProp ?? (month ? "MMMM YYYY" : "DD/MM/YYYY");
    const generated = useSafeId(month ? "uir-month" : "uir-date");
    const id = idProp ?? field?.id ?? generated;

    // A month field compares months, so a lower bound in the middle of one still allows that month.
    const minDate = fromISO(month ? min?.slice(0, 7) : min);
    const maxDate = fromISOUpper(max);

    const [value, setValue, resetValue] = useControllableState<string | null>({
      value: valueProp === "" ? null : valueProp,
      defaultValue: defaultValue === "" ? null : defaultValue,
      onChange: onValueChange,
    });

    const display = useCallback(
      (iso: string | null) => {
        const date = fromISO(iso);
        return date === null ? "" : formatDate(date, pattern, locale);
      },
      [locale, pattern]
    );

    const [text, setText] = useState(() => display(value));
    const [badText, setBadText] = useInvalidText(onInvalidChange);
    const [open, setOpen] = useState(false);
    const editing = useRef(false);

    /* Follow outside value changes, unless the user is mid-edit. */
    useEffect(() => {
      if (editing.current) return;
      setText(display(value));
      setBadText(false, display(value));
    }, [display, setBadText, value]);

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

    /* The text is put back too: it may be a wrong date, with the value never having changed. */
    useFormReset(inputRef, () => {
      editing.current = false;
      setBadText(false, "");
      setText(display(valueProp === undefined ? (defaultValue ?? null) : value));
      resetValue();
    });

    const commitText = () => {
      // Nothing was typed, so there is nothing to read back. A name the parser cannot take apart, or a
      // value outside the limits, is not the user's mistake.
      if (!editing.current) return;
      editing.current = false;
      if (text.trim() === "") {
        setBadText(false, "");
        if (value !== null) setValue(null);
        return;
      }
      const date = parseDate(text, pattern, locale);
      if (acceptable(date)) {
        setBadText(false, text);
        const next = toValue(date);
        if (next !== value) setValue(next);
        setText(formatDate(date, pattern, locale));
      } else {
        setBadText(true, text);
      }
    };

    const pick = (date: Date) => {
      editing.current = false;
      setBadText(false, formatDate(date, pattern, locale));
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
    const typedDate = badText ? parseDate(text, pattern, locale) : null;
    const helperContent = badText
      ? (invalidDateText ??
        (typedDate !== null && outOfRange(typedDate, minDate, maxDate)
          ? t("date.outOfRange")
          : undefined) ??
        t("date.invalid", {
          format: pattern,
        }))
      : withStatus(invalid ? undefined : statusProp, helperText, t);
    const status = invalid ? undefined : (statusProp ?? field?.status);
    const hasHelper = isRenderable(helperContent);
    const helperId = hasHelper ? `${id}-helper` : field?.helperId;
    const chooseLabel = t(month ? "date.chooseMonth" : "date.choose");

    const hasLabel = isRenderable(label);
    /* The outline of a floating label is drawn by `FloatingNotch`, so that nothing crosses the label. */
    const floating = floatingLabel && hasLabel;
    const raised = floating && (open || text !== "");
    const labelElement = hasLabel ? (
      <label
        {...partProps(
          "label",
          cx("uir-date-field__label", floating && "uir-floating-notch__label"),
          classNames,
          slotProps
        )}
        htmlFor={id}
      >
        {label}
        {required ? (
          <>
            <span aria-hidden="true" className="uir-date-field__required">
              {" *"}
            </span>
            <span className="uir-visually-hidden">{` ${t("common.required")}`}</span>
          </>
        ) : null}
      </label>
    ) : null;

    return (
      <div
        {...partProps("root", "uir-date-field", classNames, slotProps, className)}
        style={{ ...slotProps?.root?.style, ...style }}
        data-size={size}
        data-granularity={granularity}
        data-open={open ? "" : undefined}
        data-invalid={invalid ? "" : undefined}
        data-status={status}
        data-disabled={disabled ? "" : undefined}
        data-full-width={fullWidth ? "" : undefined}
        data-floating-label={floating ? "" : undefined}
      >
        {floating ? null : labelElement}

        <div
          {...partProps("control", "uir-date-field__control", classNames, slotProps)}
          ref={controlRef}
          data-floating-notch={floating ? "" : undefined}
          data-notch-raised={raised ? "" : undefined}
          data-notch-inert={floating && disabled ? "" : undefined}
        >
          {floating ? labelElement : null}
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
              setBadText(false, next);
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
          {clearable && value !== null && !disabled && !readOnly ? (
            <button
              {...partProps("clear", "uir-date-field__button", classNames, slotProps)}
              type="button"
              aria-label={t("combobox.clear")}
              onClick={() => {
                editing.current = false;
                setBadText(false, "");
                setText("");
                setValue(null);
                inputRef.current?.focus({ preventScroll: true });
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m7 7 10 10M17 7 7 17" />
              </svg>
            </button>
          ) : null}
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
          {floating ? <FloatingNotch label={label} required={required} /> : null}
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
          <input
            type="hidden"
            name={name}
            form={rest.form}
            value={value ?? ""}
            disabled={disabled}
          />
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
            t={t}
            marks={marks}
            renderDay={renderDay}
            showWeekNumbers={showWeekNumbers}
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
          {presets === undefined || presets.length === 0 ? null : (
            <div {...partProps("presets", "uir-date-field__presets", classNames, slotProps)}>
              {presets.map((preset) => {
                const date = fromISO(
                  typeof preset.date === "function" ? preset.date() : preset.date
                );
                return (
                  <button
                    key={preset.label}
                    type="button"
                    className="uir-date-field__preset"
                    disabled={!acceptable(date)}
                    aria-pressed={date !== null && toValue(date) === value}
                    onClick={() => {
                      if (acceptable(date)) pick(date);
                    }}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          )}
        </Popover>
      </div>
    );
  }
);
