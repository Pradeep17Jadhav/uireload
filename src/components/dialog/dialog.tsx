/**
 * Dialog.
 *
 * A modal surface that interrupts the page: a confirmation, a form, a message that has to be
 * dealt with before anything else.
 *
 * It deliberately does not compose `Popover`. A dialog is viewport-centred rather than anchored,
 * has no arrow and no placement, and its dismissal rules are not optional in the way a popover's
 * are. Forcing it into `Popover` with a `centre` placement would be reuse for its own sake. What it
 * does share is the infrastructure: `Portal`, `useScrollLock`, `useFocusTrap` and `useDismiss`
 * from `src/internal/overlay.ts` and `src/internal/focus.ts`.
 */

import {
  Children,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Portal,
  composeRefs,
  cx,
  useControllableState,
  useDismiss,
  useFocusTrap,
  useInnerLayerPress,
  useIsomorphicLayoutEffect,
  useScrollLock,
  useSafeId,
  useDefaultProps,
  useTranslator,
  usePresence,
  useWhileOpen,
} from "../../internal";
import type { PartClassNames } from "../../types";

/*
 * NOTE: this file deliberately does NOT import "./dialog.css".
 *
 * Component CSS is assembled into `uireload/styles.css` by `scripts/bundle-css.mjs`. Importing
 * it from JavaScript would make the package non-tree-shakeable and would duplicate the rules in
 * every consumer bundle.
 */

import type {
  DialogActionsProps,
  DialogCloseReason,
  DialogContentProps,
  DialogPart,
  DialogProps,
  DialogTitleProps,
} from "./dialog.types";

/**
 * Whether a slot has anything to render. `0` and `""` count as renderable; only `undefined`,
 * `null` and `false` mean "not supplied".
 */
function isRenderable(node: unknown): boolean {
  return node !== undefined && node !== null && node !== false;
}

/*
 * A modal surface.
 *
 * ```html
 * <div class="uir-dialog__backdrop" aria-hidden="true"></div>
 * <div class="uir-dialog" role="dialog" aria-modal="true" aria-labelledby>
 *   <div class="uir-dialog__header">
 *     <h2 class="uir-dialog__title" id>…</h2>
 *     <button class="uir-dialog__close">…</button>
 *   </div>
 *   <div class="uir-dialog__content">…</div>
 *   <div class="uir-dialog__footer">…</div>
 * </div>
 * ```
 */

/**
 * A modal window that blocks the page until it is dealt with.
 *
 * **Use when** a decision or short form must be finished first: confirm a delete, rename an
 * item.
 *
 * **Use instead:** `Drawer` for longer side content, `Popover` for content beside a control,
 * `ConfirmDialog` for a yes or no question, `Alert` or `Snackbar` for a message.
 *
 * **Note:** It has no trigger of its own: keep `open` in state. Name it with `DialogTitle`,
 * `title` or `label`.
 *
 * @example
 * ```tsx
 * import { useState } from "react";
 * import { Button } from "uireload/components/button";
 * import { Dialog, DialogActions, DialogContent, DialogTitle } from "uireload/components/dialog";
 *
 * function DeleteAccount() {
 *   const [open, setOpen] = useState(false);
 *   return (
 *     <>
 *       <Button tone="danger" onClick={() => setOpen(true)}>
 *         Delete account
 *       </Button>
 *       <Dialog open={open} onOpenChange={setOpen}>
 *         <DialogTitle>Delete your account?</DialogTitle>
 *         <DialogContent>This cannot be undone.</DialogContent>
 *         <DialogActions>
 *           <Button onClick={() => setOpen(false)}>Cancel</Button>
 *           <Button variant="solid" tone="danger" onClick={() => setOpen(false)}>
 *             Delete
 *           </Button>
 *         </DialogActions>
 *       </Dialog>
 *     </>
 *   );
 * }
 * ```
 */
