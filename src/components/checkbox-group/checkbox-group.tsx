/** CheckboxGroup: one question with several answers, as boxes, cards or chips. */

import { forwardRef, useEffect, useRef, type CSSProperties } from "react";
import {
  composeRefs,
  cx,
  getFieldContext,
  glyph,
  isRenderable,
  partProps,
  useControllableState,
  useDefaultProps,
  useFieldContext,
  useFormReset,
  useSafeId,
  useTranslator,
  withStatus,
} from "../../internal";
import { Checkbox } from "../checkbox";
import type { CheckboxGroupProps } from "./checkbox-group.types";

const FieldContext = getFieldContext();

/**
 * A question with several answers, each with a box of its own and one value for them all.
 *
 * **Use when** people may choose any number of up to about ten options.
 *
 * **Use instead:** `RadioGroup` for one answer, `MultiCombobox` for a long list, `Switch` for a setting
 * that works at once.
 *
 * **Note:** `onValueChange` gets every checked value, in the order of `options`.
 *
 * @example
 * ```tsx
 * import { CheckboxGroup } from "uireload/components/checkbox-group";
 *
 * <CheckboxGroup
 *   label="Send me news about"
 *   selectAll
 *   options={[
 *     { value: "releases", label: "Releases", description: "About once a month" },
 *     { value: "events", label: "Events" },
 *     { value: "tips", label: "Tips" },
 *   ]}
 *   onValueChange={(topics) => console.log(topics)}
 * />;
 * ```
 */
