/**
 * A text field with a button that opens a picker: the frame of `TimeField` and `DateTimeField`.
 *
 * The text is the source of truth while typing. A value is reported once the text is whole and allowed,
 * and the text is written again when the field is left.
 */

import {
  useEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import type { Size, FieldStatus } from "../foundations";
import { withStatus } from "./field-status";
import type { PartClassNames, PartSlotProps } from "../types";
import { cx } from "./classnames";
import { composeRefs } from "./compose-refs";
import { useFieldContext, useSafeId } from "./field";
import { FloatingNotch } from "./floating-notch";
import { glyph, type GlyphName } from "./glyphs";
import { isRenderable } from "./renderable";
import { partProps } from "./slots";
import type { Translate } from "./translate";
import { useControllableState } from "./use-controllable-state";
import { useFormReset } from "./use-form-reset";
import { useInvalidText } from "./use-invalid-text";

export type PickerFieldPart =
  "root" | "label" | "control" | "input" | "button" | "clear" | "helper" | "popup" | "time";

/** What a component hands to its `Popover`. */
export interface PickerSurfaceProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  anchor: RefObject<HTMLDivElement | null>;
  className: string;
  label: string;
  children: ReactNode;
}

export interface PickerFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "size" | "type" | "children"
> {
  /** The block class of the component: `uir-time-field`. */
  base: string;
  value: string | null | undefined;
  defaultValue: string | null;
  onChange: ((value: string | null) => void) | undefined;
  onInvalidChange?: ((invalid: boolean, text: string) => void) | undefined;
  /** The value as text. */
  display: (value: string | null) => string;
  /** Typed text to an allowed value. `whole` holds back text that is not finished yet. */
  parse: (text: string, whole: boolean) => string | null;
  /** What is wrong with text that `parse` turned down. */
  problem: (text: string) => ReactNode;
  label: ReactNode;
  floatingLabel?: boolean | undefined;
  helperText: ReactNode;
  invalid: boolean | undefined;
  status: FieldStatus | undefined;
  size: Size;
  fullWidth: boolean;
  clearable: boolean;
  classNames: PartClassNames<PickerFieldPart> | undefined;
  slotProps: PartSlotProps<PickerFieldPart> | undefined;
  buttonLabel: string;
  icon: GlyphName;
  t: Translate;
  /** The picker. `pick` sets a value and leaves it open, and `close` puts focus back in the field. */
  children: (picker: {
    value: string | null;
    pick: (value: string) => void;
    close: () => void;
  }) => ReactNode;
  /** Draws the surface. This folder does not import components, so the component passes it. */
  surface: (props: PickerSurfaceProps) => ReactElement;
  inputRef: Ref<HTMLInputElement>;
}