export function Dialog(inProps: DialogProps) {
  const props = useDefaultProps("Dialog", inProps);
  const {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onClose,
    urgency = "normal",
    title,
    label,
    tone = "neutral",
    size = "md",
    maxWidth,
    fullWidth = false,
    fullScreen = false,
    fullScreenBelow,
    placement = "center",
    backdrop = "dim",
    scroll = "paper",
    padding = "md",
    initialFocus = "auto",
    restoreFocus = true,
    closeOnEscape = true,
    closeOnBackdropPress = true,
    header,
    footer,
    showCloseButton = false,
    closeButtonLabel,
    classNames,
    messages,
    className,
    style,
    children,
    id,
    ref,
    ...rest
  } = props;
  const t = useTranslator(messages);

  const [open, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  /*
   * Whether the surface node exists *yet*.
   *
   * `Portal` renders nothing on its first pass, because it must or the server and the client would
   * disagree. The surface therefore arrives one commit after `open` flips, so anything keyed off
   * `open` alone runs against a container that is not there yet — and `useFocusTrap` keys its
   * effect off ref identity, so it never looks again. This is the same trap `Popover` fell into.
   */
  const [surfaceNode, setSurfaceNode] = useState<HTMLDivElement | null>(null);
  const generatedId = useSafeId("uir-dialog");

  // Memoised: a ref callback with a new identity is detached and reattached on every render.
  const surfaceRefCallback = useMemo(() => composeRefs<HTMLDivElement>(setSurfaceNode, ref), [ref]);

  /*
   * The id of a mounted `DialogTitle`, reported by the title itself. It can sit anywhere, inside a form
   * for instance, and carry an `id` of its own, and neither can be seen by looking at `children`.
   */
  const [partTitleId, setPartTitleId] = useState<string | null>(null);

  /*
   * A ref object built from `surfaceNode` rather than a mutable one, so `useFocusTrap`'s effect
   * re-runs when the node appears. Its dependency is the ref *identity*, and a ref whose `.current`
   * changes in place produces no new identity — so a `useRef` here would leave the trap activated
   * against a container that does not exist yet, and it would never look again.
   *
   * `useMemo` rather than a literal: a fresh object on every render would re-run the trap's effect
   * on every render of an open dialog, stealing focus back to its first element each time.
   */
  const trapContainerRef = useMemo<React.RefObject<HTMLDivElement | null>>(
    () => ({ current: surfaceNode }),
    [surfaceNode]
  );

  /* ---- Modality ------------------------------------------------------ */

  /*
   * A dialog is always modal. That is its entire definition: it interrupts the page, and the rest
   * of the page cannot be interacted with until it is answered. `aria-modal` is therefore not
   * configurable even though it is configurable elsewhere in the ecosystem, because a non-modal
   * `dialog` role is a contradiction; there is no `modal` prop here because there is no non-modal
   * mode.
   */
  useScrollLock(open);
  useDismiss({
    active: open,
    onDismiss: (reason) => {
      /*
       * `useDismiss` reports `"outside-press"`, but a dialog has no meaningful outside: the
       * backdrop covers the page, so its press is the backdrop's press, reported below. Mapping the
       * one case that is not Escape onto the backdrop reason keeps the type honest — a dialog is
       * never dismissed by clicking "somewhere else", only by clicking *the backdrop*.
       */
      setOpen(false);
      onClose?.(reason === "escape" ? "escape" : "backdrop-press");
    },
    containerRef: trapContainerRef,
    escape: closeOnEscape,
    outsidePress: false,
    modal: true,
  });

  const pressedInner = useInnerLayerPress(trapContainerRef, open);

  useFocusTrap({
    active: open,
    containerRef: trapContainerRef,
    initialFocus:
      initialFocus === "container"
        ? trapContainerRef
        : initialFocus === "auto"
          ? undefined
          : initialFocus,
    restoreFocus,
  });

  const hasTitlePart = Children.toArray(children).some(
    (child) => isValidElement(child) && child.type === DialogTitle
  );
  const isNamed =
    isRenderable(title) ||
    hasTitlePart ||
    partTitleId !== null ||
    (label ?? rest["aria-label"] ?? rest["aria-labelledby"]) !== undefined;

  /*
   * A dialog with no name is announced as "dialog" and nothing else, which is not enough to tell
   * a user what they have just been interrupted by. Warns in development, never throws, because a
   * consumer who labelled it with their own `aria-label` has satisfied a requirement this cannot
   * see. Same rule as `Popover`, `Textbox` and `ToggleButtonGroup`.
   */
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !open) return;
    // The title part, if there is one, has reported itself once the surface is there.
    if (isNamed || surfaceNode === null) return;

    console.warn(
      "Dialog: no accessible name. Pass a `DialogTitle`, `title` or `label`. " +
        'A `role="dialog"` with no name is announced as "dialog" and nothing else.'
    );
  }, [open, isNamed, surfaceNode]);

  const titleContext = useMemo(
    () => ({ id: `${id ?? generatedId}-title`, report: setPartTitleId }),
    [generatedId, id]
  );

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const { present, closing } = usePresence(open, [trapContainerRef, backdropRef]);
  const content = useWhileOpen(open, { title, header, footer, children });

  if (!present) return null;

  const usesParts =
    hasTitlePart ||
    Children.toArray(content.children).some(
      (child) => isValidElement(child) && PARTS.has(child.type as unknown as object)
    );
  const hasTitle = isRenderable(content.title);
  const ownTitleId = `${id ?? generatedId}-title`;
  const titleId = hasTitle ? ownTitleId : (partTitleId ?? (hasTitlePart ? ownTitleId : undefined));

  /*
   * The surface's accessible name.
   *
   * `aria-label` is written after `{...rest}` in the JSX, because it must not be emitted when a
   * heading exists — a dangling `aria-labelledby` makes assistive technology fall back to nothing
   * and suppress the `aria-label` with it. But "written after the spread" also means it would
   * overwrite a consumer's own `aria-label`, dropping the name and leaving an unnamed
   * `role="dialog"`. So the consumer's value is read out of `rest` and used as the fallback.
   *
   * The same reasoning, and the same fix, as `Popover`.
   */
  const consumerAriaLabel = rest["aria-label"];
  const consumerAriaLabelledBy = rest["aria-labelledby"];
  const accessibleName = label ?? consumerAriaLabel;
  const labelledBy = titleId ?? consumerAriaLabelledBy;

  const closeLabel = closeButtonLabel ?? t("common.close");

  const close = (reason: DialogCloseReason): void => {
    setOpen(false);
    onClose?.(reason);
  };

  const pressBackdrop = (): void => {
    if (closeOnBackdropPress && !pressedInner()) close("backdrop-press");
  };

  return (
    <Portal>
      {/*
        `aria-hidden` rather than an interactive element: the backdrop is not a control, and the
        Escape and backdrop-press paths are handled by `useDismiss` and the click below. Giving
        it `aria-hidden` keeps it out of the accessibility tree, where an unnamed, unlabelled
        button would be an axe violation and a tab stop nobody can name.
      */}
      <div
        ref={backdropRef}
        className={cx("uir-dialog__backdrop", classNames?.["backdrop"])}
        aria-hidden="true"
        data-backdrop={backdrop === "dim" ? undefined : backdrop}
        data-closing={closing ? "" : undefined}
        onClick={pressBackdrop}
      />

      <Scroller
        classNames={classNames}
        body={scroll === "body" && !fullScreen}
        onBackdropPress={pressBackdrop}
      >
        <div
          {...rest}
          ref={surfaceRefCallback}
          id={id}
          className={cx("uir-dialog", classNames?.root, className)}
          style={style}
          /*
           * `alertdialog` when `urgency="alert"`, because an `alertdialog` is an assertive live
           * region: assistive technology announces the dialog as soon as it appears rather than
           * waiting to be read. That is exactly right for a destructive confirmation the user must
           * not miss, and wrong for anything routine.
           */
          role={urgency === "alert" ? "alertdialog" : "dialog"}
          /*
           * `tabindex="-1"` so the surface is programmatically focusable but not a tab stop.
           *
           * Required for `initialFocus="container"` — a `<div>` without it is not focusable at all,
           * so `element.focus()` silently does nothing and focus stays on `<body>`, outside the dialog
           * the user is supposed to be inside. `useFocusTrap` sets the same attribute for an empty
           * dialog; setting it here covers both paths from the markup.
           */
          tabIndex={-1}
          aria-modal="true"
          aria-label={labelledBy === undefined ? accessibleName : undefined}
          aria-labelledby={labelledBy}
          data-size={size}
          data-max-width={maxWidth === false ? "none" : maxWidth}
          data-full-width={fullWidth ? "" : undefined}
          data-full-screen={fullScreen ? "" : undefined}
          data-full-screen-below={fullScreen ? undefined : fullScreenBelow}
          data-placement={placement === "center" ? undefined : placement}
          data-scroll={scroll === "body" ? "body" : undefined}
          data-padding={padding === "none" ? "none" : undefined}
          data-tone={tone}
          data-urgency={urgency}
          /* On its way out, and only for the eyes: the page behind it is in use again. */
          aria-hidden={closing ? true : rest["aria-hidden"]}
          data-closing={closing ? "" : undefined}
        >
          {(isRenderable(content.header) || hasTitle || (showCloseButton && !hasTitlePart)) && (
            <div className={cx("uir-dialog__header", classNames?.["header"])}>
              {isRenderable(content.header) ? (
                <div className={cx("uir-dialog__header-content", classNames?.["header-content"])}>
                  {content.header}
                </div>
              ) : null}

              {hasTitle ? (
                <h2 className={cx("uir-dialog__title", classNames?.["title"])} id={titleId}>
                  {content.title}
                </h2>
              ) : null}

              {showCloseButton ? (
                <button
                  type="button"
                  className={cx("uir-dialog__close", classNames?.["close"])}
                  aria-label={closeLabel}
                  onClick={() => close("escape")}
                >
                  {/* A typographic glyph, decorative by construction: the button's name is the label. */}
                  <span aria-hidden="true">×</span>
                </button>
              ) : null}
            </div>
          )}

          <DialogContext.Provider value={titleContext}>
            {usesParts ? (
              content.children
            ) : (
              <div className={cx("uir-dialog__content", classNames?.["content"])}>
                {content.children}
              </div>
            )}
          </DialogContext.Provider>

          {isRenderable(content.footer) ? (
            <div className={cx("uir-dialog__footer", classNames?.["footer"])}>{content.footer}</div>
          ) : null}
        </div>
      </Scroller>
    </Portal>
  );
}

