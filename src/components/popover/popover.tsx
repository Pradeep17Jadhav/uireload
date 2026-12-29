/**
 * Popover.
 *
 * A surface positioned against an anchor: supplementary content, a small form, a list.
 *
 * It is deliberately not a dialog. A popover is *non-modal by default* — it leaves focus in
 * the page, lets `Tab` continue past it, and does not lock scroll — because that is what a
 * dropdown list needs. Pass `modal` for the dialog-like behaviour, or use `Dialog`, which is
 * centred rather than anchored and has a different keyboard contract.
 */

import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Portal,
  composeRefs,
  computeOverlayPosition,
  cx,
  isRenderable,
  portalDirection,
  readDirection,
  useAnchorInView,
  useControllableState,
  useDismiss,
  useFocusTrap,
  useInnerLayerPress,
  useIsomorphicLayoutEffect,
  useRepositionOnChange,
  useScrollLock,
  type PositionedOverlay,
  useDefaultProps,
  useSafeId,
  keepSame,
} from "../../internal";

/*
 * NOTE: this file deliberately does NOT import "./popover.css".
 *
 * Component CSS is assembled into `uireload/styles.css` by
 * `scripts/bundle-css.mjs`. Importing it from JavaScript would make the package
 * non-tree-shakeable and would duplicate the rules in every consumer bundle.
 */

import type { FocusTarget } from "../../types";
import type { PopoverCloseReason, PopoverProps, PopoverVirtualAnchor } from "./popover.types";

/** Everything `anchor` accepts: a ref, a node, a thunk, a bare rect, or nothing. */
type PopoverAnchor = FocusTarget | PopoverVirtualAnchor | null;

/**
 * A centred position, used before the first measurement.
 *
 * Deliberately the centre of the viewport rather than `top: 0; left: 0`. A popover whose
 * anchor has not been resolved yet is a real state — the anchor is inside a conditional that
 * has not rendered — and in the corner it reads as a broken element, whereas centred it reads
 * as "not quite ready". One frame at the centre is the smaller failure.
 */
const UNMEASURED: PositionedOverlay = {
  top: 50,
  left: 50,
  placement: "bottom",
  arrowStartPercent: 50,
  shifted: false,
};

/** A list is never made shorter than this, however little room there is beside its field. */
const MIN_ROOM = 160;

/** The border and padding of the surface around a list. */
const LIST_FRAME = 10;

/** The height that can be seen: the window, less the keyboard of a phone. Not while the page is zoomed. */
function visibleViewportHeight(view: Window): number {
  const visible = view.visualViewport;
  if (visible === null || visible === undefined || visible.scale !== 1) return view.innerHeight;
  return Math.min(view.innerHeight, visible.offsetTop + visible.height);
}

/**
 * Resolve the anchor at call time, never during render.
 *
 * Four forms are accepted: a thunk, a ref object, a node, and nothing. The ref case is detected
 * structurally by looking for a `current` property rather than with `instanceof RefObject`,
 * which `react` does not export.
 *
 * A virtual anchor — a bare `{ getBoundingClientRect }` — resolves to itself. It is not an
 * `Element`, so everything downstream treats it as a position source and nothing else: it is
 * never read for `ownerDocument`, never observed, and never tested with `contains`.
 */
function resolveAnchor(anchor: PopoverAnchor): Element | PopoverVirtualAnchor | null {
  // A thunk may return `undefined`, so an anchor that is not yet mounted is a normal state.
  if (typeof anchor === "function") return anchor() ?? null;

  if (anchor !== null && typeof anchor === "object" && "current" in anchor) {
    return anchor.current ?? null;
  }

  return anchor ?? null;
}

/** A virtual anchor at one point, for `anchorPosition`. */
function pointAnchor(x: number, y: number): PopoverVirtualAnchor {
  const rect = { x, y, top: y, bottom: y, left: x, right: x, width: 0, height: 0 };
  return { getBoundingClientRect: () => ({ ...rect, toJSON: () => rect }) };
}

/**
 * Whether a node reports a positionable rectangle.
 *
 * Structural rather than `instanceof Element`, so it works across realms — an anchor from an
 * iframe, or from a different jsdom instance in a micro-frontend, is not this realm's
 * `Element`. A comparable design goes further and duck-types its own elements for
 * the same reason.
 */
