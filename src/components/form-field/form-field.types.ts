import type { CSSProperties, HTMLAttributes, LabelHTMLAttributes, ReactNode, Ref } from "react";
import type { PartClassNames, PartSlotProps } from "../../types";

/** What a `FormField` hands a render-function child. */
export interface FormFieldRenderProps {
  /** Put on the control. */
  id: string;
  /** Put on the control as `aria-describedby`, when defined. */
  "aria-describedby": string | undefined;
  /** Put on the control as `aria-invalid`. */
  "aria-invalid": true | undefined;
  required: boolean;
  disabled: boolean;
}

export type FormFieldPart = "root" | "label" | "helper";

export interface FormFieldOwnProps {
  /**
   * The control's id. Generated when omitted, in a form that is safe to use in a CSS
   * selector.
   */
  id?: string | undefined;
  /** Visible label, a real `<label for>`. */
  label?: ReactNode | undefined;
  /** Description, announced through `aria-describedby`. */
  helperText?: ReactNode | undefined;
  /** Keep the description row's height when there is no `helperText`. */
  reserveHelperSpace?: boolean | undefined;
  /** The value failed validation: danger description, `aria-invalid` on the control. */
  invalid?: boolean | undefined;
  /** Marks the label and tells the control. */
  required?: boolean | undefined;
  /** Tells the control, and dims the label. */
  disabled?: boolean | undefined;
  /** Label beside the control (`inline`) or above it (`stacked`). @default "stacked" */
  layout?: "stacked" | "inline" | undefined;
  /** The control, or a function given the ids and flags to spread onto a custom control. */
  children?: ReactNode | ((field: FormFieldRenderProps) => ReactNode);
  classNames?: PartClassNames<FormFieldPart> | undefined;
  slotProps?: PartSlotProps<FormFieldPart> | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  ref?: Ref<HTMLDivElement> | undefined;
}

export type FormFieldProps = FormFieldOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof FormFieldOwnProps>;

export interface LabelOwnProps {
  /** The control. Defaults to the enclosing `FormField`'s control. */
  htmlFor?: string | undefined;
  /** Adds the marker and a visually hidden "required". Defaults from `FormField`. */
  required?: boolean | undefined;
  /** Dims the label. Defaults from `FormField`. */
  disabled?: boolean | undefined;
  children?: ReactNode;
  ref?: Ref<HTMLLabelElement> | undefined;
}

export type LabelProps = LabelOwnProps &
  Omit<LabelHTMLAttributes<HTMLLabelElement>, keyof LabelOwnProps>;

export interface HelperTextOwnProps {
  /** Defaults to the enclosing `FormField`'s description id. */
  id?: string | undefined;
  /** Painted in the danger role, at control weight. Defaults from `FormField`. */
  invalid?: boolean | undefined;
  children?: ReactNode;
  ref?: Ref<HTMLDivElement> | undefined;
}

export type HelperTextProps = HelperTextOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof HelperTextOwnProps>;
