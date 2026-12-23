/**
 * FormField, Label and HelperText.
 *
 * The field primitives for any control, including ones this library does not ship: a
 * label wired by `for`, a description wired by `aria-describedby`, and the invalid,
 * required and disabled flags, shared through context so a uireload control inside picks
 * them up and a custom control can spread them from a render function.
 */

import { forwardRef, useMemo } from "react";
import {
  cx,
  getFieldContext,
  partProps,
  useDefaultProps,
  useFieldContext,
  useSafeId,
  type FieldContextValue,
  useTranslator,
  withStatus,
} from "../../internal";
import type { FormFieldProps, HelperTextProps, LabelProps } from "./form-field.types";

function isRenderable(node: unknown): boolean {
  return node !== undefined && node !== null && node !== false;
}

/**
 * The label part of a field, on its own. Renders a real `<label>`.
 *
 * **Use when** you lay out a field yourself and need the label apart from the control.
 *
 * **Use instead:** `FormField`, which places and links the label for you.
 *
 * @example
 * ```tsx
 * import { Label } from "uireload/components/form-field";
 *
 * <>
 *   <Label htmlFor="nickname" required>
 *     Nickname
 *   </Label>
 *   <input id="nickname" />
 * </>;
 * ```
 */
export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label(inProps, ref) {
  const field = useFieldContext();
  const {
    htmlFor = field?.id,
    required = field?.required ?? false,
    disabled = field?.disabled ?? false,
    id = field === null ? undefined : field.labelId,
    messages,
    className,
    children,
    ...rest
  } = useDefaultProps("Label", inProps);
  const t = useTranslator(messages);

  return (
    <label
      {...rest}
      ref={ref}
      id={id}
      htmlFor={htmlFor}
      className={cx("uir-label", className)}
      data-required={required ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
    >
      {children}
      {required ? (
        <>
          <span aria-hidden="true" className="uir-label__marker">
            {" *"}
          </span>
          <span className="uir-visually-hidden">{` ${t("common.required")}`}</span>
        </>
      ) : null}
    </label>
  );
});

/**
 * The helper or error text of a field, on its own.
 *
 * **Use when** you lay out a field yourself and need the message apart from the control.
 *
 * **Use instead:** the `helperText` prop of `FormField` or of a field, which links the text for
 * you.
 *
 * **Note:** Outside a `FormField`, point the control's `aria-describedby` at its `id`.
 *
 * @example
 * ```tsx
 * import { HelperText } from "uireload/components/form-field";
 *
 * <>
 *   <input aria-label="Nickname" aria-describedby="nickname-help" />
 *   <HelperText id="nickname-help">Shown to your team.</HelperText>
 * </>;
 * ```
 */
export const HelperText = forwardRef<HTMLDivElement, HelperTextProps>(
  function HelperText(inProps, ref) {
    const field = useFieldContext();
    const {
      id = field?.helperId,
      invalid = field?.invalid ?? false,
      status: statusProp = field?.status,
      messages,
      className,
      children,
      ...rest
    } = useDefaultProps("HelperText", inProps);
    const t = useTranslator(messages);
    const status = invalid ? undefined : statusProp;

    return (
      <div
        {...rest}
        ref={ref}
        id={id}
        className={cx("uir-helper-text", className)}
        data-invalid={invalid ? "" : undefined}
        data-status={status}
      >
        {withStatus(status, children, t)}
      </div>
    );
  }
);

/**
 * Gives any control a label, helper text and an error state, and links them for screen readers.
 *
 * **Use when** the control has no `label` prop of its own, such as a native input or a
 * third-party editor.
 *
 * **Use instead:** the `label` and `helperText` props of `Textbox`, `Select`, `Combobox`,
 * `Checkbox` and `DateField`, which already do this.
 *
 * **Note:** Library fields read the ids from it. For any other control, use a function child and
 * spread what it receives.
 *
 * @example
 * ```tsx
 * import { FormField } from "uireload/components/form-field";
 *
 * <FormField label="Accent color" helperText="Used for buttons and links.">
 *   {(field) => <input type="color" {...field} />}
 * </FormField>;
 * ```
 */
export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(
  function FormField(inProps, ref) {
    const {
      id: idProp,
      label,
      helperText,
      reserveHelperSpace = false,
      invalid = false,
      status,
      required = false,
      disabled = false,
      layout = "stacked",
      children,
      classNames,
      slotProps,
      messages,
      className,
      style,
      ...rest
    } = useDefaultProps("FormField", inProps);

    const generated = useSafeId("uir-field");
    const id = idProp ?? generated;
    const hasHelper = isRenderable(helperText) || (status !== undefined && !invalid);
    const helperId = hasHelper ? `${id}-helper` : undefined;

    const context = useMemo<FieldContextValue>(
      () => ({
        id,
        labelId: `${id}-label`,
        helperId,
        invalid,
        status: invalid ? undefined : status,
        required,
        disabled,
      }),
      [disabled, helperId, id, invalid, required, status]
    );

    const FieldContext = getFieldContext();

    const content =
      typeof children === "function"
        ? children({
            id,
            "aria-describedby": helperId,
            "aria-invalid": invalid ? true : undefined,
            required,
            disabled,
          })
        : children;

    return (
      <FieldContext.Provider value={context}>
        <div
          {...rest}
          {...partProps("root", "uir-form-field", classNames, slotProps, className)}
          style={{ ...slotProps?.root?.style, ...style }}
          ref={ref}
          data-layout={layout}
          data-invalid={invalid ? "" : undefined}
          data-status={invalid ? undefined : status}
          data-disabled={disabled ? "" : undefined}
        >
          {isRenderable(label) ? (
            <Label
              messages={messages}
              {...partProps("label", "uir-form-field__label", classNames, slotProps)}
            >
              {label}
            </Label>
          ) : null}
          <div className="uir-form-field__control">{content}</div>
          {hasHelper ? (
            <HelperText
              messages={messages}
              {...partProps("helper", "uir-form-field__helper", classNames, slotProps)}
            >
              {helperText}
            </HelperText>
          ) : reserveHelperSpace ? (
            <div
              className="uir-helper-text uir-form-field__helper"
              data-reserved=""
              aria-hidden="true"
            />
          ) : null}
        </div>
      </FieldContext.Provider>
    );
  }
);
