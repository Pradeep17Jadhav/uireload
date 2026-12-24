/**
 * Alert.
 *
 * An inline, persistent status message. Reconciliation in `README.md`.
 */

import { forwardRef, useEffect } from "react";
import {
  composeHandlers,
  cx,
  partProps,
  statusGlyph,
  useDefaultProps,
  useTranslator,
} from "../../internal";
import type { AlertProps } from "./alert.types";

function isRenderable(node: unknown): boolean {
  return node !== undefined && node !== null && node !== false;
}

/**
 * A message in the page that stays until it is dealt with.
 *
 * **Use when** a form failed, a service is down, a trial is ending.
 *
 * **Use instead:** `Snackbar` for a passing confirmation, `Dialog` when an answer is needed, a
 * field's `helperText` for one wrong field.
 *
 * **Note:** It does not hide itself. With `dismissible`, remove it from your own state in
 * `onDismiss`.
 *
 * @example
 * ```tsx
 * import { Alert } from "uireload/components/alert";
 *
 * <Alert tone="danger" title="Payment failed" urgency="assertive">
 *   Your card was declined. Try another one.
 * </Alert>;
 * ```
 */
export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(inProps, ref) {
  const props = useDefaultProps("Alert", inProps);
  const {
    children,
    role: roleProp,
    urgency: urgencyProp,
    tone = "info",
    variant = "soft",
    size = "md",
    banner = false,
    actionPlacement = "below",
    title,
    titleLevel = "h3",
    action,
    dismissible = false,
    dismissLabel,
    onDismiss,
    icon,
    messages,
    className,
    classNames,
    slotProps,
    style,
    onClick,
    ...rest
  } = props;
  const t = useTranslator(messages);

  /*
   * `danger` is the one tone that interrupts. Everything else is polite: a success message that
   * cuts off a screen reader mid-sentence is worse than one that waits its turn.
   */
  const urgency = urgencyProp ?? (tone === "danger" ? "assertive" : "polite");

  // `role` and `aria-live` always say the same thing; `urgency` decides both.
  const role = roleProp ?? (urgency === "assertive" ? "alert" : "status");

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (roleProp === undefined) return;

    const expected = urgency === "assertive" ? "alert" : "status";
    if (roleProp === expected) return;

    console.warn(
      `Alert: \`role="${roleProp}"\` with \`urgency="${urgency}"\` is contradictory. ` +
        `role="${expected}"` +
        (expected === "alert" ? " is implicitly assertive and " : " is implicitly polite and ") +
        "the two always say the same thing. Ignoring `role`."
    );
  }, [roleProp, urgency]);

  const dismissName = dismissLabel ?? t("common.close");

  const Title = titleLevel;
  const glyph =
    icon === false ? null : isRenderable(icon) ? icon : statusGlyph(tone, "uir-alert__glyph");

  return (
    <div
      {...rest}
      ref={ref}
      className={cx("uir-alert", classNames?.root, className)}
      style={style}
      role={role}
      aria-live={urgency}
      aria-atomic="true"
      data-tone={tone}
      data-variant={variant}
      data-size={size === "md" ? undefined : size}
      data-banner={banner ? "" : undefined}
      data-action-placement={actionPlacement === "below" ? undefined : actionPlacement}
      data-urgency={urgency}
      data-dismissible={dismissible ? "" : undefined}
      data-has-title={isRenderable(title) ? "" : undefined}
      data-has-action={isRenderable(action) ? "" : undefined}
      onClick={onClick}
    >
      {glyph === null ? null : (
        <span {...partProps("icon", "uir-alert__icon", classNames, slotProps)} aria-hidden="true">
          {glyph}
        </span>
      )}

      <div {...partProps("body", "uir-alert__body", classNames, slotProps)}>
        {isRenderable(title) ? (
          <Title {...partProps("title", "uir-alert__title", classNames, slotProps)}>{title}</Title>
        ) : null}

        <div {...partProps("message", "uir-alert__message", classNames, slotProps)}>{children}</div>

        {isRenderable(action) ? (
          <div {...partProps("action", "uir-alert__action", classNames, slotProps)}>{action}</div>
        ) : null}
      </div>

      {dismissible ? (
        <button
          {...partProps("dismiss", "uir-alert__dismiss", classNames, slotProps)}
          type="button"
          aria-label={dismissName}
          onClick={composeHandlers<React.MouseEvent<HTMLButtonElement>>(
            (event) => {
              event.stopPropagation();
              onDismiss?.();
            },
            onClick === undefined
              ? undefined
              : (event: React.MouseEvent<HTMLButtonElement>): void => {
                  onClick(event as unknown as React.MouseEvent<HTMLDivElement>);
                }
          )}
        >
          {/* Two rotated bars, so the cross is `currentcolor` and needs nothing in forced colours. */}
          <span className="uir-alert__dismiss-glyph" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
});
