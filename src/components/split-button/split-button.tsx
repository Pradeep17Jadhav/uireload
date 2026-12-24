/**
 * SplitButton: one main action, and an arrow that opens the alternatives. A `ButtonGroup` with a `Menu`.
 */

import { forwardRef, useRef, useState, type KeyboardEvent } from "react";
import { cx, glyph, useTranslator, useControllableState, useDefaultProps } from "../../internal";
import { Button } from "../button";
import { ButtonGroup } from "../button-group";
import { IconButton } from "../icon-button";
import { Menu, type MenuInitialFocus } from "../menu";
import type { SplitButtonProps } from "./split-button.types";

/**
 * A main action with a menu of alternatives beside it.
 *
 * **Use when** one choice is right most of the time, and the others are ways to do the same thing:
 * "Save", with "Save as draft" and "Save and close".
 *
 * **Use instead:** `Menu` on a `Button` when no choice is the usual one, `ButtonGroup` for a few actions
 * that should all be visible.
 *
 * **Note:** `onClick` and native attributes belong to the main button. Items are data, as in `Menu`.
 *
 * @example
 * ```tsx
 * import { SplitButton } from "uireload/components/split-button";
 *
 * <SplitButton
 *   variant="solid"
 *   tone="primary"
 *   onClick={() => console.log("save")}
 *   items={[
 *     { id: "draft", label: "Save as draft" },
 *     { id: "close", label: "Save and close" },
 *   ]}
 *   onAction={(id) => console.log(id)}
 * >
 *   Save
 * </SplitButton>;
 * ```
 */
export const SplitButton = forwardRef<HTMLButtonElement, SplitButtonProps>(
  function SplitButton(inProps, ref) {
    const {
      children,
      items,
      onAction,
      variant = "outline",
      tone = "neutral",
      size = "md",
      shape,
      disabled = false,
      menuDisabled = false,
      loading = false,
      startIcon,
      menuLabel,
      placement = "bottom",
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      fullWidth = false,
      messages,
      classNames,
      className,
      style,
      onKeyDown,
      ...rest
    } = useDefaultProps("SplitButton", inProps);
    const t = useTranslator(messages);
    const name = menuLabel ?? t("splitButton.menu");

    const [wanted, setOpen] = useControllableState<boolean>({
      value: openProp,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });
    const [initialFocus, setInitialFocus] = useState<MenuInitialFocus>("first");
    const groupRef = useRef<HTMLDivElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const locked = disabled || menuDisabled || loading;
    const open = wanted && !locked;

    /** `Alt` with an arrow opens the menu from either half. The arrow button also takes it without `Alt`. */
    const openFromKeyboard = (event: KeyboardEvent<HTMLButtonElement>, plain: boolean): void => {
      if (event.defaultPrevented || locked) return;
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      if (!event.altKey && !plain) return;
      event.preventDefault();
      setInitialFocus(event.key === "ArrowUp" && !event.altKey ? "last" : "first");
      setOpen(true);
    };

    return (
      <>
        <ButtonGroup
          ref={groupRef}
          variant={variant}
          tone={tone}
          size={size}
          shape={shape}
          fullWidth={fullWidth}
          className={cx("uir-split-button", classNames?.root, className)}
          style={style}
          data-open={open ? "" : undefined}
        >
          <Button
            {...rest}
            ref={ref}
            startIcon={startIcon}
            loading={loading}
            disabled={disabled}
            className={cx("uir-split-button__button", classNames?.button)}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              openFromKeyboard(event, false);
            }}
          >
            {children}
          </Button>
          <IconButton
            ref={toggleRef}
            aria-label={name}
            aria-haspopup="menu"
            aria-expanded={open}
            disabled={locked}
            className={cx("uir-split-button__toggle", classNames?.toggle)}
            onClick={() => {
              setInitialFocus("first");
              setOpen(!open);
            }}
            onKeyDown={(event) => openFromKeyboard(event, true)}
          >
            {glyph("chevron-down")}
          </IconButton>
        </ButtonGroup>
        <Menu
          anchor={toggleRef}
          open={open}
          onOpenChange={setOpen}
          items={items}
          onAction={onAction}
          initialFocus={initialFocus}
          placement={placement}
          label={name}
          className={classNames?.menu}
        />
      </>
    );
  }
);
