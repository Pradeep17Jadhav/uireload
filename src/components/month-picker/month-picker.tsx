/**
 * MonthPicker: `DateField` at month granularity. Values are `YYYY-MM`.
 */

import { forwardRef } from "react";
import { cx, useDefaultProps } from "../../internal";
import { DateField } from "../date-field";
import type { MonthPickerProps } from "./month-picker.types";

/**
 * A month input with a popup grid of months.
 *
 * **Use when** a form needs a month and year, such as a statement period.
 *
 * **Use instead:** `DateField` for a full date.
 *
 * **Note:** Values are `"YYYY-MM"` strings or `null`.
 *
 * @example
 * ```tsx
 * import { MonthPicker } from "uireload/components/month-picker";
 *
 * <MonthPicker label="Statement month" defaultValue="2026-03" onValueChange={(m) => console.log(m)} />;
 * ```
 */
export const MonthPicker = forwardRef<HTMLInputElement, MonthPickerProps>(
  function MonthPicker(inProps, ref) {
    const props = useDefaultProps("MonthPicker", inProps);
    return (
      <DateField
        {...props}
        ref={ref}
        className={cx("uir-month-picker", props.className)}
        granularity="month"
      />
    );
  }
);
