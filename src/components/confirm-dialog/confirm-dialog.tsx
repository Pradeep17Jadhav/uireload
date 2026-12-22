/**
 * ConfirmDialog: a question with a way on and a way out. Built on `Dialog`, `Button`, `Alert`,
 * `Avatar`, `Text` and `Textbox`.
 */

import { forwardRef, useEffect, useRef, useState } from "react";
import {
  cx,
  isRenderable,
  statusGlyph,
  translator,
  useControllableState,
  useDefaultProps,
  useSafeId,
} from "../../internal";
import { Alert } from "../alert";
import { Avatar } from "../avatar";
import { Button } from "../button";
import { Dialog } from "../dialog";
import { Text } from "../text";
import { Textbox } from "../textbox";
import type { ConfirmDialogCancelReason, ConfirmDialogProps } from "./confirm-dialog.types";

/** Anything with a `then`: a promise from another realm or library is not an `instanceof Promise`. */
function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as { then?: unknown } | null | undefined)?.then === "function";
}

/**
 * A ready-made question before a step that matters, with a confirm and a cancel button.
 *
 * **Use when** a step deletes, sends, pays or publishes, and undoing it is hard.
 *
 * **Use instead:** `Dialog` for a form or anything longer; `toast` with an undo action when the step
 * can be undone.
 *
 * **Note:** return a promise from `onConfirm` and the dialog stays open and busy until it settles.
 * Closing goes through `onOpenChange`, so set your state there and not in `onConfirm`.
 *
 * @example
 * ```tsx
 * import { useState } from "react";
 * import { Button } from "uireload/components/button";
 * import { ConfirmDialog } from "uireload/components/confirm-dialog";
 *
 * function DeleteReport() {
 *   const [open, setOpen] = useState(false);
 *   return (
 *     <>
 *       <Button tone="danger" onClick={() => setOpen(true)}>
 *         Delete
 *       </Button>
 *       <ConfirmDialog
 *         open={open}
 *         onOpenChange={setOpen}
 *         tone="danger"
 *         title="Delete the March report?"
 *         description="It is removed for everyone. This cannot be undone."
 *         confirmLabel="Delete"
 *         onConfirm={() => fetch("/reports/march", { method: "DELETE" })}
 *       />
 *     </>
 *   );
 * }
 * ```
 */
