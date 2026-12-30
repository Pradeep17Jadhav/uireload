/**
 * Drawer.
 *
 * A panel that slides in from an edge. Modal or not — and the default is **not** modal, which is the
 * component's most consequential decision and the one worth arguing for.
 *
 * Modal is a focus trap and a scroll lock. Both are real costs to impose on a page, and for the most
 * common drawer there is none — a navigation drawer. A navigation drawer that traps focus is *worse*
 * than one that does not, because the user cannot reach the navigation item they opened it to change.
 */

import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  composeRefs,
  cx,
  holdPointer,
  isRenderable,
  Portal,
  useControllableState,
  useDismiss,
  useFocusTrap,
  useInnerLayerPress,
  useSafeId,
  useScrollLock,
  useDefaultProps,
  useTranslator,
  usePresence,
  useWhileOpen,
} from "../../internal";

/*
 * NOTE: this file deliberately does NOT import "./drawer.css".
 *
 * Component CSS is assembled into `uireload/styles.css` by `scripts/bundle-css.mjs`.
 */

import { IconButton } from "../icon-button";

import type { DrawerProps, DrawerCloseReason } from "./drawer.types";

/**
 * A panel that slides in from an edge of the screen.
 *
 * **Use when** showing filters, details or navigation without leaving the page.
 *
 * **Use instead:** `Dialog` for a short decision, `Popover` for content beside a control.
 *
 * **Note:** Set `modal` when the page behind must be blocked; it is off by default. `placement`
 * is logical (`inline-end` is the right edge in English).
 *
 * @example
 * ```tsx
 * import { useState } from "react";
 * import { Button } from "uireload/components/button";
 * import { Drawer } from "uireload/components/drawer";
 *
 * function Filters() {
 *   const [open, setOpen] = useState(false);
 *   return (
 *     <>
 *       <Button onClick={() => setOpen(true)}>Filters</Button>
 *       <Drawer open={open} onClose={() => setOpen(false)} title="Filters" placement="inline-end">
 *         Filter controls go here.
 *       </Drawer>
 *     </>
 *   );
 * }
 * ```
 */