export const CheckboxGroup = forwardRef<HTMLFieldSetElement, CheckboxGroupProps>(
  function CheckboxGroup(inProps, ref) {
    const field = useFieldContext();
    const {
      options,
      value: valueProp,
      defaultValue = [],
      onValueChange,
      label,
      helperText,
      invalid = field?.invalid ?? false,
      status: statusProp,
      required = field?.required ?? false,
      disabled = field?.disabled ?? false,
      maxSelected = Number.POSITIVE_INFINITY,
      selectAll = false,
      variant = "plain",
      orientation = "vertical",
      columns,
      tone = "primary",
      size = "md",
      name,
      messages,
      classNames,
      slotProps,
      className,
      style,
      id: idProp,
      ...rest
    } = useDefaultProps("CheckboxGroup", inProps);
    const t = useTranslator(messages);
    const generated = useSafeId("uir-checks");
    const id = idProp ?? field?.id ?? generated;

    const [value, setValue, resetValue] = useControllableState<readonly string[]>({
      value: valueProp,
      defaultValue,
      onChange: (next) => onValueChange?.([...next]),
    });
    const root = useRef<HTMLFieldSetElement | null>(null);
    useFormReset(root, resetValue);

    const chosen = new Set(value);
    const full = value.length >= maxSelected;
    const isOff = (option: (typeof options)[number]): boolean =>
      disabled || option.disabled === true || (full && !chosen.has(option.value));
    /* Values that are not on the list stay: the list may still be loading. */
    const inOrder = (next: ReadonlySet<string>): string[] => [
      ...options.flatMap((option) => (next.has(option.value) ? [option.value] : [])),
      ...value.filter((one) => next.has(one) && !options.some((option) => option.value === one)),
    ];
    const toggle = (one: string, on: boolean): void => {
      const next = new Set(value);
      if (on) next.add(one);
      else next.delete(one);
      setValue(inOrder(next));
    };

    const free = options.filter((option) => option.disabled !== true);
    const freeChosen = free.filter((option) => chosen.has(option.value)).length;
    const allChosen = free.length > 0 && freeChosen === free.length;
    const toggleAll = (): void => {
      const next = new Set(value);
      for (const option of free) {
        if (allChosen) next.delete(option.value);
        else next.add(option.value);
      }
      setValue(inOrder(next));
    };

    /* The browser can only ask for one certain box, so "at least one" is said on the first of them. */
    const missing = required && !disabled && value.length === 0;
    const problem = t("checkboxGroup.required");
    useEffect(() => {
      const first = root.current?.querySelector<HTMLInputElement>(
        "[data-uir-option] input:not(:disabled)"
      );
      if (first === null || first === undefined) return;
      first.setCustomValidity(missing ? problem : "");
      return () => first.setCustomValidity("");
    }, [missing, problem, options.length]);

    const status = invalid ? undefined : (statusProp ?? field?.status);
    const helper = withStatus(invalid ? undefined : statusProp, helperText, t);
    const hasLabel = isRenderable(label);
    const hasHelper = isRenderable(helper);
    const helperId = hasHelper ? `${id}-helper` : field?.helperId;

    return (
      <fieldset
        aria-labelledby={hasLabel || rest["aria-label"] !== undefined ? undefined : field?.labelId}
        aria-describedby={helperId}
        {...rest}
        {...partProps("root", "uir-checkbox-group", classNames, slotProps, className)}
        ref={composeRefs(root, ref)}
        id={id}
        style={{ ...slotProps?.root?.style, ...style }}
        data-size={size}
        data-tone={tone}
        data-variant={variant}
        data-orientation={orientation}
        data-invalid={invalid ? "" : undefined}
        data-status={status}
        data-disabled={disabled ? "" : undefined}
      >
        {hasLabel ? (
          <legend {...partProps("label", "uir-checkbox-group__label", classNames, slotProps)}>
            {label}
            {required ? (
              <>
                <span aria-hidden="true" className="uir-checkbox-group__required">
                  {" *"}
                </span>
                <span className="uir-visually-hidden">{` ${t("common.required")}`}</span>
              </>
            ) : null}
          </legend>
        ) : null}
        {/* The boxes are not the control of a `FormField` around them. The group is. */}
        <FieldContext.Provider value={null}>
          {selectAll !== false && options.length > 1 && maxSelected >= options.length ? (
            <div
              {...partProps("select-all", "uir-checkbox-group__select-all", classNames, slotProps)}
            >
              <Checkbox
                label={typeof selectAll === "string" ? selectAll : t("checkboxGroup.selectAll")}
                checked={allChosen}
                indeterminate={freeChosen > 0 && !allChosen}
                disabled={disabled || free.length === 0}
                onCheckedChange={toggleAll}
                size={size}
                tone={tone}
              />
            </div>
          ) : null}
          <div
            {...partProps("options", "uir-checkbox-group__options", classNames, slotProps)}
            style={{
              ...slotProps?.options?.style,
              ...(columns === undefined
                ? {}
                : ({ "--uir-checkbox-group-columns": columns } as CSSProperties)),
            }}
            data-columns={columns === undefined ? undefined : ""}
          >
            {options.map((option) => {
              const checked = chosen.has(option.value);
              const off = isOff(option);
              return (
                <div
                  {...partProps("option", "uir-checkbox-group__option", classNames, slotProps)}
                  key={option.value}
                  data-uir-option=""
                  data-checked={checked ? "" : undefined}
                  data-disabled={off ? "" : undefined}
                >
                  {variant === "chip" ? (
                    <span className="uir-checkbox-group__tick" aria-hidden="true">
                      {glyph("check")}
                    </span>
                  ) : null}
                  {isRenderable(option.icon) ? (
                    <span
                      {...partProps("icon", "uir-checkbox-group__icon", classNames, slotProps)}
                      aria-hidden="true"
                    >
                      {option.icon}
                    </span>
                  ) : null}
                  <Checkbox
                    className={cx("uir-checkbox-group__checkbox")}
                    label={option.label}
                    helperText={option.description}
                    checked={checked}
                    disabled={off}
                    onCheckedChange={(on) => toggle(option.value, on)}
                    name={name}
                    value={option.value}
                    size={size}
                    tone={tone}
                    aria-invalid={invalid || undefined}
                  />
                </div>
              );
            })}
          </div>
        </FieldContext.Provider>
        {hasHelper ? (
          <div
            {...partProps("helper", "uir-checkbox-group__helper", classNames, slotProps)}
            id={helperId}
          >
            {helper}
          </div>
        ) : null}
      </fieldset>
    );
  }
);
