/** DateRangeField: a start and an end date in one field, typed or picked from a calendar. */

import { forwardRef, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  CalendarPanel,
  composeRefs,
  cx,
  formatDate,
  fromISO,
  fromISOUpper,
  glyph,
  isRenderable,
  parseDate,
  partProps,
  toISO,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useMediaQuery,
  useSafeId,
  useFormReset,
  useLocale,
  withStatus,
  canEndAt,
  rangeLength,
  rangeProblem,
  type RangeRules,
} from "../../internal";
import { fieldLabel } from "../../internal/field-label";
import { breakpointQuery } from "../../foundations";
import { Button } from "../button";
import { Popover } from "../popover";
import type { DateRange, DateRangeFieldProps, DateRangePreset } from "./date-range-field.types";

type End = "start" | "end";
interface Ends {
  start: Date | null;
  end: Date | null;
}

const EMPTY: Ends = { start: null, end: null };

function toEnds(range: DateRange | null): Ends {
  return range === null ? EMPTY : { start: fromISO(range.start), end: fromISO(range.end) };
}

function rangeOf(preset: DateRangePreset): DateRange {
  return typeof preset.range === "function" ? preset.range() : preset.range;
}

function idOf(preset: DateRangePreset): string | undefined {
  return preset.id ?? (typeof preset.label === "string" ? preset.label : undefined);
}

function sameRange(a: DateRange | null, b: DateRange | null): boolean {
  return a === b || (a !== null && b !== null && a.start === b.start && a.end === b.end);
}

/**
 * A field for a period of time: two dates that can be typed, picked from a calendar or a preset.
 *
 * **Use when** a report, a filter or a booking needs a first and a last day.
 *
 * **Use instead:** `DateField` for one date, `MonthPicker` for a whole month.
 *
 * **Note:** `onValueChange` only gets a complete, valid range, or `null` when it is cleared. Both dates
 * are included in the range, so one day has the same start and end.
 *
 * @example
 * ```tsx
 * import { DateRangeField } from "uireload/components/date-range-field";
 *
 * <DateRangeField
 *   label="Period"
 *   defaultValue={{ start: "2026-04-01", end: "2026-04-30" }}
 *   maxDays={92}
 *   presets={[{ label: "Quarter 1", range: { start: "2026-01-01", end: "2026-03-31" } }]}
 *   onValueChange={(range) => console.log(range?.start, range?.end)}
 * />;
 * ```
 */