export const Drawer = forwardRef<HTMLDivElement, DrawerProps>(function Drawer(inProps, ref) {
  const props = useDefaultProps("Drawer", inProps);
  const {
    children,
    open: openProp,
    defaultOpen = false,
    onClose,
    onOpenChange,
    placement = "inline-start",
    modal = false,
    size,
    floating = false,
    padding = "md",
    backdrop = "dim",
    title,
    handle,
    showClose = true,
    showCloseButton = showClose,
    closeLabel,
    closeButtonLabel = closeLabel,
    header,
    footer,
    dismissOnBackdropClick = true,
    closeOnBackdropPress = dismissOnBackdropClick,
    closeOnEscape = true,
    restoreFocus = true,
    disabled = false,
    initialFocus = "first",
    classNames,
    transition = "none",
    messages,
    className,
    style,
    ...rest
  } = props;
  const t = useTranslator(messages);

  const [open, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const baseId = useSafeId("uir-drawer");
  const titleId = `${baseId}-title`;

  /*
   * The panel as state rather than a ref.
   *
   * `Portal` renders `null` on its first pass so the server and client markup match, which means the
   * panel does not exist yet when the effects of the opening commit run. Keying the effects below on the
   * node runs them when it arrives, and only then: re-running them on a later render would pull focus
   * back to the panel while the user is typing in it.
   */
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  const panelRef = useMemo(() => ({ current: panel }), [panel]);
  const attachPanel = useMemo(() => composeRefs<HTMLDivElement>(setPanel, ref), [ref]);

  /*
   * Focus a non-modal panel when it opens, and give focus back when it closes.
   *
   * The modal path is the focus trap's job, and is deliberately skipped here: focusing the panel
   * *and* trapping would fight over the same element. Focus goes back only if it was still in the panel.
   * The page stays usable beside a non-modal drawer, so the user may well be somewhere else by then.
   */
  const movesFocus = !modal && initialFocus !== "none";
  const firstRef = typeof initialFocus === "object" ? initialFocus : undefined;
  const restoreFocusRef = useRef(restoreFocus);
  restoreFocusRef.current = restoreFocus;
  useEffect(() => {
    if (panel === null || !movesFocus) return;
    const doc = panel.ownerDocument;
    const previous = doc.activeElement as HTMLElement | null;
    if (!panel.contains(previous)) (firstRef?.current ?? panel).focus({ preventScroll: true });

    return () => {
      if (!restoreFocusRef.current) return;
      const current = doc.activeElement;
      if (current !== null && current !== doc.body && !panel.contains(current)) return;
      previous?.focus?.({ preventScroll: true });
    };
  }, [firstRef, movesFocus, panel]);

  /*
   * Ask to close, once.
   *
   * The `closed` ref is what makes Escape and a backdrop press landing in the same tick safe: a
   * consumer that navigates on `onClose` would otherwise navigate twice. It is cleared by the next
   * render rather than by `open` changing, so a parent that keeps the drawer open is asked again.
   */
  const closed = useRef(false);
  const [, rerender] = useState(0);

  useEffect(() => {
    closed.current = false;
  });

  const requestClose = useCallback(
    (reason: DrawerCloseReason) => {
      if (closed.current) return;
      closed.current = true;
      rerender((count) => count + 1);

      /* A controlled drawer only asks: `setOpen` calls `onOpenChange`, and the parent decides, as with `Dialog`. */
      setOpen(false);
      onClose?.(reason);
    },
    [onClose, setOpen]
  );

  /* ---- Modal behaviour ----------------------------------------------- */

  useScrollLock(modal && open);

  useFocusTrap({
    active: modal && open,
    containerRef: panelRef,
    /*
     * `container` focuses the panel itself.
     *
     * The alternative — the first tabbable descendant — is the close control in every drawer that has
     * one, which means the user opens a drawer and their first action is to close it. `none` leaves
     * focus where it was, which is the consumer's problem and their choice.
     */
    initialFocus:
      initialFocus === "none"
        ? false
        : initialFocus === "container"
          ? panelRef
          : initialFocus === "first"
            ? undefined
            : initialFocus,
    restoreFocus,
  });

  /* ---- Input --------------------------------------------------------- */

  /*
   * Beside a non-modal drawer the rest of the page is in use, so Escape is the drawer's only while focus is
   * in it. A modal one is the only thing in use, wherever focus happens to be.
   */
  const pressedInner = useInnerLayerPress(panelRef, modal && open);
  useDismiss({
    active: open,
    onDismiss: () => requestClose("escape"),
    containerRef: panelRef,
    escape: !closeOnEscape ? false : modal ? true : "inside",
    outsidePress: false,
    modal,
  });

  const onBackdropClick = (): void => {
    if (!closeOnBackdropPress || pressedInner()) return;
    requestClose("dismiss");
  };

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const { present, closing } = usePresence(open, [panelRef, backdropRef]);
  const content = useWhileOpen(open, { title, header, footer, children });

  const vertical = placement === "inline-start" || placement === "inline-end";
  const showHandle = handle ?? placement === "block-end";

  /*
   * Dragging the handle. Only along the axis that leaves the page, so a block-end sheet can be
   * pulled down and a block-start one up; the panel follows the pointer through a transform and
   * either dismisses or springs back on release.
   */
  const drag = useRef<{ start: number; at: number; time: number } | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const sign = placement === "block-start" ? -1 : 1;

  const onHandlePointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (disabled) return;
    holdPointer(event.currentTarget, event.pointerId);
    drag.current = { start: event.clientY, at: event.clientY, time: event.timeStamp };
  };

  const onHandlePointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (drag.current === null) return;
    drag.current.at = event.clientY;
    setDragOffset(Math.max(0, (event.clientY - drag.current.start) * sign));
  };

  const onHandlePointerUp = (event: React.PointerEvent<HTMLDivElement>): void => {
    const state = drag.current;
    drag.current = null;
    if (state === null) return;
    const distance = Math.max(0, (event.clientY - state.start) * sign);
    const height = panel?.getBoundingClientRect().height ?? 0;
    const velocity = distance / Math.max(1, event.timeStamp - state.time);
    setDragOffset(0);
    if (distance > height * 0.25 || (distance > 24 && velocity > 0.6)) requestClose("dismiss");
  };

  /*
   * The accessible name.
   *
   * A visible `title` names the drawer through `aria-labelledby`; otherwise whatever the consumer
   * passed through the root props is used. Stated here rather than spread across two attributes,
   * because `aria-label` and `aria-labelledby` together produce a name whose precedence is
   * `aria-labelledby` first — so setting both when only one was given gets the wrong answer.
   */
  const labelledBy = isRenderable(content.title) ? titleId : rest["aria-labelledby"];
  const label = labelledBy === undefined ? rest["aria-label"] : undefined;

  const isNamed = labelledBy !== undefined || label !== undefined;
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !open || isNamed) return;
    console.warn(
      "Drawer: no accessible name. Pass `title`, `aria-label` or `aria-labelledby`. " +
        'A `role="dialog"` with no name is announced as "dialog" and nothing else.'
    );
  }, [isNamed, open]);

  return (
    <Portal>
      {present ? (
        <>
          {modal ? (
            /*
             * The backdrop.
             *
             * `aria-hidden`, because it is a presentation of "the rest of the page is unavailable" and
             * `aria-modal` on the panel already says that. A backdrop in the accessibility tree is a
             * focusable stop that goes nowhere.
             */
            <div
              ref={backdropRef}
              data-transition={transition}
              data-backdrop={backdrop === "dim" ? undefined : backdrop}
              data-closing={closing ? "" : undefined}
              className={cx("uir-drawer__backdrop", classNames?.["backdrop"])}
              onClick={onBackdropClick}
              aria-hidden="true"
            />
          ) : null}

          <div
            {...rest}
            ref={attachPanel}
            /*
             * `role="dialog"` whether or not it is modal.
             *
             * A non-modal drawer is still a dialog: it has a name, it can contain anything, and
             * `dialog` is what tells a screen reader it is a region to read rather than a part of the
             * page flow. What differs is `aria-modal`, which is a promise about the *rest* of the
             * page — and this component only makes it when it has trapped focus and locked scrolling
             * to keep it.
             */
            role="dialog"
            aria-modal={modal || undefined}
            aria-labelledby={labelledBy}
            aria-label={label}
            /*
             * `tabIndex={-1}` so the panel can receive focus programmatically.
             *
             * It is not a tab stop — the elements inside it are — but without this the non-modal
             * path above cannot focus the panel at all.
             */
            tabIndex={-1}
            className={cx("uir-drawer", classNames?.root, className)}
            style={{
              ...style,
              ...(size === undefined ? {} : vertical ? { inlineSize: size } : { blockSize: size }),
              ...(dragOffset === 0
                ? {}
                : { transform: `translateY(${dragOffset * sign}px)`, transition: "none" }),
            }}
            data-placement={placement}
            data-floating={floating ? "" : undefined}
            data-padding={padding === "none" ? "none" : undefined}
            data-transition={transition}
            data-closing={closing ? "" : undefined}
            aria-hidden={closing ? true : rest["aria-hidden"]}
            data-modal={modal ? "" : undefined}
            data-disabled={disabled ? "" : undefined}
            data-vertical={vertical ? "" : undefined}
            data-handle={showHandle && !vertical ? "" : undefined}
            data-dragging={dragOffset === 0 ? undefined : ""}
          >
            {showHandle && !vertical ? (
              <div
                className={cx("uir-drawer__handle", classNames?.["handle"])}
                aria-hidden="true"
                onPointerDown={onHandlePointerDown}
                onPointerMove={onHandlePointerMove}
                onPointerUp={onHandlePointerUp}
                onPointerCancel={() => {
                  drag.current = null;
                  setDragOffset(0);
                }}
              >
                <span className={cx("uir-drawer__handle-bar", classNames?.["handle-bar"])} />
              </div>
            ) : null}
            {isRenderable(content.header) ? (
              <div className={cx("uir-drawer__header", classNames?.["header"])}>
                {content.header}
              </div>
            ) : null}

            {isRenderable(content.title) || showCloseButton ? (
              <div className={cx("uir-drawer__titlebar", classNames?.["titlebar"])}>
                {isRenderable(content.title) ? (
                  /*
                   * An `<h2>`.
                   *
                   * Fixed rather than configurable: the drawer's heading is a level in the document's
                   * outline, and a consumer who needs a different level can put their own heading in
                   * `header`. One level in the component, rather than a prop every caller has to
                   * think about.
                   */
                  <h2 className={cx("uir-drawer__title", classNames?.["title"])} id={titleId}>
                    {content.title}
                  </h2>
                ) : (
                  <span />
                )}

                {showCloseButton ? (
                  /*
                   * An `IconButton`, not a bare `<button>`.
                   *
                   * The drawer's close control is the same object as every other icon-only control in
                   * the library — square, one control height, the library's hover and focus ring — and
                   * hand-rolling it here is how it ended up with an up-arrow glyph and a glyph that was
                   * not centred inside its own button. Composing the shared component makes both of
                   * those impossible rather than merely fixed.
                   */
                  <IconButton
                    className={cx("uir-drawer__close", classNames?.["close"])}
                    aria-label={closeButtonLabel ?? t("common.close")}
                    onClick={() => requestClose("dismiss")}
                  >
                    {
                      /*
                       * Two crossed bars, drawn from `::before` and `::after` on one span.
                       *
                       * An `X` needs four arms and the previous version drew two: a square with a
                       * block-start and an inline-start border, rotated 45°, which is one arm of the
                       * cross and reads as an up-arrow. A box with all four borders and a
                       * background-coloured patch over the middle would draw a cross, but the patch is
                       * the *page's* colour, which is what makes it wrong over a translucent backdrop and
                       * on a scrollbar. Two bars need nothing but `currentColor`.
                       */
                      <span
                        className={cx("uir-drawer__close-glyph", classNames?.["close-glyph"])}
                        aria-hidden="true"
                      />
                    }
                  </IconButton>
                ) : null}
              </div>
            ) : null}

            <div className={cx("uir-drawer__body", classNames?.["body"])}>{content.children}</div>

            {isRenderable(content.footer) ? (
              <div className={cx("uir-drawer__footer", classNames?.["footer"])}>
                {content.footer}
              </div>
            ) : null}
          </div>
        </>
      ) : null}
    </Portal>
  );
});