/** Gives a `DialogTitle` its id, and tells the dialog which id it ended up with. */
const DialogContext = createContext<{
  id: string;
  report: (id: string | null) => void;
} | null>(null);

/**
 * In `scroll="body"` mode the overlay itself scrolls, so the surface sits in a full-viewport
 * scroller. A press on the scroller, outside the surface, is a backdrop press.
 */
function Scroller({
  body,
  onBackdropPress,
  children,
  classNames,
}: {
  classNames?: PartClassNames<DialogPart> | undefined;
  body: boolean;
  onBackdropPress: () => void;
  children: ReactNode;
}) {
  // Selecting text and letting go outside the surface is a click on the scroller too. Only a press that
  // also began there closes the dialog.
  const pressBeganInside = useRef(false);

  if (!body) return <>{children}</>;
  return (
    <div
      className={cx("uir-dialog__scroller", classNames?.["scroller"])}
      onPointerDown={(event) => {
        pressBeganInside.current = event.target !== event.currentTarget;
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !pressBeganInside.current) onBackdropPress();
        pressBeganInside.current = false;
      }}
    >
      {children}
    </div>
  );
}

/**
 * The heading of a `Dialog`. It also names the dialog for screen readers.
 *
 * **Use when** composing a dialog from parts. It goes first inside `Dialog`.
 *
 * **Use instead:** the `title` prop of `Dialog`, which does the same in one line. Use one of
 * them, not both.
 *
 * @example
 * ```tsx
 * import { Dialog, DialogContent, DialogTitle } from "uireload/components/dialog";
 *
 * <Dialog defaultOpen>
 *   <DialogTitle>Rename file</DialogTitle>
 *   <DialogContent>Choose a new name.</DialogContent>
 * </Dialog>;
 * ```
 */