function isPositionSource(value: unknown): value is Element | PopoverVirtualAnchor {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Element).getBoundingClientRect === "function"
  );
}

/**
 * A position source that is also a real node, and so can be observed and hit-tested.
 *
 * A virtual anchor is a rect and nothing else: it has no `ownerDocument`, cannot be tested with
 * `contains`, and is not something a `ResizeObserver` can watch. Every code path that needs
 * those capabilities checks this first and simply does nothing for a virtual anchor, which is
 * correct — there is no node whose scroll-away should close the surface.
 */
function asElement(value: unknown): Element | null {
  return value !== null && typeof value === "object" && "nodeType" in value
    ? (value as Element)
    : null;
}

/*
 * A surface positioned against an anchor.
 *
 * ```html
 * <div class="uir-popover__backdrop" data-modal>          only when modal
 * <div class="uir-popover" role="dialog" aria-modal>…      the surface
 *   <div class="uir-popover__arrow" aria-hidden="true"></div>
 *   <div class="uir-popover__header"><h2 id>…</h2></div>
 *   <div class="uir-popover__content">…</div>
 *   <div class="uir-popover__footer">…</div>
 * </div>
 * ```
 *
 * `role="dialog"` is emitted for every popover, modal or not. A non-modal surface is still a
 * group of content that a screen reader should be able to enter and leave deliberately, and
 * `aria-modal` is what distinguishes the two — it is emitted only when `modal` is set,
 * because `aria-modal="false"` is noise and some assistive technology treats the mere
 * attribute as a claim of modality.
 */

/**
 * A floating panel placed beside an element, for content of any kind.
 *
 * **Use when** a small form, details or a picker belongs to one control.
 *
 * **Use instead:** `Menu` for a list of actions, `Select` for choosing a value, `Tooltip` for a
 * few words, `Dialog` to block the page.
 *
 * **Note:** It has no trigger of its own: pass a ref to `anchor` and keep `open` in state. Name
 * it with `title` or `label`.
 *
 * @example
 * ```tsx
 * import { useRef, useState } from "react";
 * import { Button } from "uireload/components/button";
 * import { Popover } from "uireload/components/popover";
 *
 * function ShareButton() {
 *   const anchor = useRef<HTMLButtonElement>(null);
 *   const [open, setOpen] = useState(false);
 *   return (
 *     <>
 *       <Button ref={anchor} aria-expanded={open} onClick={() => setOpen(!open)}>
 *         Share
 *       </Button>
 *       <Popover anchor={anchor} open={open} onOpenChange={setOpen} title="Share this page">
 *         Anyone with the link can view.
 *       </Popover>
 *     </>
 *   );
 * }
 * ```
 */
