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
import {
  composeHandlers,
  cx,
  partProps,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useIsomorphicLayoutEffect,
} from "../../internal";
import { resolveMessage, BASE_MESSAGES } from "../../i18n";

/*
 * NOTE: this file deliberately does NOT import "./textbox.css".
 *
 * Component CSS is assembled into `uireload/styles.css` by
 * `scripts/bundle-css.mjs`. Importing it from JavaScript would make the package
 * non-tree-shakeable (`sideEffects: false` would be a lie) and would duplicate the
 * rules in every consumer bundle. A story relies on the assembled stylesheet instead.
 */

import type { TextboxElement, TextboxProps } from "./textbox.types";

/**
 * Whether a slot has anything to render.
 *
 * `0` and `""` count as renderable, because they render as `0` and as an empty label;
 * only `undefined`, `null` and `false` mean "not supplied". A truthiness check would
 * silently drop a label of `"0"`.
 */
function isRenderable(node: unknown): boolean {
  return node !== undefined && node !== null && node !== false;
}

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

/**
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
 * `outlined` / `filled` / `regular` - the same single label, inside the box, which the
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
export const Textbox = forwardRef<TextboxElement, TextboxProps>(function Textbox(inProps, ref) {
  const field = useFieldContext();
  const props = useDefaultProps("Textbox", inProps);
  const {
    id = field?.id,
    label,
    helperText,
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
    className,
    style,
    onChange,
    ...rest
  } = props;

  const [value, setValue] = useControllableState<string>({
    value: valueProp,
    defaultValue: defaultValue ?? "",
    onChange: onValueChange,
  });

  const hasLabel = isRenderable(label);
  const hasHelper = isRenderable(helperText);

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
   * The one case it cannot see is a native `form.reset()`, which restores the DOM value without going
   * through React. Recorded as a limitation in `README.md` rather than papered over with a reset listener,
   * because a listener would be a second source of truth arriving late.
   */
  const populated = value !== "" || (!multiline && ALWAYS_POPULATED.has(type));

  /*
   * Auto-sizing: on whenever either bound is given. Runs before paint so the field never
   * flashes at the wrong height, and again on every value change.
   */
  const autoSize = multiline && (minRows !== undefined || maxRows !== undefined);
  const textareaNode = useRef<HTMLTextAreaElement | null>(null);
  useIsomorphicLayoutEffect(() => {
    const node = textareaNode.current;
    if (!autoSize || node === null) return;
    autosize(node, minRows ?? 1, maxRows ?? Number.POSITIVE_INFINITY);
  }, [autoSize, maxRows, minRows, value]);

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
  const describedBy = rest["aria-describedby"] ?? helperId ?? field?.helperId;

  /*
   * `aria-invalid` is derived from `invalid`, so a field cannot look invalid to a
   * sighted user while not being announced as invalid. A directly passed `aria-invalid`
   * still applies when `invalid` is false, because that is the consumer describing
   * server-side state this component cannot know about.
   */
  const ariaInvalid = invalid ? true : rest["aria-invalid"];

  /*
   * Both `label` and `helperText` need an `id` to do their job: the label's `for` and
   * the description's `aria-describedby` are both references by id. Without one the
   * markup renders correctly and announces nothing, which is the worst outcome,
   * because it is invisible in review.
   *
   * A development warning rather than a thrown error, following `ToggleButtonGroup`: a
   * consumer who associated the field by wrapping it in their own `<label>`, or with
   * `aria-label`, has satisfied a requirement this check cannot see.
   *
   * No id is generated. React's `useId` emits identifiers containing `:` (or `«»`,
   * depending on the major version), and either breaks `document.querySelector("#" + id)`
   * in whatever consumer code reads the field back. Requiring an explicit id keeps the
   * contract honest. This is a trade every comparable library makes.
   */
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || id !== undefined) return;

    if (hasLabel) {
      console.warn(
        "Textbox: `label` was passed without an `id`, so the visible label is not " +
          "programmatically associated with the field and a screen reader announces the " +
          "input with no name. Pass an `id` so the label's `for` matches it."
      );
    } else if (hasHelper) {
      console.warn(
        "Textbox: `helperText` was passed without an `id`, so it is rendered but never " +
          "announced. Pass an `id` so `aria-describedby` can point at it."
      );
    }
  }, [hasHelper, hasLabel, id]);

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
          <span className="uir-visually-hidden">
            {` ${resolveMessage(undefined, BASE_MESSAGES, "common.required")}`}
          </span>
        </>
      ) : null}
    </label>
  ) : null;

  return (
    <div
      {...partProps("root", "uir-textbox", classNames, slotProps, className)}
      style={{ ...slotProps?.root?.style, ...style }}
      data-size={size}
      data-variant={variant}
      data-tone={tone}
      data-invalid={invalid ? "" : undefined}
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

      <div {...partProps("control", "uir-textbox__control", classNames, slotProps)}>
        {/*
          The integrated variants put the label *inside* the control, where the stylesheet positions it
          absolutely — resting where a placeholder would sit, and floating over the top edge once focused
          or populated. It is still the same single `<label for>`, so the accessible name is unchanged and
          there is nothing for a consumer's `querySelector("label")` to find twice.
        */}
        {integrated ? labelNode : null}

        {isRenderable(startAction) ? (
          <span className="uir-textbox__action uir-textbox__action--start">{startAction}</span>
        ) : null}

        {isRenderable(startAdornment) ? (
          <span
            {...partProps(
              "startAdornment",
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
              "endAdornment",
              "uir-textbox__adornment uir-textbox__adornment--end",
              classNames,
              slotProps
            )}
            aria-hidden="true"
          >
            {endAdornment}
          </span>
        ) : null}

        {isRenderable(endAction) ? (
          <span className="uir-textbox__action uir-textbox__action--end">{endAction}</span>
        ) : null}
      </div>

      {hasHelper ? (
        <div {...partProps("helper", "uir-textbox__helper", classNames, slotProps)} id={helperId}>
          {helperText}
        </div>
      ) : reserveHelperSpace ? (
        <div
          {...partProps("helper", "uir-textbox__helper", classNames, slotProps)}
          data-reserved=""
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
});