export function PickerField({
  base,
  value: valueProp,
  defaultValue,
  onChange,
  onInvalidChange,
  display,
  parse,
  problem,
  label,
  floatingLabel = false,
  helperText,
  invalid: invalidProp,
  status: statusProp,
  size,
  fullWidth,
  clearable,
  classNames,
  slotProps,
  buttonLabel,
  icon,
  t,
  children,
  surface,
  inputRef,
  className,
  style,
  id: idProp,
  name,
  required: requiredProp,
  disabled: disabledProp,
  readOnly = false,
  onBlur,
  onKeyDown,
  ...rest
}: PickerFieldProps): ReactElement {
  const field = useFieldContext();
  const generated = useSafeId("uir-picker");
  const id = idProp ?? field?.id ?? generated;
  const required = requiredProp ?? field?.required ?? false;
  const disabled = disabledProp ?? field?.disabled ?? false;

  const [value, setValue, resetValue] = useControllableState<string | null>({
    value: valueProp === "" ? null : valueProp,
    defaultValue: defaultValue === "" ? null : defaultValue,
    onChange,
  });
  /** What is being typed, or `null` when the field shows its value. */
  const [draft, setDraft] = useState<string | null>(null);
  const [badText, setBadText] = useInvalidText(onInvalidChange);
  const [open, setOpen] = useState(false);
  const controlRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const report = (next: string | null): void => {
    reported.current = next;
    if (next !== value) setValue(next);
  };
  /* A value that came from outside replaces what is being typed. One that this field reported does not. */
  const reported = useRef(value);
  const latestDisplay = useRef(display);
  latestDisplay.current = display;
  useEffect(() => {
    if (value === reported.current) return;
    reported.current = value;
    setDraft(null);
    setBadText(false, latestDisplay.current(value));
  }, [setBadText, value]);

  useFormReset(fieldRef, () => {
    setDraft(null);
    setBadText(false, "");
    resetValue();
  });

  const commit = (): void => {
    if (draft === null) return;
    if (draft.trim() === "") {
      report(null);
      setDraft(null);
      return;
    }
    const next = parse(draft, false);
    if (next === null) {
      setBadText(true, draft);
      return;
    }
    report(next);
    setDraft(null);
  };

  const type = (text: string): void => {
    setDraft(text);
    setBadText(false, text);
    const next = text.trim() === "" ? null : parse(text, true);
    if (next !== null || text.trim() === "") report(next);
  };

  const pick = (next: string): void => {
    report(next);
    setDraft(null);
    setBadText(false, display(next));
  };

  const close = (): void => {
    setOpen(false);
    fieldRef.current?.focus({ preventScroll: true });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" && event.altKey && !disabled && !readOnly) {
      event.preventDefault();
      setOpen(true);
    } else if (event.key === "Enter") {
      commit();
    }
  };

  const invalid = (invalidProp ?? field?.invalid ?? false) || badText;
  const status = invalid ? undefined : (statusProp ?? field?.status);
  const helper = badText
    ? problem(draft ?? "")
    : withStatus(invalid ? undefined : statusProp, helperText, t);
  const hasHelper = isRenderable(helper);
  const helperId = hasHelper ? `${id}-helper` : field?.helperId;
  const showPopup = open && !disabled && !readOnly;

  const text = draft ?? display(value);
  const hasLabel = isRenderable(label);
  /* The outline of a floating label is drawn by `FloatingNotch`, so that nothing crosses the label. */
  const floating = floatingLabel && hasLabel;
  const raised = floating && (showPopup || text !== "");
  const labelElement = hasLabel ? (
    <label
      {...partProps(
        "label",
        cx(`${base}__label`, floating && "uir-floating-notch__label"),
        classNames,
        slotProps
      )}
      htmlFor={id}
    >
      {label}
      {required ? (
        <>
          <span aria-hidden="true" className={`${base}__required`}>
            {" *"}
          </span>
          <span className="uir-visually-hidden">{` ${t("common.required")}`}</span>
        </>
      ) : null}
    </label>
  ) : null;

  return (
    <div
      {...partProps("root", base, classNames, slotProps, className)}
      style={{ ...slotProps?.root?.style, ...style }}
      data-size={size}
      data-open={showPopup ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      data-status={status}
      data-disabled={disabled ? "" : undefined}
      data-full-width={fullWidth ? "" : undefined}
      data-floating-label={floating ? "" : undefined}
    >
      {floating ? null : labelElement}

      <div
        {...partProps("control", `${base}__control`, classNames, slotProps)}
        ref={controlRef}
        data-floating-notch={floating ? "" : undefined}
        data-notch-raised={raised ? "" : undefined}
        data-notch-inert={floating && disabled ? "" : undefined}
      >
        {floating ? labelElement : null}
        <input
          autoComplete="off"
          {...slotProps?.input}
          {...rest}
          ref={composeRefs(fieldRef, inputRef)}
          id={id}
          className={cx(`${base}__input`, classNames?.input, slotProps?.input?.className)}
          type="text"
          value={text}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={invalid ? true : rest["aria-invalid"]}
          aria-describedby={rest["aria-describedby"] ?? helperId}
          onChange={(event) => type(event.target.value)}
          onBlur={(event) => {
            onBlur?.(event);
            commit();
          }}
          onKeyDown={handleKeyDown}
        />
        {clearable && value !== null && !disabled && !readOnly ? (
          <button
            {...partProps("clear", `${base}__button`, classNames, slotProps)}
            type="button"
            aria-label={t("combobox.clear")}
            onClick={() => {
              report(null);
              setDraft(null);
              setBadText(false, "");
              fieldRef.current?.focus({ preventScroll: true });
            }}
          >
            {glyph("close")}
          </button>
        ) : null}
        <button
          {...partProps("button", `${base}__button`, classNames, slotProps)}
          ref={buttonRef}
          type="button"
          aria-label={buttonLabel}
          aria-haspopup="dialog"
          aria-expanded={showPopup}
          disabled={disabled || readOnly}
          onClick={() => setOpen((current) => !current)}
        >
          {glyph(icon)}
        </button>
        {floating ? <FloatingNotch label={label} required={required} /> : null}
      </div>

      {hasHelper ? (
        <div
          {...partProps("helper", `${base}__helper`, classNames, slotProps)}
          id={helperId}
          aria-live={badText ? "polite" : undefined}
        >
          {helper}
        </div>
      ) : null}

      {name === undefined ? null : (
        <input type="hidden" name={name} form={rest.form} value={value ?? ""} disabled={disabled} />
      )}

      {surface({
        open: showPopup,
        onOpenChange: (next) => {
          setOpen(next);
          if (!next) buttonRef.current?.focus({ preventScroll: true });
        },
        anchor: controlRef,
        className: cx(`${base}__popup`, classNames?.popup, slotProps?.popup?.className),
        label: buttonLabel,
        children: children({ value, pick, close }),
      })}
    </div>
  );
}