export const Popover = forwardRef<HTMLDivElement, PopoverProps>(function Popover(inProps, ref) {
  const props = useDefaultProps("Popover", inProps);
  const {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    anchor = null,
    anchorPosition = null,
    placement = "bottom",
    align = anchorPosition === null ? "center" : "start",
    offset = anchorPosition === null ? 8 : 0,
    viewportPadding = 8,
    modal = false,
    backdrop = modal ? "dim" : undefined,
    padding = "md",
    closeOnOutsidePress = true,
    closeOnEscape = true,
    closeOnAnchorOutOfView = true,
    autoFocus = true,
    restoreFocus = true,
    label,
    title,
    tone = "neutral",
    header,
    footer,
    arrow = false,
    classNames,
    className,
    style,
    onClose,
    children,
    id,
    ...rest
  } = props;

  const generatedId = useSafeId("uir-popover");

  const [open, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);

  /* A point is an anchor without a size. Its numbers are the key, since the object is often a new one. */
  const pointX = anchorPosition?.x;
  const pointY = anchorPosition?.y;
  const source = useMemo<PopoverAnchor>(
    () => (pointX === undefined || pointY === undefined ? anchor : pointAnchor(pointX, pointY)),
    [anchor, pointX, pointY]
  );

  /*
   * The resolved anchor, in two forms.
   *
   * `anchorRef` is whatever can report a rect — an element or a virtual anchor — and is the
   * only thing positioning reads. `anchorElementRef` is the subset that is a real node, and is
   * what the observer and the outside-press check use. Splitting them means a virtual anchor
   * needs no null-checks scattered through three call sites: it simply has no element, so
   * nothing observes it and a press on it is not an "inside" press.
   */
  const anchorRef = useRef<Element | PopoverVirtualAnchor | null>(null);
  const anchorElementRef = useRef<Element | null>(null);

  /*
   * Whether the surface node exists *yet*.
   *
   * `Portal` renders nothing on its first pass — it has to, or the server and the client would
   * disagree — so the surface arrives one commit after `open` becomes true. Anything that
   * depends on the node existing has to depend on this rather than on `open`, because `open`
   * and "the surface is in the DOM" are two different moments and a layout effect keyed off
   * `open` alone runs before the node is there.
   *
   * `useFocusTrap` was exactly this bug: it activates on `open`, finds a null container, and
   * never re-runs, because its dependencies did not change. A modal popover opened by a click
   * then never received focus at all.
   */
  const [surfaceNode, setSurfaceNode] = useState<HTMLDivElement | null>(null);

  const attachSurface = useCallback((node: HTMLDivElement | null) => {
    surfaceRef.current = node;
    setSurfaceNode(node);
  }, []);

  // Memoised: a ref callback with a new identity is detached and reattached on every render.
  const surfaceRefCallback = useMemo(() => composeRefs(attachSurface, ref), [attachSurface, ref]);

  const [position, setPosition] = useState<PositionedOverlay>(UNMEASURED);
  const [direction, setDirection] = useState<"ltr" | "rtl" | undefined>(undefined);

  /**
   * Re-measure and reposition.
   *
   * Reads the anchor and the surface from the DOM rather than from props, because both are
   * only knowable after layout. Everything it touches is inside an effect or an observer
   * callback, so no DOM read happens during render and the component is SSR safe.
   */
  const measure = useCallback(() => {
    const surface = surfaceRef.current;
    const anchorNode = anchorRef.current;

    if (surface === null) return;

    /*
     * The viewport comes from the surface's own document, not the global one. An anchor inside
     * an iframe belongs to that iframe's viewport, and `window.innerWidth` would be the host's
     * — placing the surface against coordinates from a different window.
     */
    const view = surface.ownerDocument.defaultView ?? window;

    if (!isPositionSource(anchorNode)) {
      // No anchor: centred rather than pinned to a corner. See UNMEASURED.
      setPosition(
        keepSame({ ...UNMEASURED, top: view.innerHeight / 2, left: view.innerWidth / 2 })
      );
      return;
    }

    /*
     * Direction comes from the anchor's DOM subtree when there is one, and from the surface's
     * otherwise.
     *
     * Read on every measure rather than cached in state, because it is a DOM fact that can
     * change while the surface is open — an ancestor switching to RTL is a real thing in a
     * shell that lets the user change language — and a cached copy would be stale for reasons
     * the caller cannot see. A virtual anchor has no subtree, so the surface's own direction
     * is the best available answer.
     */
    const element = asElement(anchorNode);
    const anchorRect = anchorNode.getBoundingClientRect();

    /*
     * A stretched surface (a dropdown under its field) is never narrower than its anchor. The
     * anchor's width is handed to the stylesheet as `--uir-popover-anchor-width`, which
     * `[data-align="stretch"]` uses as its minimum, and it is set before the surface is measured so
     * the position is computed for the width the surface will actually have. Content wider than the
     * anchor still widens the surface.
     */
    if (align === "stretch") {
      surface.style.setProperty("--uir-popover-anchor-width", `${anchorRect.width}px`);
    }

    const visibleHeight = visibleViewportHeight(view);
    /* A list that is taller than the room beside its field would cover the field. */
    const roomAbove = anchorRect.top - offset - viewportPadding;
    const roomBelow = visibleHeight - anchorRect.bottom - offset - viewportPadding;
    const room = Math.max(roomAbove, roomBelow, MIN_ROOM) - LIST_FRAME;
    surface.style.setProperty("--uir-popover-room", `${Math.floor(room)}px`);

    setDirection(portalDirection(element, surface));
    setPosition(
      keepSame(
        computeOverlayPosition({
          anchorRect,
          surfaceWidth: surface.offsetWidth,
          surfaceHeight: surface.offsetHeight,
          viewportWidth: view.innerWidth,
          /* What fits on neither side of the anchor goes under the keyboard, not over the field. */
          viewportHeight:
            surface.offsetHeight > Math.max(roomAbove, roomBelow)
              ? view.innerHeight
              : visibleHeight,
          placement,
          offset,
          viewportPadding,
          align,
          direction: readDirection(element ?? surface),
        })
      )
    );
  }, [align, offset, placement, viewportPadding]);

  /*
   * Resolve the anchor, then measure.
   *
   * A layout effect rather than an effect, so the surface is positioned in the same frame it is
   * inserted. An effect would place it at the centre for one painted frame and then jump, which
   * is exactly the flicker every portalled component has to avoid.
   *
   * Skipped on the server: there is no layout to measure, and the unmeasured position is the
   * correct answer there anyway.
   */
  useIsomorphicLayoutEffect(() => {
    // `surfaceNode` is a dependency because the surface arrives a commit after `open`, and there is
    // nothing to measure before it does.
    if (!open || surfaceNode === null) return;

    const node = resolveAnchor(source);
    anchorRef.current = isPositionSource(node) ? node : null;
    // Synced here rather than read through a getter, because this value is handed to
    // `useAnchorInView` and `useDismiss`, whose effects run after a layout effect and so must
    // already see the resolved element.
    anchorElementRef.current = asElement(anchorRef.current);

    measure();
  }, [source, measure, open, surfaceNode]);

  /* ---- Repositioning ------------------------------------------------- */

  useRepositionOnChange([surfaceRef, anchorElementRef], open, measure);

  useAnchorInView(anchorElementRef, open && closeOnAnchorOutOfView, () => {
    setOpen(false);
    onClose?.("outside-press");
  });

  /* ---- Modality ------------------------------------------------------ */

  useScrollLock(open && modal);

  /*
   * A new ref object for each node rather than `surfaceRef`, so `useFocusTrap`'s effect re-runs when the
   * node appears. Its dependency is the ref *identity*, and a ref whose `.current` changes in place
   * produces no new identity.
   */
  const trapContainerRef = useMemo(() => ({ current: surfaceNode }), [surfaceNode]);

  useFocusTrap({
    active: open && modal,
    containerRef: trapContainerRef,
    initialFocus: autoFocus ? undefined : false,
    restoreFocus,
  });

  const dismiss = (reason: PopoverCloseReason): void => {
    /*
     * Focus that is inside a non-modal surface would fall to the page when the surface goes. Escape
     * takes it back to the anchor. An outside press moves focus by itself, to whatever was pressed.
     */
    const active = surfaceRef.current?.ownerDocument.activeElement ?? null;
    if (
      (reason === "escape" || backdrop !== undefined) &&
      !modal &&
      restoreFocus &&
      surfaceRef.current?.contains(active)
    ) {
      (anchorElementRef.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    }
    setOpen(false);
    onClose?.(reason);
  };

  const pressedInner = useInnerLayerPress(surfaceRef, open && backdrop !== undefined);

  useDismiss({
    active: open,
    onDismiss: dismiss,
    containerRef: surfaceRef,
    backdropRef,
    modal,
    // A press on the anchor must not count as an outside press, or clicking a trigger while
    // its popover is open closes it and the click immediately reopens it.
    ignoreRef: anchorElementRef,
    escape: closeOnEscape,
    outsidePress: closeOnOutsidePress,
  });

  /*
   * The id of the rendered heading, and only when a heading is actually rendered.
   *
   * Derived from `title` rather than from `id` alone: emitting `aria-labelledby="surface-title"`
   * for a surface with no heading points at a reference that does not exist, and assistive
   * technology falls back to nothing — which is worse than having no `aria-labelledby` at all,
   * because the `aria-label` is then suppressed in favour of a dangling reference.
   */
  const titleId = isRenderable(title) ? `${id ?? generatedId}-title` : undefined;

  /*
   * The surface's accessible name, and the reason it is resolved here rather than inline.
   *
   * `aria-label` is written *after* `{...rest}` in the JSX, because it must not be emitted when a
   * heading exists — a dangling `aria-labelledby` suppresses the `aria-label` rather than falling
   * back to it. But "written after the spread" also means it would *overwrite* a consumer's own
   * `aria-label`, silently dropping the name and leaving an unnamed `role="dialog"`. So the
   * consumer's value is read out of `rest` and used as the fallback rather than being clobbered.
   *
   * Caught by the axe suite, which is the argument for running it against `document.body` rather
   * than against the render container.
   */
  const consumerAriaLabel = rest["aria-label"];
  const consumerAriaLabelledBy = rest["aria-labelledby"];
  const accessibleName = label ?? consumerAriaLabel;
  const labelledBy = titleId ?? consumerAriaLabelledBy;

  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !open) return;
    if (labelledBy !== undefined || accessibleName !== undefined) return;

    console.warn(
      "Popover: no accessible name. Pass `title` (rendered as a visible heading) or `label`. " +
        'A `role="dialog"` with no name is announced as "dialog" and nothing else.'
    );
  }, [accessibleName, labelledBy, open]);

  /*
   * Nothing is rendered when closed. Not `display: none`, not an empty portal: a surface in the
   * DOM with `aria-hidden` is still reachable by some assistive technology and still creates
   * a node for a consumer's own `:first-child` selector to trip over.
   */
  if (!open) return null;

  const resolved = resolveAnchor(source);
  const hasAnchor = isPositionSource(resolved);

  return (
    <Portal>
      {backdrop !== undefined ? (
        <div
          ref={backdropRef}
          className={cx("uir-popover__backdrop", classNames?.["backdrop"])}
          data-uir-popover-backdrop=""
          data-backdrop={backdrop === "dim" ? undefined : backdrop}
          aria-hidden="true"
          // The press goes no further, and focus stays until the popover has handed it back.
          onMouseDown={(event) => event.preventDefault()}
          onClick={(event) => {
            event.stopPropagation();
            if (closeOnOutsidePress && !pressedInner()) dismiss("outside-press");
          }}
        />
      ) : null}

      <div
        {...rest}
        ref={surfaceRefCallback}
        dir={rest.dir ?? direction}
        id={id}
        className={cx("uir-popover", classNames?.root, className)}
        style={{
          ...style,
          // Positioning is the one thing the component must win, so it is written after the
          // consumer's `style`. A consumer who needs to move the surface can override it from
          // CSS, which is the documented escape hatch.
          position: "fixed",
          top: position.top,
          left: position.left,
        }}
        role="dialog"
        aria-modal={modal || undefined}
        aria-label={labelledBy === undefined ? accessibleName : undefined}
        aria-labelledby={labelledBy}
        data-placement={position.placement}
        data-modal={modal ? "" : undefined}
        data-shifted={position.shifted ? "" : undefined}
        data-tone={tone}
        data-align={align}
        data-padding={padding === "none" ? "none" : undefined}
        // `data-unpositioned` is what lets a consumer tell "not measured yet" from "measured
        // and centred", which look identical otherwise.
        data-unpositioned={hasAnchor ? undefined : ""}
      >
        {arrow ? (
          <span
            className={cx("uir-popover__arrow", classNames?.["arrow"])}
            aria-hidden="true"
            // Physical, like the coordinates above: the percentage is measured from the left or top edge.
            style={
              position.placement === "top" || position.placement === "bottom"
                ? { left: `${position.arrowStartPercent}%` }
                : { top: `${position.arrowStartPercent}%` }
            }
          />
        ) : null}

        {isRenderable(header) ? (
          <div className={cx("uir-popover__header", classNames?.["header"])}>{header}</div>
        ) : null}

        {titleId !== undefined ? (
          <div className={cx("uir-popover__header", classNames?.["header"])}>
            <h2 className={cx("uir-popover__title", classNames?.["title"])} id={titleId}>
              {title}
            </h2>
          </div>
        ) : null}

        <div className={cx("uir-popover__content", classNames?.["content"])}>{children}</div>

        {isRenderable(footer) ? (
          <div className={cx("uir-popover__footer", classNames?.["footer"])}>{footer}</div>
        ) : null}
      </div>
    </Portal>
  );
});
