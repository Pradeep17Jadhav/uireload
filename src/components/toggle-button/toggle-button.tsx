/**
 * ToggleButton.
 *
 * A button with two states. Built by composing `Button`, so it inherits the entire
 * visual contract, and it changes only the pressed state and its ARIA expression.
 */

import { forwardRef } from "react";
import { cx, composeHandlers, useControllableState, useDefaultProps } from "../../internal";
import { Button } from "../button";

import type { ToggleButtonProps } from "./toggle-button.types";

/**
 * A button that stays pressed or not pressed.
 *
 * **Use when** one option is switched on or off in a toolbar: bold, mute, pin.
 *
 * **Use instead:** `Switch` for a setting with a label, `Checkbox` in a form,
 * `ToggleButtonGroup` to choose between several.
 *
 * **Note:** Inside a `ToggleButtonGroup`, give each one a `value`; the group then owns the
 * pressed state.
 *
 * @example
 * ```tsx
 * import { ToggleButton } from "uireload/components/toggle-button";
 *
 * <ToggleButton defaultPressed onPressedChange={(pressed) => console.log(pressed)}>
 *   Bold
 * </ToggleButton>;
 * ```
 */
export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(
  function ToggleButton(inProps, ref) {
    const {
      variant = "outline",
      tone = "neutral",
      size = "md",
      shape = "rounded",
      pressed: pressedProp,
      defaultPressed = false,
      onPressedChange,
      disabled = false,
      value,
      startIcon,
      className,
      type = "button",
      children,
      onClick,
      // Set by the group; undefined when standalone, which keeps `role="button"`.
      role,
      tabIndex,
      ...rest
    } = useDefaultProps("ToggleButton", inProps);
    const [pressed, setPressed] = useControllableState({
      value: pressedProp,
      defaultValue: defaultPressed,
      onChange: onPressedChange,
    });

    const asRadio = role === "radio";

    return (
      <Button
        {...rest}
        ref={ref}
        type={type}
        role={role}
        tabIndex={tabIndex}
        variant={variant}
        tone={tone}
        size={size}
        shape={shape}
        disabled={disabled}
        startIcon={startIcon}
        className={cx("uir-toggle-button", className)}
        // Exactly one of these two is rendered, chosen by `role`. Emitting both would be
        // an ARIA conflict: `aria-pressed` on an element whose role is `radio` is
        // ignored by assistive technology at best and confusing at worst.
        aria-pressed={asRadio ? undefined : pressed}
        aria-checked={asRadio ? pressed : undefined}
        data-pressed={pressed ? "" : undefined}
        onClick={composeHandlers((event: React.MouseEvent<HTMLButtonElement>) => {
          if (disabled) {
            event.preventDefault();
            return;
          }
          setPressed(!pressed);
        }, onClick)}
      >
        {children}
      </Button>
    );
  }
);