export const DialogTitle = forwardRef<HTMLHeadingElement, DialogTitleProps>(function DialogTitle(
  { className, id, ...rest },
  ref
) {
  const context = useContext(DialogContext);
  const titleId = id ?? context?.id;
  const report = context?.report;

  useIsomorphicLayoutEffect(() => {
    if (report === undefined || titleId === undefined) return;
    report(titleId);
    return () => report(null);
  }, [report, titleId]);

  return (
    <h2
      {...rest}
      ref={ref}
      id={titleId}
      className={cx("uir-dialog__title", "uir-dialog__title-part", className)}
    />
  );
});

/**
 * The body of a `Dialog`. It scrolls when the dialog is taller than the screen.
 *
 * **Use when** composing a dialog from parts, between `DialogTitle` and `DialogActions`.
 *
 * @example
 * ```tsx
 * import { Dialog, DialogContent, DialogTitle } from "uireload/components/dialog";
 *
 * <Dialog defaultOpen>
 *   <DialogTitle>Terms</DialogTitle>
 *   <DialogContent dividers>Long text that scrolls…</DialogContent>
 * </Dialog>;
 * ```
 */
export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(
  { className, dividers = false, ...rest },
  ref
) {
  return (
    <div
      {...rest}
      ref={ref}
      className={cx("uir-dialog__content", className)}
      data-dividers={dividers ? "" : undefined}
    />
  );
});

/**
 * The row of buttons at the end of a `Dialog`.
 *
 * **Use when** composing a dialog from parts. Put the main action last.
 *
 * @example
 * ```tsx
 * import { Button } from "uireload/components/button";
 * import { Dialog, DialogActions, DialogTitle } from "uireload/components/dialog";
 *
 * <Dialog defaultOpen>
 *   <DialogTitle>Discard draft?</DialogTitle>
 *   <DialogActions>
 *     <Button>Keep editing</Button>
 *     <Button variant="solid" tone="danger">
 *       Discard
 *     </Button>
 *   </DialogActions>
 * </Dialog>;
 * ```
 */
export const DialogActions = forwardRef<HTMLDivElement, DialogActionsProps>(function DialogActions(
  { className, ...rest },
  ref
) {
  return <div {...rest} ref={ref} className={cx("uir-dialog__actions", className)} />;
});

const PARTS = new Set<object>([DialogTitle, DialogContent, DialogActions]);
