/**
 * Rating: a row of stars to choose from or to read.
 *
 * One slider rather than a radio for each star. It is one tab stop, half stars cost nothing, and it is read
 * out as "3.5 out of 5". Read-only it is an image with that text.
 */

import { forwardRef, useState, type KeyboardEvent, type MouseEvent, useRef } from "react";
import {
  cx,
  glyph,
  isRenderable,
  readDirection,
  useLocale,
  useTranslator,
  numberFormat,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useFormReset,
  composeRefs,
} from "../../internal";
import type { RatingProps } from "./rating.types";

/** Rounds to a multiple of `step` without the noise of binary fractions: 0.1 * 3 is 0.3. */
function snap(value: number, step: number, round: (value: number) => number): number {
  return Number((round(Number((value / step).toFixed(6))) * step).toFixed(4));
}

/**
 * A row of stars that shows a rating, or lets people give one.
 *
 * **Use when** people score something, or an average score is shown next to it.
 *
 * **Use instead:** `Slider` for a number on a longer scale, `RadioGroup` when each choice has a name.
 *
 * **Note:** set `readOnly` to show a score. Without it the stars can be changed.
 *
 * @example
 * ```tsx
 * import { Rating } from "uireload/components/rating";
 *
 * <Rating label="How was the delivery?" defaultValue={4} />;
 * ```
 */
export const Rating = forwardRef<HTMLSpanElement, RatingProps>(function Rating(inProps, ref) {
  const {
    value: valueProp,
    defaultValue = null,
    onValueChange,
    onHoverChange,
    max: maxProp = 5,
    precision = 1,
    readOnly = false,
    disabled: disabledProp,
    clearable = true,
    label,
    getValueText,
    showValue = false,
    children,
    icon,
    emptyIcon,
    size = "md",
    tone = "warning",
    name,
    form,
    messages,
    id,
    className,
    classNames,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    onKeyDown,
    ...rest
  } = useDefaultProps("Rating", inProps);
  const t = useTranslator(messages);
  const locale = useLocale(undefined);
  const field = useFieldContext();
  const disabled = disabledProp ?? field?.disabled ?? false;
  const max = Math.max(1, Math.floor(maxProp));
  const step = precision > 0 ? precision : 1;

  const [value, setValue, resetValue] = useControllableState<number | null>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const rootRef = useRef<HTMLSpanElement | null>(null);
  useFormReset(rootRef, resetValue);
  const [hover, setHover] = useState<number | null>(null);
  const editable = !readOnly && !disabled;

  const change = (next: number | null): void => {
    if (editable && next !== value) setValue(next);
  };
  const preview = (next: number | null): void => {
    if (next === hover) return;
    setHover(next);
    onHoverChange?.(next);
  };

  /** The rating at the pointer. The first bit of the first star is the lowest rating, not none. */
  const at = (event: MouseEvent<HTMLElement>): number => {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width === 0) return step;
    const across = (event.clientX - box.left) / box.width;
    const fraction = readDirection(event.currentTarget) === "rtl" ? 1 - across : across;
    return Math.min(max, Math.max(step, snap(fraction * max, step, Math.ceil)));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !editable) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const from = value ?? 0;
    const forward = readDirection(event.currentTarget) === "rtl" ? "ArrowLeft" : "ArrowRight";
    let next: number;
    if (event.key === "ArrowUp" || event.key === forward) next = from + step;
    else if (["ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) next = from - step;
    else if (event.key === "Home") next = clearable ? 0 : step;
    else if (event.key === "End") next = max;
    else if (/^\d$/.test(event.key) && Number(event.key) <= max) next = Number(event.key);
    else return;
    event.preventDefault();
    next = Math.min(max, snap(next, step, Math.round));
    if (next > 0) change(next);
    else change(clearable ? null : step);
  };

  const pointed = hover ?? value;
  const shown = pointed ?? 0;
  const text =
    getValueText?.(value) ??
    (value === null ? t("rating.none") : t("rating.value", { value, max }));
  const labelledBy =
    ariaLabelledBy ?? (label === undefined && ariaLabel === undefined ? field?.labelId : undefined);
  const own = ariaLabel ?? label;

  const stars = Array.from({ length: max }, (_, index) => {
    const filled = Math.min(1, Math.max(0, shown - index));
    return (
      <span
        key={index}
        className={cx("uir-rating__item", classNames?.item)}
        data-filled={filled > 0 ? "" : undefined}
      >
        <span className={cx("uir-rating__empty", classNames?.empty)}>
          {emptyIcon ?? glyph("star")}
        </span>
        <span
          className={cx("uir-rating__filled", classNames?.filled)}
          data-own={icon === undefined ? undefined : ""}
          style={{ inlineSize: `${filled * 100}%` }}
        >
          {icon ?? glyph("star")}
        </span>
      </span>
    );
  });

  return (
    <span
      {...rest}
      ref={composeRefs(rootRef, ref)}
      className={cx("uir-rating", classNames?.root, className)}
      data-size={size}
      data-tone={tone}
      data-disabled={disabled ? "" : undefined}
      data-read-only={readOnly ? "" : undefined}
    >
      {readOnly ? (
        <span
          id={id}
          role="img"
          aria-label={own === undefined ? text : `${own}: ${text}`}
          aria-describedby={ariaDescribedBy ?? field?.helperId}
          className={cx("uir-rating__control", classNames?.control)}
        >
          {stars}
        </span>
      ) : (
        <span
          id={id ?? field?.id}
          role="slider"
          tabIndex={disabled ? undefined : 0}
          aria-label={own ?? (labelledBy === undefined ? t("rating.label") : undefined)}
          aria-labelledby={labelledBy}
          aria-describedby={ariaDescribedBy ?? field?.helperId}
          aria-invalid={field?.invalid === true ? true : undefined}
          aria-disabled={disabled || undefined}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={value ?? 0}
          aria-valuetext={text}
          className={cx("uir-rating__control", classNames?.control)}
          onKeyDown={handleKeyDown}
          onClick={(event) => {
            const next = at(event);
            change(clearable && next === value ? null : next);
            preview(null);
          }}
          onPointerMove={(event) => {
            if (editable && event.pointerType !== "touch") preview(at(event));
          }}
          onPointerLeave={() => preview(null)}
        >
          {stars}
        </span>
      )}
      {showValue ? (
        <span className={cx("uir-rating__value", classNames?.value)} aria-hidden="true">
          {getValueText?.(hover ?? value) ??
            (pointed === null ? "\u2013" : numberFormat(locale ?? "en-US").format(pointed))}
        </span>
      ) : null}
      {isRenderable(children) ? children : null}
      {name === undefined ? null : (
        <input type="hidden" name={name} form={form} value={value ?? ""} disabled={disabled} />
      )}
    </span>
  );
});
