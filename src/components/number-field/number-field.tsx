/** NumberField: a text field for numbers, with step buttons, limits and locale formatting. */

import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { activeElementOf } from "../../internal/dom";
import {
  composeRefs,
  cx,
  glyph,
  isRenderable,
  partProps,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useSafeId,
  useFormReset,
  useLocale,
  withStatus,
  numberFormat,
  decimalsOf,
} from "../../internal";
import { fieldLabel } from "../../internal/field-label";
import { clampNumber, parseNumber, roundTo, snap } from "./number";
import type { NumberFieldProps } from "./number-field.types";

/* How long a button is held before it repeats, and the time between repeats, in milliseconds. */
const REPEAT_DELAY = 400;
const REPEAT_EVERY = 60;

/**
 * A field for a number, with buttons to step it, limits, and formatting for a locale.
 *
 * **Use when** the value is an amount: a quantity, a price, a percentage.
 *
 * **Use instead:** `Textbox` for digits that are not an amount, such as a phone or card number;
 * `Slider` when an approximate value is enough.
 *
 * **Note:** decimals follow `format` or `step`, so the default `step` of 1 keeps whole numbers. Set
 * `precision` to allow more. A percentage is a fraction: `0.25` shows as 25%.
 *
 * @example
 * ```tsx
 * import { NumberField } from "uireload/components/number-field";
 *
 * <NumberField
 *   label="Budget"
 *   defaultValue={25000}
 *   min={0}
 *   step={500}
 *   locale="en-IN"
 *   format={{ style: "currency", currency: "INR", maximumFractionDigits: 0 }}
 *   onValueChange={(value) => console.log(value)}
 * />;
 * ```
 */
