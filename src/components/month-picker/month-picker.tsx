/**
 * MonthPicker: `DateField` at month granularity. Values are `YYYY-MM`.
 */

import { forwardRef } from "react";
import { cx, useDefaultProps } from "../../internal";
import { DateField } from "../date-field";
import type { MonthPickerProps } from "./month-picker.types";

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