export const ConfirmDialog = forwardRef<HTMLDivElement, ConfirmDialogProps>(
  function ConfirmDialog(inProps, ref) {
    const {
      title,
      description,
      children,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      onConfirm,
      onCancel,
      confirmLabel,
      cancelLabel,
      hideCancel = false,
      tone = "primary",
      icon,
      loading = false,
      confirmDisabled = false,
      requireText,
      errorText,
      initialFocus = tone === "danger" && !hideCancel ? "cancel" : "confirm",
      closeOnBackdropPress = false,
      closeOnEscape = true,
      align = "start",
      size = "sm",
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("ConfirmDialog", inProps);
    const t = translator(messages);
    const id = useSafeId("uir-confirm");

    const [open, setOpen] = useControllableState<boolean>({
      value: openProp,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });
    const [working, setWorking] = useState(false);
    const [failure, setFailure] = useState<{ error: unknown } | null>(null);
    const [typed, setTyped] = useState("");
    const mounted = useRef(true);
    useEffect(() => {
      mounted.current = true;
      return () => {
        mounted.current = false;
      };
    }, []);
    /* Every opening asks afresh, and an answer that belongs to an earlier one no longer counts. */
    const opening = useRef(0);
    useEffect(() => {
      opening.current += 1;
      if (!open) return;
      setWorking(false);
      setFailure(null);
      setTyped("");
    }, [open]);

    const busy = loading || working;
    const blocked = confirmDisabled || (requireText !== undefined && typed.trim() !== requireText);

    const confirm = (): void => {
      if (busy || blocked) return;
      setFailure(null);
      const result = onConfirm?.();
      if (!isThenable(result)) {
        setOpen(false);
        return;
      }
      setWorking(true);
      const mine = opening.current;
      const stale = (): boolean => !mounted.current || opening.current !== mine;
      result.then(
        () => {
          if (stale()) return;
          setWorking(false);
          setOpen(false);
        },
        (error: unknown) => {
          if (stale()) return;
          setWorking(false);
          setFailure({ error });
        }
      );
    };
    const cancel = (reason: ConfirmDialogCancelReason): void => {
      onCancel?.(reason);
      if (reason === "cancel") setOpen(false);
    };

    const focusTarget = useRef<HTMLButtonElement | null>(null);
    const shownIcon = icon === undefined ? statusGlyph(tone, "uir-confirm-dialog__glyph") : icon;
    const hasDescription = isRenderable(description);

    return (
      <Dialog
        aria-labelledby={`${id}-title`}
        aria-describedby={hasDescription ? `${id}-description` : undefined}
        {...rest}
        ref={ref}
        open={open}
        onOpenChange={setOpen}
        onClose={cancel}
        urgency="alert"
        size={size}
        initialFocus={requireText === undefined ? focusTarget : "auto"}
        closeOnEscape={closeOnEscape && !busy}
        closeOnBackdropPress={closeOnBackdropPress && !busy}
        className={cx("uir-confirm-dialog", classNames?.root, className)}
        data-align={align}
      >
        <div className={cx("uir-confirm-dialog__body", classNames?.body)}>
          {isRenderable(shownIcon) ? (
            <Avatar
              aria-hidden="true"
              tone={tone}
              size="lg"
              className={cx("uir-confirm-dialog__icon", classNames?.icon)}
            >
              {shownIcon}
            </Avatar>
          ) : null}
          <div className={cx("uir-confirm-dialog__copy", classNames?.copy)}>
            <Text
              as="h2"
              variant="h4"
              id={`${id}-title`}
              className={cx("uir-confirm-dialog__title", classNames?.title)}
            >
              {title}
            </Text>
            {hasDescription ? (
              <Text
                as="div"
                tone="muted"
                id={`${id}-description`}
                className={cx("uir-confirm-dialog__description", classNames?.description)}
              >
                {description}
              </Text>
            ) : null}
            {isRenderable(children) ? (
              <div className={cx("uir-confirm-dialog__content", classNames?.content)}>
                {children}
              </div>
            ) : null}
            {requireText === undefined ? null : (
              <Textbox
                fullWidth
                autoComplete="off"
                spellCheck={false}
                className={cx("uir-confirm-dialog__require", classNames?.require)}
                label={t("confirmDialog.typeToConfirm", { text: requireText })}
                value={typed}
                onValueChange={setTyped}
                disabled={busy}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.nativeEvent.isComposing) confirm();
                }}
              />
            )}
            {failure === null ? null : (
              <Alert
                tone="danger"
                role="alert"
                className={cx("uir-confirm-dialog__error", classNames?.error)}
              >
                {(typeof errorText === "function" ? errorText(failure.error) : errorText) ??
                  t("common.error")}
              </Alert>
            )}
          </div>
        </div>
        <div className={cx("uir-confirm-dialog__actions", classNames?.actions)}>
          {hideCancel ? null : (
            <Button
              ref={initialFocus === "cancel" ? focusTarget : undefined}
              variant="outline"
              tone="neutral"
              disabled={busy}
              className={cx("uir-confirm-dialog__cancel", classNames?.cancel)}
              onClick={() => cancel("cancel")}
            >
              {cancelLabel ?? t("confirmDialog.cancel")}
            </Button>
          )}
          <Button
            ref={initialFocus === "confirm" ? focusTarget : undefined}
            variant="solid"
            tone={tone}
            loading={busy}
            disabled={blocked}
            className={cx("uir-confirm-dialog__confirm", classNames?.confirm)}
            onClick={confirm}
          >
            {confirmLabel ?? t("confirmDialog.confirm")}
          </Button>
        </div>
      </Dialog>
    );
  }
);