export const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(
  function NumberField(inProps, ref) {
    const field = useFieldContext();
    const {
      value: valueProp,
      defaultValue = null,
      onValueChange,
      min,
      max,
      step = 1,
      largeStep = step * 10,
      snapToStep = false,
      precision: precisionProp,
      format,
      locale: localeProp,
      clamp = true,
      controls = "stacked",
      changeOnWheel = false,
      selectOnFocus = false,
      align = "start",
      label,
      floatingLabel = false,
      helperText,
      status: statusProp,
      invalid: invalidProp = field?.invalid ?? false,
      required = field?.required ?? false,
      disabled = field?.disabled ?? false,
      readOnly = false,
      startAdornment,
      endAdornment,
      tone = "primary",
      size = "md",
      fullWidth = false,
      name,
      messages,
      classNames,
      slotProps,
      className,
      style,
      id: idProp,
      onFocus,
      onBlur,
      onKeyDown,
      ...rest
    } = useDefaultProps("NumberField", inProps);
    const locale = useLocale(localeProp);
    const t = useTranslator(messages, locale);

    const generated = useSafeId("uir-number");
    const id = idProp ?? field?.id ?? generated;

    const [value, setValue, resetValue] = useControllableState<number | null>({
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
    });

    /* A format object is usually written inline, so its content is the dependency, not its identity. */
    const formatKey = JSON.stringify(format);
    const { precision, display, edit } = useMemo(() => {
      const stable =
        formatKey === undefined ? undefined : (JSON.parse(formatKey) as Intl.NumberFormatOptions);
      const percent = stable?.style === "percent";
      const written = numberFormat(locale, stable);
      const places =
        precisionProp ??
        Math.max(
          decimalsOf(step),
          stable === undefined
            ? 0
            : (written.resolvedOptions().maximumFractionDigits ?? 0) + (percent ? 2 : 0)
        );
      const formatter = numberFormat(locale, {
        maximumFractionDigits: Math.max(0, Math.min(percent ? places - 2 : places, 20)),
        ...stable,
      });
      const editor = numberFormat(locale, {
        useGrouping: false,
        maximumFractionDigits: 20,
      });
      return {
        precision: places,
        display: (number: number) => formatter.format(number),
        edit: (number: number) =>
          editor.format(percent ? roundTo(number * 100, Math.max(places - 2, 0)) : number),
      };
    }, [formatKey, locale, precisionProp, step]);

    /* What is being typed. `null` while the field shows its value instead. */
    const [draft, setDraft] = useState<string | null>(null);
    const [badText, setBadText] = useState(false);
    const [focused, setFocused] = useState(false);
    const reported = useRef(value);
    const report = useCallback(
      (next: number | null) => {
        reported.current = next;
        setValue(next);
      },
      [setValue]
    );

    /* A value that did not come from here replaces what was typed. */
    useEffect(() => {
      if (Object.is(value, reported.current)) return;
      reported.current = value;
      setDraft(null);
      setBadText(false);
    }, [value]);

    const tidy = (number: number): number => {
      const rounded = roundTo(number, precision);
      return snapToStep ? snap(rounded, step, min ?? 0) : rounded;
    };

    const type = (text: string): void => {
      setDraft(text);
      setBadText(false);
      if (text.trim() === "") {
        report(null);
        return;
      }
      const parsed = parseNumber(text, locale, format);
      if (parsed === null) return;
      const next = roundTo(parsed, precision);
      /* On the way to 25, "2" may be below the minimum. That is not a value to report yet. */
      if (!clamp || clampNumber(next, min, max) === next) report(next);
    };

    const commit = (): void => {
      if (draft === null) return;
      if (draft.trim() === "") {
        setDraft(null);
        return;
      }
      const parsed = parseNumber(draft, locale, format);
      if (parsed === null) {
        setBadText(true);
        return;
      }
      const next = tidy(parsed);
      report(clamp ? clampNumber(next, min, max) : next);
      setDraft(null);
    };

    const locked = disabled || readOnly;
    const change = (amount: number): void => {
      if (locked) return;
      setValue((current) => {
        const typed = draft === null ? null : parseNumber(draft, locale, format);
        const from = (reported.current === current ? typed : null) ?? current ?? 0;
        const places = Math.max(precision, decimalsOf(amount));
        const moved = roundTo(from + amount, places);
        const next = clampNumber(snapToStep ? snap(moved, step, min ?? 0) : moved, min, max);
        reported.current = next;
        return next;
      });
      setDraft(null);
      setBadText(false);
    };

    const inputRef = useRef<HTMLInputElement | null>(null);
    useFormReset(inputRef, () => {
      setDraft(null);
      setBadText(false);
      resetValue();
    });
    const changeRef = useRef(change);
    changeRef.current = change;

    /* Holding a button repeats. The timers read the latest `change`, so limits still apply. */
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const stop = useCallback(() => clearTimeout(timer.current), []);
    useEffect(() => stop, [stop]);
    const pressed = useRef(false);
    const hold = (amount: number) => (event: PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0 || locked) return;
      /* Keeps the focus where it is, so a phone does not open its keyboard for a button press. */
      event.preventDefault();
      if (event.pointerType === "mouse") inputRef.current?.focus();
      pressed.current = true;
      changeRef.current(amount);
      const repeat = (): void => {
        changeRef.current(amount);
        timer.current = setTimeout(repeat, REPEAT_EVERY);
      };
      stop();
      timer.current = setTimeout(repeat, REPEAT_DELAY);

      /* On the window: at a limit the button turns itself off, and a disabled button hears no release. */
      const view = event.currentTarget.ownerDocument.defaultView ?? window;
      const release = (): void => {
        stop();
        view.removeEventListener("pointerup", release);
        view.removeEventListener("pointercancel", release);
        /* After the click this release makes, if it makes one. */
        setTimeout(() => {
          pressed.current = false;
        });
      };
      view.addEventListener("pointerup", release);
      view.addEventListener("pointercancel", release);
    };
    /* A click with no press before it comes from assistive technology. */
    const click = (amount: number) => (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      if (!pressed.current) change(amount);
      pressed.current = false;
    };

    useEffect(() => {
      const input = inputRef.current;
      if (!changeOnWheel || input === null) return;
      /* Attached by hand, because React's wheel listener cannot stop the page from scrolling. */
      const onWheel = (event: WheelEvent): void => {
        if (activeElementOf(input) !== input || event.deltaY === 0) return;
        event.preventDefault();
        changeRef.current(event.deltaY < 0 ? step : -step);
      };
      input.addEventListener("wheel", onWheel, { passive: false });
      return () => input.removeEventListener("wheel", onWheel);
    }, [changeOnWheel, step]);

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
      onKeyDown?.(event);
      if (event.defaultPrevented || locked || event.nativeEvent.isComposing) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const amount = event.shiftKey ? largeStep : step;
      switch (event.key) {
        case "ArrowUp":
          change(amount);
          break;
        case "ArrowDown":
          change(-amount);
          break;
        case "PageUp":
          change(largeStep);
          break;
        case "PageDown":
          change(-largeStep);
          break;
        case "Home":
        case "End": {
          const limit = event.key === "Home" ? min : max;
          if (limit === undefined || event.shiftKey) return;
          report(limit);
          setDraft(null);
          setBadText(false);
          break;
        }
        case "Enter":
          commit();
          return;
        default:
          return;
      }
      event.preventDefault();
    };

    const below = value !== null && min !== undefined && value < min;
    const above = value !== null && max !== undefined && value > max;
    const outside = !clamp && !focused && (below || above);
    const invalid = invalidProp || badText || outside;
    const problem = badText
      ? t("numberField.invalid")
      : outside
        ? below
          ? t("numberField.belowMin", { min: display(min) })
          : t("numberField.aboveMax", { max: display(max as number) })
        : undefined;
    const status = invalid ? undefined : (statusProp ?? field?.status);
    const helper = problem ?? withStatus(invalid ? undefined : statusProp, helperText, t);
    const hasHelper = isRenderable(helper);
    const helperId = hasHelper ? `${id}-helper` : field?.helperId;

    const text = draft ?? (value === null ? "" : focused ? edit(value) : display(value));

    const button = (part: "increment" | "decrement") => {
      const up = part === "increment";
      const amount = up ? step : -step;
      const atLimit =
        value !== null &&
        (up ? max !== undefined && value >= max : min !== undefined && value <= min);
      return (
        <button
          {...partProps(part, "uir-number-field__button", classNames, slotProps)}
          type="button"
          data-action={part}
          /* The arrow keys do the same, so the buttons stay out of the tab order. */
          tabIndex={-1}
          aria-label={t(up ? "numberField.increment" : "numberField.decrement")}
          aria-controls={id}
          disabled={locked || atLimit}
          onPointerDown={hold(amount)}
          onPointerLeave={stop}
          onContextMenu={(event) => event.preventDefault()}
          onClick={click(amount)}
        >
          {glyph(controls === "stacked" ? "chevron-down" : up ? "plus" : "minus")}
        </button>
      );
    };

    const labelled = fieldLabel({
      base: "uir-number-field",
      label,
      floating: floatingLabel,
      raised: text !== "" || isRenderable(startAdornment) || controls === "split",
      inert: disabled || readOnly,
      required,
      htmlFor: id,
      classNames,
      slotProps,
      t,
    });

    return (
      <div
        {...partProps("root", labelled.className, classNames, slotProps, className)}
        style={{ ...slotProps?.root?.style, ...style }}
        data-size={size}
        data-tone={tone}
        data-align={align}
        data-controls={controls}
        data-invalid={invalid ? "" : undefined}
        data-status={status}
        data-disabled={disabled ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        data-full-width={fullWidth ? "" : undefined}
        {...labelled.root}
      >
        {labelled.above}
        <div
          {...partProps("control", "uir-number-field__control", classNames, slotProps)}
          {...labelled.control}
        >
          {labelled.inside}
          {labelled.outline}

          {controls === "split" ? button("decrement") : null}
          {isRenderable(startAdornment) ? (
            <span
              {...partProps(
                "start-adornment",
                "uir-number-field__adornment",
                classNames,
                slotProps
              )}
              aria-hidden="true"
            >
              {startAdornment}
            </span>
          ) : null}
          <input
            autoComplete="off"
            inputMode={
              precision > 0 ? "decimal" : min !== undefined && min >= 0 ? "numeric" : "text"
            }
            {...slotProps?.input}
            {...rest}
            ref={composeRefs(inputRef, ref)}
            id={id}
            className={cx(
              "uir-number-field__input",
              classNames?.input,
              slotProps?.input?.className
            )}
            type="text"
            role="spinbutton"
            aria-valuenow={value ?? undefined}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuetext={value === null ? undefined : display(value)}
            aria-invalid={invalid ? true : rest["aria-invalid"]}
            aria-describedby={rest["aria-describedby"] ?? helperId}
            aria-required={required || undefined}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            value={text}
            onChange={(event) => type(event.target.value)}
            onFocus={(event) => {
              onFocus?.(event);
              setFocused(true);
              if (selectOnFocus) {
                const input = event.currentTarget;
                requestAnimationFrame(() => input.select());
              }
            }}
            onBlur={(event) => {
              onBlur?.(event);
              setFocused(false);
              commit();
            }}
            onKeyDown={handleKeyDown}
          />
          {isRenderable(endAdornment) ? (
            <span
              {...partProps("end-adornment", "uir-number-field__adornment", classNames, slotProps)}
              aria-hidden="true"
            >
              {endAdornment}
            </span>
          ) : null}
          {controls === "split" ? button("increment") : null}
          {controls === "stacked" ? (
            <span className="uir-number-field__stack">
              {button("increment")}
              {button("decrement")}
            </span>
          ) : null}
        </div>
        {hasHelper ? (
          <div
            {...partProps("helper", "uir-number-field__helper", classNames, slotProps)}
            id={helperId}
            aria-live={problem === undefined ? undefined : "polite"}
          >
            {helper}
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
      </div>
    );
  }
);
