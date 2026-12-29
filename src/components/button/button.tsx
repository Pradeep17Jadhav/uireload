/**
 * Button.
 *
 * The reference implementation for every other control in the library. If you are
 * unsure how a control should behave, this file answers it; `docs/foundations.md`
 * answers why.
 *
 * Design reconciliation in `README.md`.
 */

import { forwardRef } from "react";
import type { ElementType, KeyboardEvent, MouseEvent, ReactElement, Ref } from "react";
import { cx, composeHandlers, partProps, useDefaultProps } from "../../internal";
import type { ButtonProps } from "./button.types";

/** The implementation's view of the props: the default element's, with `as` widened. */
type ButtonImplProps = Omit<ButtonProps, "as"> & { as?: ElementType | undefined };

const ButtonImpl = forwardRef<HTMLElement, ButtonImplProps>(function Button(inProps, ref) {
  const {
    as,
    href,
    variant = "outline",
    tone = "neutral",
    size = "md",
    shape = "rounded",
    disabled = false,
    loading = false,
    loadingIndicator,
    loadingText,
    startIcon,
    endIcon,
    fullWidth = false,
    type,
    className,
    classNames,
    slotProps,
    children,
    onClick,
    onKeyDown,
    tabIndex,
    role,
    ...rest
  } = useDefaultProps("Button", inProps);

  // `loading` is a stronger claim than `disabled`: it means "do not interact, and do
  // not let anyone submit the form this lives in".
  const inert = disabled || loading;
  const says = loading && loadingText !== undefined;

  const Element: ElementType = as ?? (href !== undefined ? "a" : "button");
  const native = Element === "button";
  // An anchor with an `href`, or any custom component (a router link), already has link
  // semantics. Only a bare non-interactive element needs to be told it is a button.
  const linkLike = Element === "a" || typeof Element !== "string";

  const elementProps: Record<string, unknown> = native
    ? { type: type ?? "button", disabled: inert, tabIndex, role }
    : {
        href,
        role: role ?? (linkLike ? undefined : "button"),
        tabIndex: inert ? -1 : (tabIndex ?? (linkLike ? undefined : 0)),
        "aria-disabled": inert || undefined,
      };

  return (
    <Element
      {...rest}
      {...elementProps}
      ref={ref}
      className={cx("uir-button", classNames?.root, className)}
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-shape={shape === "rounded" ? undefined : shape}
      data-disabled={inert ? "" : undefined}
      data-loading={loading ? (says ? "text" : "") : undefined}
      data-full-width={fullWidth ? "" : undefined}
      aria-busy={loading || undefined}
      onClick={(event: MouseEvent<HTMLElement>) => {
        // A native disabled button never fires this; an anchor or a custom element does, so the
        // activation is suppressed here: the navigation of a disabled link and the caller's handler.
        if (inert) event.preventDefault();
        else (onClick as ((event: MouseEvent<HTMLElement>) => void) | undefined)?.(event);
      }}
      onKeyDown={composeHandlers(
        (event: KeyboardEvent<HTMLElement>) => {
          // A non-native, non-link root has no built-in keyboard activation.
          if (native || linkLike || inert) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            event.currentTarget.click();
          }
        },
        onKeyDown as unknown as ((event: KeyboardEvent<HTMLElement>) => void) | undefined
      )}
    >
      {/*
        The wrapper is always present. Google Translate re-translates the subtree when
        it changes, and removing the node mid-flight crashes it. Visibility is CSS, driven
        by `data-loading`.
      */}
      <span
        {...partProps("loading", "uir-button__loading", classNames, slotProps)}
        aria-hidden="true"
      >
        {loadingIndicator ?? <span className="uir-button__spinner" />}
      </span>

      {startIcon ? (
        <span
          {...partProps(
            "start-icon",
            "uir-button__icon",
            classNames,
            slotProps,
            "uir-button__icon--start"
          )}
        >
          {startIcon}
        </span>
      ) : null}

      <span {...partProps("label", "uir-button__label", classNames, slotProps)}>
        {says ? loadingText : children}
      </span>
      {endIcon ? (
        <span
          {...partProps(
            "end-icon",
            "uir-button__icon",
            classNames,
            slotProps,
            "uir-button__icon--end"
          )}
        >
          {endIcon}
        </span>
      ) : null}
    </Element>
  );
});

ButtonImpl.displayName = "Button";

/** Polymorphic signature: `as` decides the element, and that element's props are accepted. */
export type ButtonComponent = (<C extends ElementType = "button">(
  props: ButtonProps<C> & { ref?: Ref<HTMLButtonElement> | Ref<HTMLElement> | undefined }
) => ReactElement | null) & { displayName?: string };

/**
 * A button that triggers an action. Renders a native `<button>`, or an `<a>` when `href` is set.
 *
 * **Use when** the user does something: save, submit, open a dialog, delete.
 *
 * **Use instead:** `Link` for navigation inside text, `IconButton` when there is only an icon,
 * `ToggleButton` for an on/off state.
 *
 * **Note:** `type` defaults to `"button"`, so set `type="submit"` to submit a form. Use
 * `variant="solid" tone="primary"` for the one main action on a page.
 *
 * @example
 * ```tsx
 * import { Button } from "uireload/components/button";
 *
 * <Button variant="solid" tone="primary" onClick={() => console.log("saved")}>
 *   Save changes
 * </Button>;
 * ```
 */
export const Button = ButtonImpl as unknown as ButtonComponent;
