/**
 * Textbox.
 *
 * A single-line or multi-line text field with a visible label, an announced
 * description, and a validation state.
 *
 * Renders a real `<input>` (or `<textarea>`) with no proxy element, so form
 * participation, native constraint validation, native focus order, native IME
 * composition and the browser's own autofill all apply without this component
 * reimplementing any of them. Every non-text concern is a wrapper the browser already
 * agrees with.
 */

import { forwardRef, useCallback, useEffect, useRef, type ChangeEvent } from "react";
import { announce } from "../../announce";
import {
  composeHandlers,
  FloatingNotch,
  useSafeId,
  cx,
  partProps,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useIsomorphicLayoutEffect,
  useLocale,
  useFormReset,
  useTranslator,
  withStatus,
  isRenderable,
  numberFormat,
} from "../../internal";

/*
 * NOTE: this file deliberately does NOT import "./textbox.css".
 *
 * Component CSS is assembled into `uireload/styles.css` by
 * `scripts/bundle-css.mjs`. Importing it from JavaScript would make the package
 * non-tree-shakeable (`sideEffects: false` would be a lie) and would duplicate the
 * rules in every consumer bundle. A story relies on the assembled stylesheet instead.
 */

import type { TextboxElement, TextboxProps } from "./textbox.types";

/** Types whose empty field still shows a browser-drawn hint, so the label must float. */
const ALWAYS_POPULATED = new Set(["date", "time", "datetime-local", "month", "week", "color"]);

/**
 * Size a textarea to its content between two row counts.
 *
 * Measured from the element itself: its line height and its vertical padding and borders,
 * so it is right for every size and density without knowing the tokens. The height is reset
 * to `auto` first, because `scrollHeight` never reports less than the current height.
 */
function autosize(node: HTMLTextAreaElement, minRows: number, maxRows: number): void {
  const style = getComputedStyle(node);
  const fontSize = Number.parseFloat(style.fontSize) || 16;
  const lineHeight = Number.parseFloat(style.lineHeight) || fontSize * 1.5;
  const chrome =
    (Number.parseFloat(style.paddingTop) || 0) +
    (Number.parseFloat(style.paddingBottom) || 0) +
    (Number.parseFloat(style.borderTopWidth) || 0) +
    (Number.parseFloat(style.borderBottomWidth) || 0);

  node.style.height = "auto";
  const content = node.scrollHeight;
  const min = minRows * lineHeight + chrome;
  const max = maxRows * lineHeight + chrome;
  const height = Math.min(Math.max(content, min), max);

  node.style.height = `${height}px`;
  node.style.overflowY = content > max ? "auto" : "hidden";
}

/*
 * A single-line or multi-line text field.
 *
 * Two label layouts, chosen by `variant`, and the difference is where the single
 * `<label>` is rendered rather than how it looks:
 *
 * `simple` - the label is a sibling of the box:
 *
 * ```html
 * <div class="uir-textbox" data-size data-variant data-tone data-invalid data-populated>
 *   <label class="uir-textbox__label" for>…</label>
 *   <div class="uir-textbox__control">
 *     <span class="uir-textbox__adornment uir-textbox__adornment--start" aria-hidden="true">…</span>
 *     <input class="uir-textbox__input" />
 *     <span class="uir-textbox__adornment uir-textbox__adornment--end" aria-hidden="true">…</span>
 *   </div>
 *   <div class="uir-textbox__helper" id>…</div>
 * </div>
 * ```
 *
 * `outline` / `filled` / `regular` - the same single label, inside the box, which the
 * stylesheet floats:
 *
 * ```html
 * <div class="uir-textbox" data-size data-variant data-tone data-invalid data-populated>
 *   <div class="uir-textbox__control">
 *     <label class="uir-textbox__label" for>…</label>
 *     <span class="uir-textbox__adornment uir-textbox__adornment--start" aria-hidden="true">…</span>
 *     <input class="uir-textbox__input" />
 *     <span class="uir-textbox__adornment uir-textbox__adornment--end" aria-hidden="true">…</span>
 *   </div>
 *   <div class="uir-textbox__helper" id>…</div>
 * </div>
 * ```
 *
 * Exactly one label element exists in both, so the accessible name is the same either way.
 *
 * The wrapper exists so the border, the background and the adornment slots can surround
 * the text entry area. The focus ring is drawn by the `<input>` itself, offset inwards
 * so it lands inside the border rather than outside it; see `textbox.css`.
 */

