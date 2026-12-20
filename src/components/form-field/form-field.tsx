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
} from "../../internal";
import { BASE_MESSAGES, resolveMessage } from "../../i18n";
import type { FormFieldProps, HelperTextProps, LabelProps } from "./form-field.types";

function isRenderable(node: unknown): boolean {
  return node !== undefined && node !== null && node !== false;
}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label(inProps, ref) {
  const field = useFieldContext();
  const {
    htmlFor = field?.id,
    required = field?.required ?? false,
    disabled = field?.disabled ?? false,
    id = field === null ? undefined : field.labelId,
    className,
    children,
    ...rest
  } = useDefaultProps("Label", inProps);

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
          <span className="uir-visually-hidden">
            {` ${resolveMessage(undefined, BASE_MESSAGES, "common.required")}`}
          </span>
        </>
      ) : null}
    </label>
  );
});

export const HelperText = forwardRef<HTMLDivElement, HelperTextProps>(
  function HelperText(inProps, ref) {
    const field = useFieldContext();
    const {
      id = field?.helperId,
      invalid = field?.invalid ?? false,
      className,
      children,
      ...rest
    } = useDefaultProps("HelperText", inProps);

    return (
      <div
        {...rest}
        ref={ref}
        id={id}
        className={cx("uir-helper-text", className)}
        data-invalid={invalid ? "" : undefined}
      >
        {children}
      </div>
    );
  }
);

export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(
  function FormField(inProps, ref) {
    const {
      id: idProp,
      label,
      helperText,
      reserveHelperSpace = false,
      invalid = false,
      required = false,
      disabled = false,
      layout = "stacked",
      children,
      classNames,
      slotProps,
      className,
      style,
      ...rest
    } = useDefaultProps("FormField", inProps);

    const generated = useSafeId("uir-field");
    const id = idProp ?? generated;
    const hasHelper = isRenderable(helperText);
    const helperId = hasHelper ? `${id}-helper` : undefined;

    const context = useMemo<FieldContextValue>(
      () => ({
        id,
        labelId: `${id}-label`,
        helperId,
        invalid,
        required,
        disabled,
      }),
      [disabled, helperId, id, invalid, required]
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
          data-disabled={disabled ? "" : undefined}
        >
          {isRenderable(label) ? (
            <Label {...partProps("label", "uir-form-field__label", classNames, slotProps)}>
              {label}
            </Label>
          ) : null}
          <div className="uir-form-field__control">{content}</div>
          {hasHelper ? (
            <HelperText {...partProps("helper", "uir-form-field__helper", classNames, slotProps)}>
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
