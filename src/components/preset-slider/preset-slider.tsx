/** PresetSlider: a slider, a number field and a few ready values for one number. */

import { forwardRef, useRef } from "react";
import {
  cx,
  getFieldContext,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useFormReset,
  composeRefs,
  useLocale,
  numberFormat,
} from "../../internal";
import { Button } from "../button";
import { NumberField } from "../number-field";
import { Slider } from "../slider";
import type { PresetSliderProps, SliderPreset } from "./preset-slider.types";

/**
 * One number to drag, type or pick from a few ready values.
 *
 * **Use when** people try out amounts, such as in a loan calculator or a price filter.
 *
 * **Use instead:** `Slider` when a rough value will do, `NumberField` when people know the number.
 *
 * **Note:** it brings its own label, so it needs no `FormField`.
 *
 * @example
 * ```tsx
 * import { PresetSlider } from "uireload/components/preset-slider";
 *
 * <PresetSlider
 *   label="Loan amount"
 *   min={1000}
 *   max={50000}
 *   step={500}
 *   defaultValue={10000}
 *   presets={[5000, 10000, 25000]}
 *   format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
 * />;
 * ```
 */
export const PresetSlider = forwardRef<HTMLDivElement, PresetSliderProps>(
  function PresetSlider(inProps, ref) {
    const {
      label,
      value: valueProp,
      min = 0,
      max = 100,
      defaultValue = min,
      onValueChange,
      onValueCommit,
      step = 1,
      presets = [],
      showInput = true,
      format,
      locale: localeProp,
      startAdornment,
      endAdornment,
      helperText,
      disabled: disabledProp,
      size = "md",
      tone = "primary",
      name,
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("PresetSlider", inProps);
    const locale = useLocale(localeProp) ?? "en-US";
    const t = useTranslator(messages, locale);
    const field = useFieldContext();
    const disabled = disabledProp ?? field?.disabled ?? false;
    /* The id of a field around this can only go to one control, and there are two. Each names itself. */
    const FieldContext = getFieldContext();

    const [requested, setValue, resetValue] = useControllableState<number>({
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
    });
    const rootRef = useRef<HTMLDivElement | null>(null);
    useFormReset(rootRef, resetValue);
    const value = Math.min(max, Math.max(min, requested));
    const change = (next: number | undefined): void => {
      if (next !== undefined && next !== value) setValue(next);
    };
    const choose = (next: number): void => {
      if (next === value) return;
      setValue(next);
      onValueCommit?.(next);
    };
    const written = (number: number): string => numberFormat(locale, format).format(number);

    return (
      <FieldContext.Provider value={null}>
        <div
          {...rest}
          ref={composeRefs(rootRef, ref)}
          className={cx("uir-preset-slider", classNames?.root, className)}
          data-size={size}
        >
          <div className={cx("uir-preset-slider__main", classNames?.main)}>
            <Slider
              label={label}
              value={[value]}
              onValueChange={([next]) => change(next)}
              onValueCommit={([next]) => {
                if (next !== undefined) onValueCommit?.(next);
              }}
              min={min}
              max={max}
              step={step}
              disabled={disabled}
              size={size}
              tone={tone}
              name={name}
              helperText={helperText}
              hideValueText={showInput}
              getAriaValueText={written}
              className={cx("uir-preset-slider__slider", classNames?.slider)}
            />
            {showInput ? (
              <NumberField
                messages={messages}
                aria-label={label}
                value={value}
                onValueChange={(next) => {
                  if (next !== null) choose(next);
                }}
                min={min}
                max={max}
                step={step}
                format={format}
                locale={locale}
                startAdornment={startAdornment}
                endAdornment={endAdornment}
                controls="none"
                disabled={disabled}
                size={size}
                className={cx("uir-preset-slider__input", classNames?.input)}
              />
            ) : null}
          </div>
          {presets.length > 0 ? (
            <div
              role="group"
              aria-label={t("presetSlider.presets", { label })}
              className={cx("uir-preset-slider__presets", classNames?.presets)}
            >
              {presets.map((entry) => {
                const preset: SliderPreset = typeof entry === "number" ? { value: entry } : entry;
                const chosen = preset.value === value;
                return (
                  <Button
                    key={preset.value}
                    size="sm"
                    variant={chosen ? "soft" : "outline"}
                    tone={chosen ? tone : "neutral"}
                    aria-pressed={chosen}
                    disabled={disabled}
                    className={cx("uir-preset-slider__preset", classNames?.preset)}
                    onClick={() => choose(Math.min(max, Math.max(min, preset.value)))}
                  >
                    {preset.label ?? written(preset.value)}
                  </Button>
                );
              })}
            </div>
          ) : null}
        </div>
      </FieldContext.Provider>
    );
  }
);
