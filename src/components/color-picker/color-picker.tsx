/** ColorPicker: a field that opens a panel to choose a colour, or the panel alone. */

import { forwardRef, useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  glyph,
  isRenderable,
  partProps,
  withStatus,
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
      changeDelay = 100,
      alpha = false,
      swatches = [],
      swatchesOnly = false,
      inline = false,
      clearable = false,
      label,
      helperText,
      placeholder,
      invalid: invalidProp,
      status: statusProp,
      required: requiredProp,
      disabled: disabledProp,
      readOnly = false,
      fullWidth = false,
      size = "md",
      name,
      form,
      messages,
      id: idProp,
      className,
      style,
      classNames,
      slotProps,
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
    const helper = withStatus(invalid ? undefined : statusProp, helperText, t);
    const hasHelper = isRenderable(helper);
    const locked = disabled || readOnly;

    const clean = (text: string | null | undefined): string | null | undefined =>
      text === undefined || text === null ? text : normalizeHex(text, true);
    const [value, setValue, resetValue] = useControllableState<string | null>({
      value: clean(valueProp),
      defaultValue: clean(defaultValue) ?? null,
      onChange: onValueChange,
    });
    /*
     * The colour under the thumb during a drag, `undefined` at other times. The panel shows it at once, so a
     * page that is slow to take a new colour does not hold the thumb back.
     */
    const [held, setHeld] = useState<string | null>();
    const drag = useRef<{
      from: string | null;
      color: string | null;
      reported: string | null;
      at: number;
    }>(undefined);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    const endDrag = (): void => {
      clearTimeout(timer.current);
      drag.current = undefined;
      setHeld(undefined);
    };

    const rootRef = useRef<HTMLDivElement | null>(null);
    useFormReset(rootRef, () => {
      endDrag();
      resetValue();
    });

    const report = (): void => {
      const now = drag.current;
      if (now === undefined || now.color === now.reported) return;
      now.reported = now.color;
      now.at = Date.now();
      setValue(now.color);
    };
    const pick = (next: string | null, settled: boolean): void => {
      drag.current ??= { from: value, color: next, reported: value, at: -Infinity };
      drag.current.color = next;
      clearTimeout(timer.current);
      const wait = settled ? 0 : drag.current.at + changeDelay - Date.now();
      if (wait > 0) timer.current = setTimeout(report, wait);
      else report();
      if (!settled) {
        setHeld(next);
        return;
      }
      const { from } = drag.current;
      endDrag();
      if (next !== from) onValueCommit?.(next);
    };
    const settle = (): void => {
      if (drag.current !== undefined) pick(drag.current.color, true);
    };
    const shown = held === undefined ? value : held;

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
        value={shown}
        alpha={alpha}
        swatches={swatches}
        swatchesOnly={swatchesOnly}
        clearable={clearable}
        disabled={disabled}
        readOnly={readOnly}
        onPick={pick}
        onSettle={settle}
        classNames={classNames}
        slotProps={slotProps}
        t={t}
      />
    );
    const showPopup = open && !locked;

    return (
      <div
        {...partProps("root", "uir-color-picker", classNames, slotProps, className)}
        {...rest}
        style={{ ...slotProps?.root?.style, ...style }}
        ref={composeRefs(rootRef, ref)}
        data-size={size}
        data-inline={inline ? "" : undefined}
        data-alpha={alpha ? "" : undefined}
        data-invalid={invalid ? "" : undefined}
        /* Not from the `FormField` around it, which shows its own. */
        data-status={invalid ? undefined : statusProp}
        data-disabled={disabled ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        data-full-width={fullWidth ? "" : undefined}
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
            {...partProps("label", "uir-color-picker__label", classNames, slotProps)}
            id={labelId}
            htmlFor={inline ? undefined : id}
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
            {...partProps("trigger", "uir-color-picker__trigger", classNames, slotProps)}
            ref={triggerRef}
            id={id}
            type="button"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={showPopup}
            aria-label={ariaLabel === undefined ? undefined : `${ariaLabel} ${shown ?? ""}`.trim()}
            aria-labelledby={labelledBy === undefined ? undefined : `${labelledBy} ${valueId}`}
            aria-describedby={describedBy}
            aria-disabled={readOnly || undefined}
            onClick={() => setOpen(!open && !locked)}
          >
            <span
              {...partProps("preview", "uir-color-picker__preview", classNames, slotProps)}
              style={
                shown === null
                  ? slotProps?.preview?.style
                  : ({ ...slotProps?.preview?.style, "--_color": shown } as CSSProperties)
              }
              data-empty={shown === null ? "" : undefined}
            />
            <span
              {...partProps("value", "uir-color-picker__value", classNames, slotProps)}
              id={valueId}
              data-empty={shown === null ? "" : undefined}
            >
              {shown ?? placeholder ?? t("colorPicker.placeholder")}
            </span>
            {glyph("chevron-down", "uir-color-picker__chevron")}
          </button>
        )}
        {hasHelper ? (
          <div
            {...partProps("helper", "uir-color-picker__helper", classNames, slotProps)}
            id={`${id}-helper`}
          >
            {helper}
          </div>
        ) : null}
        {name === undefined ? null : (
          <input type="hidden" name={name} form={form} value={shown ?? ""} disabled={disabled} />
        )}
        {inline ? null : (
          <Popover
            {...partProps("popup", "uir-color-picker__popup", classNames, slotProps)}
            ref={enterPanel}
            open={showPopup}
            onOpenChange={setOpen}
            anchor={triggerRef}
            align="start"
            offset={4}
            label={t("colorPicker.panel")}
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