export const DateRangeField = forwardRef<HTMLInputElement, DateRangeFieldProps>(
  function DateRangeField(inProps, ref) {
    const field = useFieldContext();
    const {
      value: valueProp,
      defaultValue: defaultValueProp = null,
      onValueChange,
      onInvalidChange,
      format = "DD/MM/YYYY",
      min,
      max,
      minDays,
      maxDays,
      rangeUnit = "days",
      showLength = false,
      renderDay,
      showWeekNumbers = false,
      footer,
      shouldDisableDate,
      marks,
      allowDisabledInside = false,
      presets = [],
      defaultPreset,
      onPresetChange,
      presetName,
      showPreset = false,
      months = 2,
      requireApply = false,
      closeOnSelect = true,
      clearable = true,
      locale: localeProp,
      weekStartsOn,
      label,
      floatingLabel = false,
      startLabel,
      endLabel,
      startPlaceholder,
      endPlaceholder,
      separator = "–",
      helperText,
      status: statusProp,
      invalid: invalidProp = field?.invalid ?? false,
      required = field?.required ?? false,
      disabled = field?.disabled ?? false,
      readOnly = false,
      form,
      startName,
      endName,
      size = "md",
      fullWidth = false,
      messages,
      classNames,
      slotProps,
      className,
      style,
      id: idProp,
      ...rest
    } = useDefaultProps("DateRangeField", inProps);
    const locale = useLocale(localeProp);
    const t = useTranslator(messages, locale);

    const generated = useSafeId("uir-range");
    const id = idProp ?? field?.id ?? generated;
    const minDate = fromISO(min);
    const maxDate = fromISOUpper(max);
    const locked = disabled || readOnly;

    /* Worked out once, so that a page left open over midnight does not change by itself. */
    const [firstPreset] = useState(() => {
      const found = presets.find((entry) => idOf(entry) === defaultPreset);
      return found === undefined || defaultPreset === undefined
        ? null
        : { id: defaultPreset, range: rangeOf(found) };
    });
    const defaultValue = firstPreset === null ? defaultValueProp : firstPreset.range;
    /* The preset with the range it gave. Another range, whoever set it, is no longer that preset. */
    const [chosen, setChosen] = useState(firstPreset);
    const [value, setValue, resetValue] = useControllableState<DateRange | null>({
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
    });

    /*
     * `picked` is what the inputs hold, which may be half a range or a wrong one. It follows `value`
     * whenever that changes, whoever changed it.
     */
    const [picked, setPicked] = useState<Ends>(() => toEnds(value));
    const [followed, setFollowed] = useState(value);
    const [draft, setDraft] = useState<Record<End, string | null>>({ start: null, end: null });
    if (!sameRange(value, followed)) {
      setFollowed(value);
      setPicked(toEnds(value));
      setDraft({ start: null, end: null });
    }

    /* The choice being made in the open calendar. Closing without finishing throws it away. */
    const [open, setOpen] = useState(false);
    const [pending, setPending] = useState<Ends | null>(null);
    const [pendingPreset, setPendingPreset] = useState<string | null>(null);
    const [next, setNext] = useState<End>("start");
    const [hovered, setHovered] = useState<Date | null>(null);
    const shown = pending ?? picked;

    const controlRef = useRef<HTMLDivElement | null>(null);
    const startRef = useRef<HTMLInputElement | null>(null);
    const endRef = useRef<HTMLInputElement | null>(null);
    const buttonRef = useRef<HTMLButtonElement | null>(null);

    const write = (date: Date | null): string =>
      date === null ? "" : formatDate(date, format, locale);
    const off = (date: Date): boolean => shouldDisableDate?.(toISO(date)) ?? false;

    /** What is wrong with a complete range, or `null` when it can be used. */
    const nights = rangeUnit === "nights";
    const rules: RangeRules = {
      min: minDate,
      max: maxDate,
      minLength: minDays,
      maxLength: maxDays,
      unit: rangeUnit,
      isOff: shouldDisableDate === undefined ? undefined : off,
      allowOffInside: allowDisabledInside,
    };
    /** The message with the number, or the one for a single day or night. */
    const counted = (
      many: "nights" | "days" | "tooFewNights" | "tooManyNights" | "tooShort" | "tooLong",
      count: number
    ): string => (count === 1 ? t(`dateRange.${many}One`) : t(`dateRange.${many}`, { count }));
    /** Why two days are no valid range, in words, or `null`. */
    const problemWith = (start: Date, end: Date): string | null => {
      switch (rangeProblem(start, end, rules)) {
        case null:
          return null;
        case "order":
          return t("dateRange.order");
        case "outOfRange":
          return t("date.outOfRange");
        case "tooShort":
          return counted(nights ? "tooFewNights" : "tooShort", minDays ?? 1);
        case "tooLong":
          return counted(nights ? "tooManyNights" : "tooLong", maxDays ?? 1);
        case "unavailable":
          return t("dateRange.unavailable");
      }
    };

    const active = chosen !== null && sameRange(chosen.range, value) ? chosen : null;
    const activePreset = presets.find((entry) => active !== null && idOf(entry) === active.id);

    /** Takes over new dates, and reports them when they make a range that can be used. */
    const settle = (ends: Ends, preset: string | null = null): void => {
      setPicked(ends);
      const { start, end } = ends;
      let range: DateRange | null = null;
      if (start !== null && end !== null) {
        if (problemWith(start, end) !== null) return;
        range = { start: toISO(start), end: toISO(end) };
      }
      if (preset === null && sameRange(range, value)) return;
      if (preset !== (active?.id ?? null)) onPresetChange?.(preset);
      setChosen(preset === null || range === null ? null : { id: preset, range });
      if (sameRange(range, value)) return;
      /* Half a range is no range, so a page that filters by it goes back to showing everything. */
      setFollowed(range);
      setValue(range);
    };

    const type = (which: End, text: string): void => {
      setDraft((current) => ({ ...current, [which]: text }));
      if (text.trim() === "") {
        settle({ ...picked, [which]: null });
        return;
      }
      const date = parseDate(text, format, locale, { fullYear: true });
      if (date !== null) settle({ ...picked, [which]: date });
    };

    const commit = (which: End): void => {
      const text = draft[which];
      if (text === null) return;
      const date = parseDate(text, format, locale);
      if (date !== null) settle({ ...picked, [which]: date });
      /* Text that is not a date stays, so that it can be corrected. */
      if (date !== null || text.trim() === "") {
        setDraft((current) => ({ ...current, [which]: null }));
      }
    };

    const close = (focus: "start" | "end" | "button"): void => {
      setOpen(false);
      setPending(null);
      setHovered(null);
      (focus === "button" ? buttonRef : focus === "start" ? startRef : endRef).current?.focus({
        preventScroll: true,
      });
    };
    const openAt = (which: End): void => {
      if (locked) return;
      /* An end cannot be chosen before there is a start. */
      setNext(which === "end" && picked.start !== null ? "end" : "start");
      setPending(null);
      setOpen(true);
    };
    const accept = (ends: Ends, preset: string | null = null): void => {
      setDraft({ start: null, end: null });
      settle(ends, preset);
    };

    const pick = (date: Date): void => {
      setPendingPreset(null);
      if (next === "start" || shown.start === null) {
        setPending({ start: date, end: null });
        setNext("end");
        return;
      }
      const backwards = date.getTime() < shown.start.getTime();
      const ends = backwards
        ? { start: date, end: shown.start }
        : { start: shown.start, end: date };
      setHovered(null);
      setNext("start");
      if (requireApply) {
        setPending(ends);
        return;
      }
      accept(ends);
      setPending(null);
      if (closeOnSelect) close("end");
    };

    const choose = (preset: DateRangePreset): void => {
      const ends = toEnds(rangeOf(preset));
      setNext("start");
      if (requireApply) {
        setPending(ends);
        setPendingPreset(idOf(preset) ?? null);
        return;
      }
      accept(ends, idOf(preset) ?? null);
      setPending(null);
      if (closeOnSelect) close("end");
    };

    /* While the end is being chosen, dates that would break the length limits cannot be picked. */
    const choosingEnd = next === "end" && shown.start !== null;
    const dayDisabled = (date: Date): boolean =>
      choosingEnd && shown.start !== null ? !canEndAt(shown.start, date, rules) : off(date);

    let band = shown;
    if (choosingEnd && hovered !== null && shown.start !== null && !dayDisabled(hovered)) {
      band =
        hovered.getTime() < shown.start.getTime()
          ? { start: hovered, end: shown.start }
          : { start: shown.start, end: hovered };
    } else if (choosingEnd) {
      band = { start: shown.start, end: null };
    }

    const under =
      typeof footer === "function"
        ? footer(
            band.start === null || band.end === null
              ? null
              : { start: toISO(band.start), end: toISO(band.end) }
          )
        : footer;

    const badText = (["start", "end"] as const).some((which) => {
      const text = draft[which];
      return text !== null && text.trim() !== "" && parseDate(text, format, locale) === null;
    });
    const [touched, setTouched] = useState(false);
    useFormReset(startRef, () => {
      const back = valueProp === undefined ? defaultValue : value;
      setPicked(toEnds(back));
      setFollowed(back);
      setDraft({ start: null, end: null });
      setPending(null);
      setTouched(false);
      setChosen(firstPreset);
      resetValue();
    });
    const problem = badText
      ? touched
        ? t("date.invalid", { format })
        : null
      : picked.start !== null && picked.end !== null
        ? problemWith(picked.start, picked.end)
        : null;
    const unusable = problem !== null;
    const told = useRef(false);
    useEffect(() => {
      if (unusable === told.current) return;
      told.current = unusable;
      onInvalidChange?.(unusable, {
        start: draft.start ?? write(picked.start),
        end: draft.end ?? write(picked.end),
      });
    });
    const invalid = invalidProp || unusable;
    const status = invalid ? undefined : (statusProp ?? field?.status);
    const helper: ReactNode =
      problem ?? withStatus(invalid ? undefined : statusProp, helperText, t);
    const hasHelper = isRenderable(helper);
    const helperId = hasHelper ? `${id}-helper` : field?.helperId;
    const hasLabel = isRenderable(label);
    const names: Record<End, string> = {
      start: startLabel ?? t("dateRange.start"),
      end: endLabel ?? t("dateRange.end"),
    };

    /* One month until the screen is known to have room for two; the calendar only opens on a click. */
    const wide = useMediaQuery(breakpointQuery("sm"));
    const canClear =
      clearable && !locked && (value !== null || picked.start !== null || picked.end !== null);
    const appliesTo = pending ?? EMPTY;
    const canApply =
      appliesTo.start !== null &&
      appliesTo.end !== null &&
      problemWith(appliesTo.start, appliesTo.end) === null;

    const input = (which: End) => (
      <input
        {...slotProps?.input}
        ref={which === "start" ? composeRefs(startRef, ref) : endRef}
        id={which === "start" ? id : `${id}-end`}
        className={cx(
          "uir-date-range-field__input",
          classNames?.input,
          slotProps?.input?.className
        )}
        /* Room for the longest date. "MMMM" is a name, up to nine letters. */
        style={{
          inlineSize: `${Math.max(format.length, 8) + (format.includes("MMMM") ? 7 : 1)}ch`,
          ...slotProps?.input?.style,
        }}
        type="text"
        inputMode={format.includes("MMM") ? "text" : "numeric"}
        autoComplete="off"
        placeholder={
          (which === "start" ? startPlaceholder : endPlaceholder) ?? format.toLowerCase()
        }
        value={draft[which] ?? write(shown[which])}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        aria-label={names[which]}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={
          showPreset && activePreset !== undefined
            ? [`${id}-chosen`, helperId].filter(Boolean).join(" ")
            : helperId
        }
        data-active={open && next === which ? "" : undefined}
        onChange={(event) => {
          setTouched(false);
          type(which, event.target.value);
        }}
        onFocus={() => {
          if (open) setNext(which === "end" && shown.start !== null ? "end" : "start");
        }}
        onBlur={() => {
          setTouched(true);
          commit(which);
        }}
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "ArrowDown" && event.altKey) {
            event.preventDefault();
            openAt(which);
          } else if (event.key === "Enter") {
            setTouched(true);
            commit(which);
          }
        }}
      />
    );

    const labelled = fieldLabel({
      base: "uir-date-range-field",
      label,
      floating: floatingLabel,
      raised: open || picked.start !== null || picked.end !== null || badText,
      inert: disabled || readOnly,
      required,
      id: `${id}-label`,
      htmlFor: id,
      classNames,
      slotProps,
      t,
    });

    return (
      <div
        {...rest}
        {...partProps("root", labelled.className, classNames, slotProps, className)}
        style={{ ...slotProps?.root?.style, ...style }}
        role="group"
        aria-labelledby={rest["aria-labelledby"] ?? (hasLabel ? `${id}-label` : field?.labelId)}
        data-size={size}
        data-open={open ? "" : undefined}
        data-invalid={invalid ? "" : undefined}
        data-status={status}
        data-disabled={disabled ? "" : undefined}
        data-full-width={fullWidth ? "" : undefined}
        {...labelled.root}
      >
        {labelled.above}
        <div
          {...partProps("control", "uir-date-range-field__control", classNames, slotProps)}
          {...labelled.control}
          ref={controlRef}
        >
          {labelled.inside}
          {labelled.outline}

          {showPreset && activePreset !== undefined ? (
            <span
              {...partProps("chosen", "uir-date-range-field__chosen", classNames, slotProps)}
              id={`${id}-chosen`}
            >
              {activePreset.label}
            </span>
          ) : null}
          {input("start")}
          <span
            {...partProps("separator", "uir-date-range-field__separator", classNames, slotProps)}
            aria-hidden="true"
          >
            {separator}
          </span>
          {input("end")}
          <span className="uir-date-range-field__actions">
            {canClear ? (
              <button
                {...partProps("clear", "uir-date-range-field__button", classNames, slotProps)}
                type="button"
                aria-label={t("dateRange.clear")}
                onClick={() => {
                  setPending(null);
                  accept(EMPTY);
                  startRef.current?.focus();
                }}
              >
                {glyph("close")}
              </button>
            ) : null}
            <button
              {...partProps("button", "uir-date-range-field__button", classNames, slotProps)}
              ref={buttonRef}
              type="button"
              aria-label={t("dateRange.choose")}
              aria-haspopup="dialog"
              aria-expanded={open}
              disabled={locked}
              onClick={() => {
                if (open) close("button");
                else openAt("start");
              }}
            >
              {glyph("calendar")}
            </button>
          </span>
        </div>
        {hasHelper ? (
          <div
            {...partProps("helper", "uir-date-range-field__helper", classNames, slotProps)}
            id={helperId}
            aria-live={problem === null ? undefined : "polite"}
          >
            {helper}
          </div>
        ) : null}
        {presetName === undefined ? null : (
          <input
            type="hidden"
            name={presetName}
            form={form}
            value={active?.id ?? ""}
            disabled={disabled}
          />
        )}
        {startName === undefined ? null : (
          <input
            type="hidden"
            name={startName}
            form={form}
            value={value?.start ?? ""}
            disabled={disabled}
          />
        )}
        {endName === undefined ? null : (
          <input
            type="hidden"
            name={endName}
            form={form}
            value={value?.end ?? ""}
            disabled={disabled}
          />
        )}
        <Popover
          open={open}
          onOpenChange={(isOpen) => {
            if (!isOpen) close("button");
          }}
          anchor={controlRef}
          placement="bottom"
          align="start"
          offset={4}
          autoFocus={false}
          restoreFocus={false}
          className={cx(
            "uir-date-range-field__popover",
            classNames?.popup,
            slotProps?.popup?.className
          )}
          label={t("dateRange.choose")}
        >
          <div className="uir-date-range-field__panel">
            {presets.length > 0 ? (
              <div
                {...partProps("presets", "uir-date-range-field__presets", classNames, slotProps)}
                role="group"
                aria-label={t("dateRange.presets")}
              >
                {presets.map((preset, index) => {
                  const range = rangeOf(preset);
                  const { start, end } = toEnds(range);
                  const usable = start !== null && end !== null && problemWith(start, end) === null;
                  /* Two presets can give the same dates. The one that was pressed is meant then. */
                  const known = pending === null ? (active?.id ?? null) : pendingPreset;
                  const current =
                    (known === null || known === idOf(preset)) &&
                    shown.start !== null &&
                    shown.end !== null &&
                    sameRange(range, { start: toISO(shown.start), end: toISO(shown.end) });
                  return (
                    <button
                      {...partProps(
                        "preset",
                        "uir-date-range-field__preset",
                        classNames,
                        slotProps
                      )}
                      key={preset.id ?? (typeof preset.label === "string" ? preset.label : index)}
                      type="button"
                      aria-pressed={current}
                      data-selected={current ? "" : undefined}
                      disabled={!usable}
                      onClick={() => choose(preset)}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            ) : null}
            <div className="uir-date-range-field__main">
              <CalendarPanel
                t={t}
                marks={marks}
                className={cx(classNames?.calendar, slotProps?.calendar?.className)}
                mode="date"
                value={choosingEnd ? (shown.end ?? shown.start) : shown.start}
                range={band}
                onDayHover={setHovered}
                dayNote={(date) =>
                  shown.start !== null && date.getTime() === shown.start.getTime()
                    ? names.start
                    : shown.end !== null && date.getTime() === shown.end.getTime()
                      ? names.end
                      : undefined
                }
                monthsShown={wide ? months : 1}
                onSelect={pick}
                min={minDate}
                max={maxDate}
                isDisabled={dayDisabled}
                locale={locale}
                weekStartsOn={weekStartsOn}
                renderDay={renderDay}
                showWeekNumbers={showWeekNumbers}
                autoFocus
              />
              <div className="uir-visually-hidden" aria-live="polite">
                {pending !== null && pending.end === null ? t("dateRange.pickEnd") : ""}
              </div>
              {showLength || isRenderable(under) ? (
                <div
                  {...partProps("summary", "uir-date-range-field__summary", classNames, slotProps)}
                  aria-live="polite"
                >
                  {showLength && band.start !== null && band.end !== null ? (
                    <span className="uir-date-range-field__length">
                      {counted(rangeUnit, rangeLength(band.start, band.end, rangeUnit))}
                    </span>
                  ) : null}
                  {under}
                </div>
              ) : null}
              {requireApply ? (
                <div
                  {...partProps("footer", "uir-date-range-field__footer", classNames, slotProps)}
                >
                  <Button size="sm" tone="neutral" onClick={() => close("button")}>
                    {t("dateRange.cancel")}
                  </Button>
                  <Button
                    size="sm"
                    variant="solid"
                    disabled={!canApply}
                    onClick={() => {
                      accept(appliesTo, pendingPreset);
                      close("end");
                    }}
                  >
                    {t("dateRange.apply")}
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        </Popover>
      </div>
    );
  }
);
