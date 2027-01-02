import type { ReactElement, ReactNode } from "react";
import { cx } from "./classnames";
import { FloatingNotch } from "./floating-notch";
import { isRenderable } from "./renderable";
import { partProps, type PartClassNames, type PartSlotProps } from "./slots";
import type { Translate } from "./translate";

export interface FieldLabelOptions {
  /** The class of the field, which the classes of its parts start with. */
  base: string;
  label: ReactNode;
  /** Puts the label in the box, and on its edge while `raised`. */
  floating: boolean | undefined;
  /** There is something in the box, so a label in it has to make room. */
  raised: boolean;
  /** Disabled or read-only: no answer to a pointer. */
  inert: boolean;
  /** The box has no outline of its own at rest. */
  plain?: boolean | undefined;
  required: boolean;
  id?: string | undefined;
  htmlFor: string;
  classNames: PartClassNames<"label"> | undefined;
  slotProps: PartSlotProps<"label"> | undefined;
  t: Translate;
}

/** A label, and where each part of it goes. Only one of `above` and `inside` is there. */
export interface FieldLabel {
  /** For the root of the field: its class, and what `floating-notch.css` looks for. */
  className: string;
  root: { "data-floating-label": "" | undefined };
  /** For the element with the box. */
  control: {
    "data-floating-notch": "" | undefined;
    "data-notch-raised": "" | undefined;
    "data-notch-inert": "" | undefined;
    "data-notch-plain": "" | undefined;
  };
  /** Before the box. */
  above: ReactElement | null;
  /** In the box, before everything else. */
  inside: ReactElement | null;
  /**
   * The outline of the box while the label is on it, drawn by `FloatingNotch` so that nothing crosses the
   * label. In the box as well.
   */
  outline: ReactElement | null;
}

const on = (value: boolean): "" | undefined => (value ? "" : undefined);

/** The label of a field that can have it above the box or on its edge. */
export function fieldLabel({
  base,
  label,
  floating: wanted,
  raised,
  inert,
  plain = false,
  required,
  id,
  htmlFor,
  classNames,
  slotProps,
  t,
}: FieldLabelOptions): FieldLabel {
  const hasLabel = isRenderable(label);
  const floating = wanted === true && hasLabel;
  const element = hasLabel ? (
    <label
      {...partProps(
        "label",
        cx(`${base}__label`, floating && "uir-floating-notch__label"),
        classNames,
        slotProps
      )}
      id={id}
      htmlFor={htmlFor}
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

  return {
    className: cx(base, floating && "uir-floating-field"),
    root: { "data-floating-label": on(floating) },
    control: {
      "data-floating-notch": on(floating),
      "data-notch-raised": on(floating && raised),
      "data-notch-inert": on(floating && inert),
      "data-notch-plain": on(floating && plain),
    },
    above: floating ? null : element,
    inside: floating ? element : null,
    outline: floating ? <FloatingNotch label={label} required={required} /> : null,
  };
}
