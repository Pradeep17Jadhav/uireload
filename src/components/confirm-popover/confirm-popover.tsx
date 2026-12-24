/** ConfirmPopover: a small question beside the button it belongs to. Built on `Popover`, `Button` and `Text`. */

import {
  cloneElement,
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactElement,
} from "react";
import {
  composeRefs,
  cx,
  elementRef,
  isRenderable,
  isThenable,
  statusGlyph,
  useControllableState,
  useDefaultProps,
  useFocusTrap,
  useNodeRef,
  useSafeId,
  useTranslator,
} from "../../internal";
import { Button } from "../button";
import { Popover } from "../popover";
import { Text } from "../text";
import type { ConfirmPopoverCancelReason, ConfirmPopoverProps } from "./confirm-popover.types";

/**
 * A short "Are you sure?" that opens beside the button that was pressed.
 *
 * **Use when** a small step in a list or a toolbar should not happen by a slip: removing a row, resetting
 * a filter.
 *
 * **Use instead:** `ConfirmDialog` for a step that destroys a lot, `toast` with an undo action when the step
 * can be undone.
 *
 * **Note:** it adds its own press to the button inside it. Do the step in `onConfirm`, not in the button's
 * `onClick`.
 *
 * @example
 * ```tsx
 * import { Button } from "uireload/components/button";
 * import { ConfirmPopover } from "uireload/components/confirm-popover";
 *
 * <ConfirmPopover
 *   tone="danger"
 *   title="Remove Asha from the team?"
 *   description="They lose access at once."
 *   confirmLabel="Remove"
 *   onConfirm={() => fetch("/team/asha", { method: "DELETE" })}
 * >
 *   <Button variant="outline">Remove</Button>
 * </ConfirmPopover>;
 * ```
 */
