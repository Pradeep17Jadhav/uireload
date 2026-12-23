/** ColorPicker: a field that opens a panel to choose a colour, or the panel alone. */

import { forwardRef, useCallback, useRef, useState, type CSSProperties } from "react";
import {
  cx,
  glyph,
  isRenderable,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useSafeId,
  useFormReset,
  composeRefs,
} from "../../internal";
import { Popover } from "../popover";
import { normalizeHex } from "./color";
import { ColorPanel } from "./color-panel";
import type { ColorPickerProps } from "./color-picker.types";

/**
 * Lets people choose a colour: on an area, from swatches, or by typing its hex code.
 *
 * **Use when** any colour will do, such as for a theme, a chart or a label.
 *
 * **Use instead:** `RadioGroup` or `Select` when each choice also has a meaning.
 *
 * **Note:** values are hex text, `#rrggbb`. With `alpha` a see-through colour is `#rrggbbaa`.
 *
 * @example
 * ```tsx
 * import { ColorPicker } from "uireload/components/color-picker";
 *
 * <ColorPicker
 *   label="Brand color"
 *   defaultValue="#4f46e5"
 *   swatches={["#4f46e5", "#0f766e", "#b91c1c"]}
 * />;
 * ```
 */
export const ColorPicker = forwardRef<HTMLDivElement, ColorPickerProps>(
  function ColorPicker(inProps, ref) {
    const {
      value: valueProp,
      defaultValue = null,
      onValueChange,
      onValueCommit,
      alpha = false,
      swatches = [],
      swatchesOnly = false,
      inline = false,
      clearable = false,
      label,
      helperText,
      placeholder,
      invalid: invalidProp,
      required: requiredProp,
      disabled: disabledProp,
      size = "md",
      name,
      messages,
      id: idProp,
      className,
      classNames,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      ...rest
    } = useDefaultProps("ColorPicker", inProps);
    const t = useTranslator(messages);
    const field = useFieldContext();
    const generated = useSafeId("uir-color");
    const id = idProp ?? field?.id ?? generated;
    const required = requiredProp ?? field?.required ?? false;
    const disabled = disabledProp ?? field?.disabled ?? false;
    const invalid = invalidProp ?? field?.invalid ?? false;
    const hasLabel = isRenderable(label);
    const hasHelper = isRenderable(helperText);

    const clean = (text: string | null | undefined): string | null | undefined =>
      text === undefined || text === null ? text : normalizeHex(text, true);
    const [value, setValue, resetValue] = useControllableState<string | null>({
      value: clean(valueProp),
      defaultValue: clean(defaultValue) ?? null,
      onChange: onValueChange,
    });
    const committed = useRef(value);
    const rootRef = useRef<HTMLDivElement | null>(null);
    useFormReset(rootRef, () => {
      if (valueProp === undefined) committed.current = clean(defaultValue) ?? null;
      resetValue();
    });
    const pick = (next: string | null, settled: boolean): void => {
      if (next !== value) setValue(next);
      if (settled && next !== committed.current) {
        committed.current = next;
        onValueCommit?.(next);
      }
    };

    const [open, setOpen] = useState(false);
    const triggerRef = useRef<HTMLButtonElement>(null);
    /* The panel is at the end of the document, so the keyboard has to be taken there. */
    const enterPanel = useCallback((panel: HTMLDivElement | null) => {
      panel
        ?.querySelector<HTMLElement>("[role='slider'], button:not(:disabled)")
        ?.focus({ preventScroll: true });
    }, []);

    const labelId = hasLabel ? `${id}-label` : field?.labelId;
    const valueId = `${id}-value`;
    const labelledBy =
      ariaLabelledBy ?? (ariaLabel === undefined && labelId !== undefined ? labelId : undefined);
    const describedBy = ariaDescribedBy ?? (hasHelper ? `${id}-helper` : field?.helperId);
    const panel = (
      <ColorPanel
        value={value}
        alpha={alpha}
        swatches={swatches}
        swatchesOnly={swatchesOnly}
        clearable={clearable}
        disabled={disabled}
        onPick={pick}
        classNames={classNames}
        t={t}
      />
    );
    const showPopup = open && !disabled;

    return (
      <div
        {...rest}
        ref={composeRefs(rootRef, ref)}
        className={cx("uir-color-picker", classNames?.root, className)}
        data-size={size}
        data-inline={inline ? "" : undefined}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        {...(inline
          ? {
              id: idProp,
              role: "group",
              "aria-label": ariaLabel ?? (labelledBy ? undefined : t("colorPicker.panel")),
              "aria-labelledby": labelledBy,
              "aria-describedby": describedBy,
            }
          : {})}
      >
        {hasLabel ? (
          <label
            id={labelId}
            htmlFor={inline ? undefined : id}
            className={cx("uir-color-picker__label", classNames?.label)}
          >
            {label}
            {required ? (
              <>
                <span aria-hidden="true" className="uir-color-picker__required">
                  {" *"}
                </span>
                <span className="uir-visually-hidden">{` ${t("common.required")}`}</span>
              </>
            ) : null}
          </label>
        ) : null}
        {inline ? (
          panel
        ) : (
          <button
            ref={triggerRef}
            id={id}
            type="button"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={showPopup}
            aria-label={ariaLabel === undefined ? undefined : `${ariaLabel} ${value ?? ""}`.trim()}
            aria-labelledby={labelledBy === undefined ? undefined : `${labelledBy} ${valueId}`}
            aria-describedby={describedBy}
            className={cx("uir-color-picker__trigger", classNames?.trigger)}
            onClick={() => setOpen(!open)}
          >
            <span
              className={cx("uir-color-picker__preview", classNames?.preview)}
              style={value === null ? undefined : ({ "--_color": value } as CSSProperties)}
              data-empty={value === null ? "" : undefined}
            />
            <span
              id={valueId}
              className={cx("uir-color-picker__value", classNames?.value)}
              data-empty={value === null ? "" : undefined}
            >
              {value ?? placeholder ?? t("colorPicker.placeholder")}
            </span>
            {glyph("chevron-down", "uir-color-picker__chevron")}
          </button>
        )}
        {hasHelper ? (
          <div id={`${id}-helper`} className={cx("uir-color-picker__helper", classNames?.helper)}>
            {helperText}
          </div>
        ) : null}
        {name === undefined ? null : (
          <input type="hidden" name={name} value={value ?? ""} disabled={disabled} />
        )}
        {inline ? null : (
          <Popover
            ref={enterPanel}
            open={showPopup}
            onOpenChange={setOpen}
            anchor={triggerRef}
            align="start"
            offset={4}
            label={t("colorPicker.panel")}
            className={cx("uir-color-picker__popup", classNames?.popup)}
            onBlur={(event) => {
              /* Tabbing out of the panel is leaving it. */
              const next = event.relatedTarget;
              if (next === null || next === triggerRef.current) return;
              if (!event.currentTarget.contains(next)) setOpen(false);
            }}
          >
            {panel}
          </Popover>
        )}
      </div>
    );
  }
);