/**
 * A text field with its label, helper text and error state built in. `multiline` makes it a text
 * area.
 *
 * **Use when** the user types free text, a number, an email, a password or a search.
 *
 * **Use instead:** `NumberField` for a number, `SearchField` for a search, `Select` or `Combobox` to
 * pick from known options, `DateField` for a date.
 *
 * **Note:** `onValueChange` receives the string; `onChange` is the native event. There is no
 * `error` prop: set `invalid` and put the message in `helperText`.
 *
 * @example
 * ```tsx
 * import { Textbox } from "uireload/components/textbox";
 *
 * <Textbox
 *   label="Email"
 *   type="email"
 *   required
 *   helperText="We only use it for receipts."
 *   onValueChange={(email) => console.log(email)}
 * />;
 * ```
 */
export const Textbox = forwardRef<TextboxElement, TextboxProps>(function Textbox(inProps, ref) {
  const field = useFieldContext();
  const props = useDefaultProps("Textbox", inProps);
  const {
    id: idProp,
    label,
    helperText,
    status: statusProp,
    invalid = field?.invalid ?? false,
    size = "md",
    variant = "simple",
    tone = "neutral",
    disabled = field?.disabled ?? false,
    readOnly = false,
    required = field?.required ?? false,
    fullWidth = false,
    multiline = false,
    rows,
    minRows,
    maxRows,
    reserveHelperSpace = false,
    showCount = false,
    clearable = false,
    allowOver = false,
    getCount,
    maxLength,
    startAdornment,
    endAdornment,
    startAction,
    endAction,
    classNames,
    slotProps,
    value: valueProp,
    defaultValue,
    onValueChange,
    type = "text",
    messages,
    className,
    style,
    onChange,
    ...rest
  } = props;
  const t = useTranslator(messages);
  const ownStatus = invalid ? undefined : statusProp;
  const status = invalid ? undefined : (statusProp ?? field?.status);
  const helper = withStatus(ownStatus, helperText, t);

  // A label and a description are both tied to the control by id, so there is always one when either is
  // given. `useSafeId` keeps it usable in a CSS selector.
  const generatedId = useSafeId("uir-textbox");
  const id =
    idProp ?? field?.id ?? (isRenderable(label) || isRenderable(helper) ? generatedId : undefined);

  const [value, setValue, resetValue] = useControllableState<string>({
    value: valueProp,
    defaultValue: defaultValue ?? "",
    onChange: onValueChange,
  });

  const hasLabel = isRenderable(label);
  const hasHelper = isRenderable(helper);

  /*
   * Whether the label is integrated into the field, which is a structural decision rather than a visual
   * one: it changes where the `<label>` is rendered in the DOM, so CSS cannot rearrange it.
   *
   * `simple` keeps the classic layout with the label outside the control. The other three render the
   * same single label *inside* it and let the stylesheet float it.
   */
  const integrated = variant !== "simple";

  /*
   * "Does the field have a value", derived from the value the component already holds.
   *
   * This is the one part of the floating label CSS cannot answer alone. `:placeholder-shown` would work,
   * but only when the consumer supplied a placeholder — and a floating label that depended on an unrelated
   * prop would silently stop floating the moment `placeholder` was omitted.
   *
   * Derived rather than stored: `value` is already the single source of truth for controlled and
   * uncontrolled use alike, so there is no second copy of the input's value to fall out of step. No focus
   * flag is needed either — CSS answers "is it focused" on its own.
   *
   * A form reset goes through the same state, by `useFormReset` below, so the label follows that too.
   */
  const populated = value !== "" || (!multiline && ALWAYS_POPULATED.has(type));

  /*
   * Auto-sizing: on whenever either bound is given. Runs before paint so the field never
   * flashes at the wrong height, and again on every value change.
   */
  const autoSize = multiline && (minRows !== undefined || maxRows !== undefined);
  const textareaNode = useRef<HTMLTextAreaElement | null>(null);
  const fieldNode = useRef<TextboxElement | null>(null);
  useFormReset(fieldNode, resetValue);
  useIsomorphicLayoutEffect(() => {
    const node = textareaNode.current;
    if (!autoSize || node === null) return;
    autosize(node, minRows ?? 1, maxRows ?? Number.POSITIVE_INFINITY);
  }, [autoSize, maxRows, minRows, value]);

  /* The same text needs more lines in less room, and has no height at all while it is hidden. */
  useEffect(() => {
    const node = textareaNode.current;
    if (!autoSize || node === null || typeof ResizeObserver === "undefined") return;
    let width = node.clientWidth;
    const observer = new ResizeObserver(() => {
      if (node.clientWidth === width) return;
      width = node.clientWidth;
      autosize(node, minRows ?? 1, maxRows ?? Number.POSITIVE_INFINITY);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [autoSize, maxRows, minRows]);

  /*
   * The description is wired to the field, not merely rendered next to it.
   *
   * `helperText` exists to be announced. A visually present message that no
   * `aria-describedby` points at is the most common way a form field passes a visual
   * review and fails a screen-reader one.
   *
   * A consumer's own `aria-describedby` wins outright rather than being merged: the
   * alternative is guessing an order for two description lists authored independently,
   * and a wrong order is worse than one that is merely not ours.
   */
  const helperId = hasHelper && id !== undefined ? `${id}-helper` : undefined;
  const countId = showCount ? `${generatedId}-count` : undefined;
  const described = rest["aria-describedby"] ?? helperId ?? field?.helperId;
  const describedBy = [described, countId].filter(Boolean).join(" ") || undefined;

  const locale = useLocale(undefined);
  const count = showCount ? (getCount?.(value) ?? value.length) : 0;
  const left = maxLength === undefined ? undefined : maxLength - count;
  const over = showCount && left !== undefined && left < 0;
  /*
   * Said near the end only, and after a pause: a number after every letter would drown the letters
   * themselves.
   */
  const near = showCount && left !== undefined && left <= Math.max(10, count / 10);
  const lastCount = useRef(count);
  useEffect(() => {
    if (lastCount.current === count) return;
    lastCount.current = count;
    if (!near || left === undefined) return;
    const timer = setTimeout(
      () =>
        announce(
          left < 0 ? t("textbox.over", { count: -left }) : t("textbox.left", { count: left })
        ),
      1000
    );
    return () => clearTimeout(timer);
  }, [count, left, near, t]);

  /*
   * `aria-invalid` is derived from `invalid`, so a field cannot look invalid to a
   * sighted user while not being announced as invalid. A directly passed `aria-invalid`
   * still applies when `invalid` is false, because that is the consumer describing
   * server-side state this component cannot know about.
   */
  const ariaInvalid = invalid || over ? true : rest["aria-invalid"];

  const handleChange = (event: ChangeEvent<TextboxElement>): void => {
    setValue(event.target.value);
  };

  /*
   * A callback ref rather than a cast.
   *
   * `ref` is typed as the union of both elements a Textbox can render, which is honest
   * about what the component decides but is not assignable to either element's own
   * `ref` prop — and casting to a union does not help, because a `RefCallback` is
   * contravariant in its parameter, so a union of callbacks is still not a `RefCallback`
   * for either member.
   *
   * Going through one callback that accepts the union is the only formulation that
   * type-checks, and it also happens to be the correct one: React hands the callback
   * whichever element it rendered, and the component does not care which.
   */
  const elementRef = useCallback(
    (node: TextboxElement | null): void => {
      fieldNode.current = node;
      textareaNode.current = node instanceof HTMLTextAreaElement ? node : null;
      if (typeof ref === "function") ref(node);
      else if (ref !== null && ref !== undefined) {
        // `RefObject.current` is readonly in the type system; the cast is the standard
        // escape hatch and is safe because React owns this object. Matches
        // `composeRefs`'s own handling.
        (ref as { current: TextboxElement | null }).current = node;
      }
    },
    [ref]
  );

  /*
   * Everything the `<input>` and the `<textarea>` must agree on, declared once so the
   * two branches cannot drift. An inferred object type rather than
   * `Record<string, unknown>`, so the JSX spread stays type-checked.
   */
  const shared = {
    id,
    value,
    disabled,
    readOnly,
    required,
    maxLength: showCount && allowOver ? undefined : maxLength,
    "aria-describedby": describedBy,
    "aria-invalid": ariaInvalid,
    onChange: composeHandlers(handleChange, onChange),
  };

  /*
   * The label, as one element.
   *
   * Extracted so that the `required` marker travels with it into whichever position the variant puts it,
   * rather than being duplicated into two branches. Two copies would mean two accessible names.
   */
  const labelNode = hasLabel ? (
    <label {...partProps("label", "uir-textbox__label", classNames, slotProps)} htmlFor={id}>
      {label}
      {required ? (
        <>
          {/*
            The symbol is decorative and the word is the signal. A bare
            `*` from CSS (`InputLabel`'s `::after`), which tells a screen reader
            nothing; `docs/foundations.md` section 8 requires every state to carry
            text as well as colour.
          */}
          <span aria-hidden="true"> *</span>
          <span className="uir-visually-hidden">{` ${t("common.required")}`}</span>
        </>
      ) : null}
    </label>
  ) : null;

  /*
   * The outlined variant's outline is drawn by `FloatingNotch`, so that the label's gap shows on any page;
   * see floating-notch.tsx. The border of the box itself is then transparent (textbox.css).
   */
  const notched = variant === "outline" && hasLabel;

  const helperNode = hasHelper ? (
    <div {...partProps("helper", "uir-textbox__helper", classNames, slotProps)} id={helperId}>
      {helper}
    </div>
  ) : reserveHelperSpace ? (
    <div
      {...partProps("helper", "uir-textbox__helper", classNames, slotProps)}
      data-reserved=""
      aria-hidden="true"
    />
  ) : null;

  return (
    <div
      {...partProps("root", "uir-textbox", classNames, slotProps, className)}
      style={{ ...slotProps?.root?.style, ...style }}
      data-size={size}
      data-variant={variant}
      data-tone={tone}
      data-invalid={invalid || over ? "" : undefined}
      data-status={status}
      data-disabled={disabled ? "" : undefined}
      data-readonly={readOnly ? "" : undefined}
      data-full-width={fullWidth ? "" : undefined}
      data-multiline={multiline ? "" : undefined}
      data-autosize={autoSize ? "" : undefined}
      /*
       * Whether a start adornment is rendered, and only ever true when one is.
       *
       * The integrated variants position their label absolutely, so it does not participate in the flex
       * layout that places the adornment before the input - which means the stylesheet cannot work out where
       * the input's text begins and the label has to be told to clear it.
       *
       * Derived from the prop rather than measured, and deliberately not a measurement: reading the
       * adornment's width at runtime would need a layout pass, a resize observer to stay correct, and a
       * second source of truth for a box the browser already knows the size of. This instead reserves the
       * width of the largest adornment the component renders - an icon - so a narrower one leaves a slightly
       * wider gap and never an overlap.
       */
      data-has-start-adornment={
        isRenderable(startAdornment) || isRenderable(startAction) ? "" : undefined
      }
      /*
       * The floating label's "has a value" half. Emitted for every variant rather than only the integrated
       * ones so that a consumer's CSS can key on it uniformly; `simple` simply never reads it.
       */
      data-populated={populated ? "" : undefined}
    >
      {/*
        `simple` puts the label above the control, which is what makes it the classic layout: the label is
        a sibling of the box, not part of it.
      */}
      {integrated ? null : labelNode}

      <div
        {...partProps("control", "uir-textbox__control", classNames, slotProps)}
        data-floating-notch={notched ? "" : undefined}
        data-notch-raised={notched && populated ? "" : undefined}
        data-notch-inert={notched && (disabled || readOnly) ? "" : undefined}
      >
        {/*
          The integrated variants put the label *inside* the control, where the stylesheet positions it
          absolutely — resting where a placeholder would sit, and floating over the top edge once focused
          or populated. It is still the same single `<label for>`, so the accessible name is unchanged and
          there is nothing for a consumer's `querySelector("label")` to find twice.
        */}
        {integrated ? labelNode : null}
        {notched ? <FloatingNotch label={label} required={required} /> : null}

        {isRenderable(startAction) ? (
          <span className="uir-textbox__action uir-textbox__action--start">{startAction}</span>
        ) : null}

        {isRenderable(startAdornment) ? (
          <span
            {...partProps(
              "start-adornment",
              "uir-textbox__adornment uir-textbox__adornment--start",
              classNames,
              slotProps
            )}
            aria-hidden="true"
          >
            {startAdornment}
          </span>
        ) : null}

        {/*
          `type` is dropped rather than forwarded in multiline mode: it is not a valid
          attribute on a `<textarea>`, and React would pass it through as one.
        */}
        {multiline ? (
          <textarea
            {...slotProps?.input}
            {...rest}
            {...shared}
            ref={elementRef}
            className={cx("uir-textbox__input", classNames?.input, slotProps?.input?.className)}
            rows={autoSize ? (minRows ?? 1) : rows}
          />
        ) : (
          <input
            {...slotProps?.input}
            {...rest}
            {...shared}
            ref={elementRef}
            className={cx("uir-textbox__input", classNames?.input, slotProps?.input?.className)}
            type={type}
          />
        )}

        {isRenderable(endAdornment) ? (
          <span
            {...partProps(
              "end-adornment",
              "uir-textbox__adornment uir-textbox__adornment--end",
              classNames,
              slotProps
            )}
            aria-hidden="true"
          >
            {endAdornment}
          </span>
        ) : null}

        {clearable && value !== "" && !disabled && !readOnly ? (
          <span className="uir-textbox__action uir-textbox__action--end">
            <button
              {...partProps("clear", "uir-textbox__clear", classNames, slotProps)}
              type="button"
              aria-label={t("combobox.clear")}
              onClick={() => {
                setValue("");
                fieldNode.current?.focus();
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m7 7 10 10M17 7 7 17" />
              </svg>
            </button>
          </span>
        ) : null}
        {isRenderable(endAction) ? (
          <span className="uir-textbox__action uir-textbox__action--end">{endAction}</span>
        ) : null}
      </div>

      {showCount ? (
        <div className="uir-textbox__foot">
          {helperNode}
          <div
            {...partProps("count", "uir-textbox__count", classNames, slotProps)}
            id={countId}
            data-over={over ? "" : undefined}
          >
            {maxLength === undefined
              ? numberFormat(locale).format(count)
              : t("textbox.count", {
                  count: numberFormat(locale).format(count),
                  max: numberFormat(locale).format(maxLength),
                })}
          </div>
        </div>
      ) : (
        helperNode
      )}
    </div>
  );
});