export const ConfirmPopover = forwardRef<HTMLDivElement, ConfirmPopoverProps>(
  function ConfirmPopover(inProps, ref) {
    const {
      children,
      title,
      description,
      content,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      onConfirm,
      onCancel,
      skip = false,
      confirmLabel,
      cancelLabel,
      hideCancel = false,
      tone = "primary",
      icon,
      errorText,
      initialFocus = tone === "danger" && !hideCancel ? "cancel" : "confirm",
      actionsAlign = "end",
      size = "sm",
      placement = "top",
      arrow = true,
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("ConfirmPopover", inProps);
    const t = useTranslator(messages);
    const id = useSafeId("uir-confirm-popover");

    const [open, setOpen] = useControllableState<boolean>({
      value: openProp,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });
    const [busy, setBusy] = useState(false);
    const [failure, setFailure] = useState<{ error: unknown } | null>(null);
    /* Every opening asks afresh, and an answer that belongs to an earlier one no longer counts. */
    const opening = useRef(0);
    useEffect(() => {
      opening.current += 1;
      /* On closing and not on opening, because a step without a question opens with its failure. */
      if (!open) {
        setBusy(false);
        setFailure(null);
      }
      return () => {
        opening.current += 1;
      };
    }, [open]);

    const trigger = useRef<HTMLElement | null>(null);
    const [surface, attachSurface] = useNodeRef<HTMLDivElement>();
    const surfaceRef = useMemo(() => composeRefs(attachSurface, ref), [attachSurface, ref]);
    const focusTarget = useRef<HTMLButtonElement | null>(null);
    useFocusTrap({ active: open, containerRef: surface, initialFocus: focusTarget });

    /* A button that waits is disabled, and a disabled button loses the focus. The popover holds it until
       the step has failed, and then the button to try again has it. */
    const confirm = useRef<HTMLButtonElement | null>(null);
    useEffect(() => {
      if (busy) surface.current?.focus();
    }, [busy, surface]);
    useEffect(() => {
      if (failure !== null) confirm.current?.focus();
    }, [failure]);

    const run = (): void => {
      if (busy) return;
      setFailure(null);
      const result = onConfirm?.();
      if (!isThenable(result)) {
        setOpen(false);
        return;
      }
      setBusy(true);
      const mine = opening.current;
      result.then(
        () => {
          if (opening.current !== mine) return;
          setBusy(false);
          setOpen(false);
        },
        (error: unknown) => {
          if (opening.current !== mine) return;
          setBusy(false);
          setFailure({ error });
          /* A step that was done without a question opens one, so that its failure can be seen. */
          setOpen(true);
        }
      );
    };
    const cancel = (reason: ConfirmPopoverCancelReason): void => {
      if (busy) return;
      setOpen(false);
      onCancel?.(reason);
    };

    const isFirst = initialFocus === "confirm" || hideCancel;
    const confirmRef = useMemo(
      () => (isFirst ? composeRefs(confirm, focusTarget) : confirm),
      [isFirst]
    );

    const child = children as ReactElement<Record<string, unknown>>;
    const pressed = child.props["onClick"] as ((event: MouseEvent) => void) | undefined;
    const shownIcon = icon === undefined ? statusGlyph(tone, "uir-confirm-popover__glyph") : icon;
    const hasDescription = isRenderable(description);

    return (
      <>
        {cloneElement(child, {
          ref: composeRefs(trigger, elementRef<HTMLElement>(child)),
          "aria-haspopup": skip ? undefined : "dialog",
          "aria-expanded": skip ? undefined : open,
          onClick: (event: MouseEvent) => {
            pressed?.(event);
            if (event.defaultPrevented) return;
            if (skip) run();
            else if (open) cancel("outside-press");
            else setOpen(true);
          },
        })}
        <Popover
          {...rest}
          ref={surfaceRef}
          open={open}
          onOpenChange={() => undefined}
          onClose={cancel}
          anchor={trigger}
          placement={placement}
          arrow={arrow}
          tone="neutral"
          tabIndex={-1}
          autoFocus={false}
          restoreFocus={false}
          aria-labelledby={`${id}-title`}
          aria-describedby={hasDescription ? `${id}-description` : undefined}
          className={cx("uir-confirm-popover", classNames?.root, className)}
          data-busy={busy ? "" : undefined}
        >
          <div className={cx("uir-confirm-popover__body", classNames?.body)} data-tone={tone}>
            {isRenderable(shownIcon) ? (
              <span
                className={cx("uir-confirm-popover__icon", classNames?.icon)}
                aria-hidden="true"
              >
                {shownIcon}
              </span>
            ) : null}
            <div className={cx("uir-confirm-popover__copy", classNames?.copy)}>
              <Text
                as="div"
                variant="h5"
                id={`${id}-title`}
                className={cx("uir-confirm-popover__title", classNames?.title)}
              >
                {title}
              </Text>
              {hasDescription ? (
                <Text
                  as="div"
                  tone="muted"
                  id={`${id}-description`}
                  className={cx("uir-confirm-popover__description", classNames?.description)}
                >
                  {description}
                </Text>
              ) : null}
              {isRenderable(content) ? (
                <div className={cx("uir-confirm-popover__content", classNames?.content)}>
                  {content}
                </div>
              ) : null}
              {failure === null ? null : (
                <Text
                  as="div"
                  role="alert"
                  className={cx("uir-confirm-popover__error", classNames?.error)}
                >
                  {(typeof errorText === "function" ? errorText(failure.error) : errorText) ??
                    t("common.error")}
                </Text>
              )}
            </div>
          </div>
          <div
            className={cx("uir-confirm-popover__actions", classNames?.actions)}
            data-align={actionsAlign}
          >
            {hideCancel ? null : (
              <Button
                ref={initialFocus === "cancel" ? focusTarget : undefined}
                variant="outline"
                tone="neutral"
                size={size}
                disabled={busy}
                className={cx("uir-confirm-popover__cancel", classNames?.cancel)}
                onClick={() => cancel("cancel")}
              >
                {cancelLabel ?? t("confirmDialog.cancel")}
              </Button>
            )}
            <Button
              ref={confirmRef}
              variant="solid"
              tone={tone}
              size={size}
              loading={busy}
              className={cx("uir-confirm-popover__confirm", classNames?.confirm)}
              onClick={run}
            >
              {confirmLabel ?? t("confirmDialog.confirm")}
            </Button>
          </div>
        </Popover>
      </>
    );
  }
);
