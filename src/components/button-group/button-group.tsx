/**
 * ButtonGroup: buttons that belong together, joined into one shape.
 *
 * The shared look reaches the buttons through the same context that `UIReloadConfigProvider` uses, so a
 * button inside a wrapper of the caller's own gets it as well.
 */

import { forwardRef } from "react";
import { cx, MemberDefaults, useDefaultProps } from "../../internal";
import type { ButtonGroupProps } from "./button-group.types";

const MEMBERS = ["Button", "IconButton", "ToggleButton"] as const;

/**
 * Related buttons joined into one unit.
 *
 * **Use when** two to five actions belong together, such as "Day", "Week" and "Month" exports.
 *
 * **Use instead:** `ToggleButtonGroup` to choose a value, `SplitButton` for one action with
 * alternatives, `Toolbar` for many actions.
 *
 * **Note:** `variant`, `tone`, `size` and `disabled` on the group reach every button. A button's own
 * props win.
 *
 * @example
 * ```tsx
 * import { Button } from "uireload/components/button";
 * import { ButtonGroup } from "uireload/components/button-group";
 *
 * <ButtonGroup label="Export" variant="outline">
 *   <Button>PDF</Button>
 *   <Button>CSV</Button>
 *   <Button>Print</Button>
 * </ButtonGroup>;
 * ```
 */
export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(
  function ButtonGroup(inProps, ref) {
    const {
      children,
      label,
      variant,
      tone,
      size,
      shape,
      disabled,
      orientation = "horizontal",
      attached = true,
      fullWidth = false,
      className,
      ...rest
    } = useDefaultProps("ButtonGroup", inProps);

    return (
      <div
        role="group"
        aria-label={label}
        {...rest}
        ref={ref}
        className={cx("uir-button-group", className)}
        data-orientation={orientation}
        data-shape={attached ? shape : undefined}
        data-attached={attached ? "" : undefined}
        data-full-width={fullWidth ? "" : undefined}
      >
        <MemberDefaults
          names={MEMBERS}
          props={{ variant, tone, size, shape: attached ? undefined : shape, disabled }}
        >
          {children}
        </MemberDefaults>
      </div>
    );
  }
);
