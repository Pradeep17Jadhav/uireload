import type { CSSProperties, HTMLAttributes, LabelHTMLAttributes, ReactNode, Ref } from "react";
import type { FieldStatus } from "../../foundations";
import type { PartClassNames, PartSlotProps } from "../../types";
import type { Messages } from "../../i18n";

/** What a `FormField` hands a render-function child. */
export interface FormFieldRenderProps {
  /** Put on the control. */
  id: string;
  /** Put on the control as `aria-describedby`, when defined. */
  "aria-describedby": string | undefined;
  /** Put on the control as `aria-invalid`. */
  "aria-invalid": true | undefined;
  /** Whether the field is required. */
  required: boolean;
  /** Whether the field is disabled. */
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
  /** Keep the description row's height when there is no `helperText`. @default false */
  reserveHelperSpace?: boolean | undefined;
  /** The value failed validation: danger description, `aria-invalid` on the control. @default false */
  invalid?: boolean | undefined;
  /**
   * Something to say about the value that is not an error: `warning`, `success` or `info`. Put the reason in
   * `helperText`. `invalid` goes before it.
   */
  status?: FieldStatus | undefined;
  /** Marks the label and tells the control. @default false */
  required?: boolean | undefined;
  /** Tells the control, and dims the label. @default false */
  disabled?: boolean | undefined;
  /** Label beside the control (`inline`) or above it (`stacked`). @default "stacked" */
  layout?: "stacked" | "inline" | undefined;
  /** The control, or a function given the ids and flags to spread onto a custom control. */
  children?: ReactNode | ((field: FormFieldRenderProps) => ReactNode);
  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;
  /** Extra class names per inner part, next to the stable `uir-*__<part>` classes. */
  classNames?: PartClassNames<FormFieldPart> | undefined;
  /** Native attributes per inner part. */
  slotProps?: PartSlotProps<FormFieldPart> | undefined;
  /** Merged onto the root element. */
  className?: string | undefined;
  /** Inline styles for the root element. */
  style?: CSSProperties | undefined;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
}

export type FormFieldProps = FormFieldOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof FormFieldOwnProps>;

export interface LabelOwnProps {
  /** The control. Defaults to the enclosing `FormField`'s control. */
  htmlFor?: string | undefined;
  /** Adds the marker and a visually hidden "required". Defaults from `FormField`. @default false */
  required?: boolean | undefined;
  /** Dims the label. Defaults from `FormField`. @default false */
  disabled?: boolean | undefined;
  /** The content. */
  children?: ReactNode;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLLabelElement> | undefined;
  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;
}

export type LabelProps = LabelOwnProps &
  Omit<LabelHTMLAttributes<HTMLLabelElement>, keyof LabelOwnProps>;

export interface HelperTextOwnProps {
  /** Defaults to the enclosing `FormField`'s description id. */
  id?: string | undefined;
  /** Painted in the danger role, at control weight. Defaults from `FormField`. @default false */
  invalid?: boolean | undefined;
  /**
   * Something to say about the value that is not an error: `warning`, `success` or `info`. Put the reason in
   * `helperText`. `invalid` goes before it.
   */
  status?: FieldStatus | undefined;
  /** The content. */
  children?: ReactNode;
  /** Forwarded to the root element. */
  ref?: Ref<HTMLDivElement> | undefined;
  /** Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. */
  messages?: Messages | undefined;
}

export type HelperTextProps = HelperTextOwnProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof HelperTextOwnProps>;
