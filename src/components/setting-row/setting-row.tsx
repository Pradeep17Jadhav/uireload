/**
 * SettingRow: a setting's name and description, with its control at the end. Built on `Label` and
 * `HelperText`, and connected to the control in the way `FormField` does it.
 */

import { forwardRef, useMemo } from "react";
import {
  cx,
  getFieldContext,
  isRenderable,
  useDefaultProps,
  useSafeId,
  type FieldContextValue,
} from "../../internal";
import { HelperText, Label } from "../form-field";
import type { SettingRowProps } from "./setting-row.types";

/**
 * A label and a description, with a control at the end of the line.
 *
 * **Use when** a settings page lists things to turn on or choose.
 *
 * **Use instead:** `FormField` in a form that is filled in and sent.
 *
 * **Note:** the control inside takes its name and description from the row. Do not label it again.
 *
 * @example
 * ```tsx
 * import { SettingRow } from "uireload/components/setting-row";
 * import { Switch } from "uireload/components/switch";
 *
 * <SettingRow label="Weekly summary" description="An email every Monday morning">
 *   <Switch defaultChecked />
 * </SettingRow>;
 * ```
 */
export const SettingRow = forwardRef<HTMLDivElement, SettingRowProps>(
  function SettingRow(inProps, ref) {
    const {
      label,
      description,
      children,
      icon,
      badge,
      error,
      required = false,
      disabled = false,
      layout = "inline",
      divider = true,
      size = "md",
      controlId,
      className,
      classNames,
      ...rest
    } = useDefaultProps("SettingRow", inProps);

    const generated = useSafeId("uir-setting");
    const id = controlId ?? generated;
    const invalid = isRenderable(error);
    const described = isRenderable(description) || invalid;
    const helperId = described ? `${id}-helper` : undefined;
    const context = useMemo<FieldContextValue>(
      () => ({ id, labelId: `${id}-label`, helperId, invalid, required, disabled }),
      [disabled, helperId, id, invalid, required]
    );
    const FieldContext = getFieldContext();

    return (
      <FieldContext.Provider value={context}>
        <div
          {...rest}
          ref={ref}
          className={cx("uir-setting-row", classNames?.root, className)}
          data-layout={layout}
          data-size={size}
          data-divider={divider ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          data-invalid={invalid ? "" : undefined}
        >
          {isRenderable(icon) ? (
            <span className={cx("uir-setting-row__icon", classNames?.icon)} aria-hidden="true">
              {icon}
            </span>
          ) : null}
          <div className={cx("uir-setting-row__copy", classNames?.copy)}>
            <div className="uir-setting-row__heading">
              <Label className={cx("uir-setting-row__label", classNames?.label)}>{label}</Label>
              {badge}
            </div>
            {/* One element for both, because a control has one description. */}
            {described ? (
              <div id={helperId}>
                {isRenderable(description) ? (
                  <HelperText
                    id={`${id}-description`}
                    invalid={false}
                    className={cx("uir-setting-row__description", classNames?.description)}
                  >
                    {description}
                  </HelperText>
                ) : null}
                {invalid ? (
                  <HelperText
                    id={`${id}-error`}
                    className={cx("uir-setting-row__error", classNames?.error)}
                  >
                    {error}
                  </HelperText>
                ) : null}
              </div>
            ) : null}
          </div>
          <div className={cx("uir-setting-row__control", classNames?.control)}>{children}</div>
        </div>
      </FieldContext.Provider>
    );
  }
);
