/**
 * Tooltip.
 *
 * A short text that appears on hover or focus, portalled and positioned by the shared overlay
 * algorithm.
 *
 * Three decisions carry the component, and all three are about not making the tooltip an attack:
 *
 * 1. **A delay before it opens.** A tooltip that appears with no delay fires on every pass of the
 *    pointer across a toolbar.
 * 2. **A grace period before it closes.** Moving the pointer onto the tooltip — to read it, or to
 *    select its text — must not dismiss it. Without this, the tooltip is only readable if you already
 *    know what it says.
 * 3. **The delay is hover-only.** Focus shows it immediately, because a keyboard user has deliberately
 *    arrived at the element and there is no accidental-pass-through equivalent.
 */

import { forwardRef, useCallback, useEffect, useId, useRef, useState } from "react";
import {
  FOCUSABLE_SELECTOR,
  composeHandlers,
  composeRefs,
  computeOverlayPosition,
  cx,
  Portal,
  portalDirection,
  readDirection,
  useControllableState,
  useDismiss,
  useIsomorphicLayoutEffect,
  useRepositionOnChange,
  type OverlayPlacement,
  useDefaultProps,
  isRenderable,
  keepSame,
} from "../../internal";

/*
 * NOTE: this file deliberately does NOT import "./tooltip.css".
 *
 * Component CSS is assembled into `uireload/styles.css` by `scripts/bundle-css.mjs`.
 */

import type { TooltipProps, TooltipPlacement } from "./tooltip.types";

/** The component's placement vocabulary, mapped onto the shared overlay one. */
function toOverlay(placement: TooltipPlacement): OverlayPlacement {
  switch (placement) {
    case "top":
      return "top";
    case "bottom":
      return "bottom";
    case "start":
      return "start";
    case "end":
      return "end";
  }
}

/** How long after a touch a focus still counts as part of the tap, in milliseconds. */
const TAP_FOCUS = 500;

const CONTROL_SELECTOR = `${FOCUSABLE_SELECTOR},[tabindex]:not([aria-hidden="true"])`;

/**
 * The control that is the whole content of the trigger, or `null`.
 *
 * Read from the page and not from the React child, which may be a component of any kind. A disabled
 * button is not one: it cannot have focus, and why it is off is often what the tooltip says.
 */
function controlIn(trigger: HTMLElement | null): HTMLElement | null {
  if (trigger?.childNodes.length !== 1) return null;
  const child = trigger.firstElementChild;
  return child instanceof HTMLElement && child.matches(CONTROL_SELECTOR) ? child : null;
}

/** Adds an id to `aria-describedby`, next to what is there, and returns how to take it out again. */
function addDescription(element: HTMLElement, id: string): () => void {
  const ids = (): string[] =>
    (element.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
  if (!ids().includes(id)) element.setAttribute("aria-describedby", [...ids(), id].join(" "));
  return () => {
    const rest = ids().filter((other) => other !== id);
    if (rest.length === 0) element.removeAttribute("aria-describedby");
    else element.setAttribute("aria-describedby", rest.join(" "));
  };
}

/**
 * A few words that appear when the user hovers over or focuses something.
 *
 * **Use when** a short term, status or value needs a hint that is not essential.
 *
 * **Use instead:** `Popover` for links, buttons or longer content. Never put information there
 * that the user must have.
 *
 * **Note:** `children` is the thing being described and `label` is the tooltip's text. Around a
 * control, such as a button, the tooltip belongs to the control itself. Around anything else, the
 * `<span>` that holds it can be focused, so that the keyboard gets there too.
 *
 * @example
 * ```tsx
 * import { Tooltip } from "uireload/components/tooltip";
 *
 * <Tooltip label="Updated every five minutes">
 *   <span>Live prices</span>
 * </Tooltip>;
 * ```
 */
export const Tooltip = forwardRef<HTMLSpanElement, TooltipProps>(function Tooltip(inProps, ref) {
  const props = useDefaultProps("Tooltip", inProps);
  const {
    children,
    label,
    placement = "top",
    offset = 8,
    delay = 400,
    touchDelay = 700,
    touchHideDelay = 1500,
    arrow = true,
    tone = "neutral",
    variant = "solid",
    maxWidth,
    hideDelay = 200,
    open: openProp,
    onOpenChange,
    describe = "tooltip",
    className,
    style,
    onPointerEnter,
    onPointerLeave,
    onPointerDown,
    onPointerUp,
    onPointerCancel,
    onFocus,
    onBlur,
    ...rest
  } = props;

  const [open, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: false,
    onChange: onOpenChange,
  });

  const baseId = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  /** What the surface is placed against: the control, or the trigger around anything else. */
  const anchorRef = useRef<HTMLElement | null>(null);
  const [control, setControl] = useState<HTMLElement | null>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [position, setPosition] = useState<{
    top: number;
    left: number;
    side: string;
    arrow: number;
    dir: "ltr" | "rtl" | undefined;
  } | null>(null);

  const clearTimers = useCallback(() => {
    if (openTimer.current !== null) {
      clearTimeout(openTimer.current);
      openTimer.current = null;
    }
    if (closeTimer.current !== null) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  /* ---- Open and close ------------------------------------------------ */

  /**
   * Open after the delay, or immediately for a keyboard user.
   *
   * The `immediate` flag is the whole of the focus-versus-hover distinction. A keyboard user has
   * arrived deliberately and there is no "passed over the element by accident" case to guard against;
   * a pointer user has both.
   */
  const show = useCallback(
    (immediate = false) => {
      clearTimers();
      if (immediate) {
        setOpen(true);
        return;
      }
      openTimer.current = setTimeout(() => setOpen(true), delay);
    },
    [clearTimers, delay, setOpen]
  );

  const hide = useCallback(
    (after: number = hideDelay) => {
      clearTimers();

      closeTimer.current = setTimeout(() => setOpen(false), after);
    },
    [clearTimers, hideDelay, setOpen]
  );

  useEffect(() => clearTimers, [clearTimers]);

  /* ---- Keyboard ------------------------------------------------------ */

  /**
   * Escape dismisses, wherever focus is.
   *
   * A tooltip takes no focus and traps nothing, but a user who wants it out of the way wants it gone, not
   * waiting out the grace period. That is as true of one opened by the pointer, where focus is somewhere
   * else entirely. Inside a dialog the key closes the tooltip and leaves the dialog open.
   *
   * A tooltip that is held open and tells no one has no way to close, so it leaves the key alone.
   */
  useDismiss({
    active: open && isRenderable(label) && (openProp === undefined || onOpenChange !== undefined),
    onDismiss: () => {
      clearTimers();
      setOpen(false);
    },
    containerRef: surfaceRef,
    outsidePress: false,
  });

  /** Whether the pointer is on the tooltip itself, which keeps it open when the trigger loses focus. */
  const onSurface = useRef(false);
  /* A surface that is gone sends no `pointerleave`. */
  useEffect(() => {
    if (!open) onSurface.current = false;
  }, [open]);
  /** When a finger last touched the trigger. The focus that a tap gives comes just after it. */
  const touchedAt = useRef(Number.NEGATIVE_INFINITY);

  /* ---- The control --------------------------------------------------- */

  /*
   * After every render, because the child can be another one, or be switched off, on any of them. The
   * trigger starts as it is around plain text, on the server too, and gives way before the first paint.
   */
  useIsomorphicLayoutEffect(() => {
    const next = controlIn(triggerRef.current);
    anchorRef.current = next ?? triggerRef.current;
    if (next !== control) setControl(next);
  });

  const hasLabel = isRenderable(label);
  const tooltipId = `${baseId}-tooltip`;
  const name = describe === "label" && typeof label === "string" ? label : undefined;

  /* On the element, since the props of the child are not ours to change. What it has already stays. */
  useEffect(() => {
    if (control === null || !open || !hasLabel || describe !== "tooltip") return;
    return addDescription(control, tooltipId);
  }, [control, describe, hasLabel, open, tooltipId]);

  useEffect(() => {
    if (control === null || name === undefined || control.hasAttribute("aria-label")) return;
    control.setAttribute("aria-label", name);
    return () => control.removeAttribute("aria-label");
  }, [control, name]);

  /* ---- Position ------------------------------------------------------ */

  /**
   * Measure and place the surface against the trigger.
   *
   * A function rather than an effect body, because it has to run from **two** places and an effect can
   * only be keyed on one set of dependencies.
   *
   * The reason it is not enough to key on `open`: `Portal` renders `null` on its first pass so the
   * server and the client produce the same markup. On a tooltip that is open from the first render —
   * which is what `open` and the "always described" story both do — the positioning effect ran while
   * `surfaceRef.current` was still `null`, returned at its first line, and never ran again because
   * none of `open`, `offset` or `placement` had changed. The surface kept no `style` at all and
   * rendered as a static block at the end of `<body>`: correct role, correct content, wrong place.
   */
  const measure = useCallback((): void => {
    const trigger = anchorRef.current ?? triggerRef.current;
    const surface = surfaceRef.current;
    if (trigger === null || surface === null) return;

    const anchorRect = trigger.getBoundingClientRect();
    const box = surface.getBoundingClientRect();

    /*
     * The *owning* window, not the global one.
     *
     * A component rendered inside an iframe measures against that iframe's viewport; `window` would
     * be the host's, and a tooltip positioned against the wrong viewport lands outside the frame. The
     * same reasoning as `Popover`, which is why both do it the same way.
     */
    const view = surface.ownerDocument.defaultView ?? window;

    const direction = readDirection(trigger);

    const next = computeOverlayPosition({
      anchorRect,
      surfaceWidth: box.width,
      surfaceHeight: box.height,
      viewportWidth: view.innerWidth,
      viewportHeight: view.innerHeight,
      placement: toOverlay(placement),
      offset,
      viewportPadding: 8,
      align: "center",
      direction,
    });

    const placed = {
      top: next.top,
      left: next.left,
      side: next.placement,
      // Measured from the left edge or the top one. The stylesheet counts along the reading direction.
      arrow:
        direction === "rtl" && (next.placement === "top" || next.placement === "bottom")
          ? 100 - next.arrowStartPercent
          : next.arrowStartPercent,
      dir: portalDirection(trigger, surface),
    };
    setPosition((old) => (old === null ? placed : keepSame<NonNullable<typeof old>>(placed)(old)));
  }, [offset, placement]);

  /**
   * Place the surface as soon as it exists.
   *
   * A callback ref, because that is the only moment at which the surface is guaranteed to be in the
   * document. It also covers the ordinary case — opening a tooltip that starts closed — where the
   * effect below would have done.
   */
  const attachSurface = useCallback(
    (node: HTMLDivElement | null): void => {
      surfaceRef.current = node;
      if (node !== null && open) measure();
    },
    [measure, open]
  );

  /*
   * And again whenever the inputs to the calculation change, including on close — where the position
   * is dropped so a re-opened tooltip is re-measured rather than flashed at its previous coordinates
   * for a frame.
   */
  useIsomorphicLayoutEffect(() => {
    if (!open) {
      setPosition(null);
      return;
    }

    measure();
  }, [measure, open]);

  /*
   * Re-measure when the page scrolls or resizes, or either box changes size.
   *
   * A tooltip is positioned once on open and then belongs to the viewport, so a scroll moves it away
   * from the thing it describes, and a longer label would run past the edge it was measured against.
   */
  useRepositionOnChange([anchorRef, surfaceRef], open, measure);

  return (
    <>
      <span
        {...rest}
        /*
         * Both refs, and `triggerRef` is not optional here.
         *
         * The positioning effect measures the trigger, so the trigger has to actually be in the DOM as
         * something this component holds a reference to. Passing only the consumer's `ref` left
         * `triggerRef.current` permanently `null`, the measuring effect returned at its first line
         * every time, and the surface never received a `position` — so it rendered as a static block
         * at the end of `<body>`, at whatever horizontal position that happened to be. That is the
         * "the tooltip appears at the far right of the screen" symptom, and it is why every test
         * passed: the tests assert attributes and roles, and a tooltip in the wrong place still has
         * the right role.
         */
        ref={composeRefs<HTMLSpanElement>(triggerRef, ref)}
        className={cx("uir-tooltip-trigger", className)}
        style={style}
        // A control has a tab stop of its own, and a second one on the span around it would be empty.
        tabIndex={control === null ? 0 : undefined}
        /*
         * Without a box of its own, the span leaves the control where it would be without a tooltip: in
         * a flex row, in a grid, at full width. It keeps its box for a caller who styles or measures it.
         */
        data-bare={
          control !== null && className === undefined && style === undefined && ref == null
            ? ""
            : undefined
        }
        /*
         * `aria-describedby` while `aria-label` when the tooltip *is* the name.
         *
         * The two are not interchangeable. A described-by supplements a name, so an icon button with
         * no name and a tooltip still has no name; `aria-label` supplies one, and for a tooltip that
         * is the name it is the correct attribute. `describe` chooses between them because getting it
         * wrong produces a button announced as "button" and nothing else.
         *
         * `describedby` is only set when open: a description that points at an absent element is an
         * invalid reference, and every reader handles a stale one by saying nothing at all.
         */
        aria-describedby={
          control === null && describe === "tooltip" && open ? tooltipId : undefined
        }
        aria-label={control === null ? name : undefined}
        data-open={open ? "" : undefined}
        /*
         * Touch is told apart by `pointerType`. A tap fires enter, down, up and leave in one burst,
         * so hover handlers would flash the tooltip on every press; touch instead opens on a long
         * press and lingers after the finger lifts, so it can be read.
         */
        onPointerEnter={composeHandlers<React.PointerEvent<HTMLSpanElement>>((event) => {
          if (event.pointerType !== "touch") show(false);
        }, onPointerEnter)}
        onPointerLeave={composeHandlers<React.PointerEvent<HTMLSpanElement>>((event) => {
          if (event.pointerType !== "touch") hide();
        }, onPointerLeave)}
        onPointerDown={composeHandlers<React.PointerEvent<HTMLSpanElement>>((event) => {
          if (event.pointerType !== "touch") return;
          touchedAt.current = Date.now();
          clearTimers();
          openTimer.current = setTimeout(() => setOpen(true), touchDelay);
        }, onPointerDown)}
        onPointerUp={composeHandlers<React.PointerEvent<HTMLSpanElement>>((event) => {
          if (event.pointerType !== "touch") return;
          touchedAt.current = Date.now();
          hide(touchHideDelay);
        }, onPointerUp)}
        onPointerCancel={composeHandlers<React.PointerEvent<HTMLSpanElement>>((event) => {
          if (event.pointerType === "touch") hide(touchHideDelay);
        }, onPointerCancel)}
        onFocus={composeHandlers<React.FocusEvent<HTMLSpanElement>>(() => {
          /* A tap on a button does what the button does. On plain text it is the only way to ask. */
          const tapped = Date.now() - touchedAt.current < TAP_FOCUS;
          if (control === null || !tapped) show(true);
        }, onFocus)}
        onBlur={composeHandlers<React.FocusEvent<HTMLSpanElement>>(() => {
          if (!onSurface.current) hide();
        }, onBlur)}
      >
        {children}
      </span>

      {/*
        Portalled, and rendered on every pass whether or not it is open.
       *
        The surface is always in the DOM — hidden when closed — because a description that appears and
        disappears with its element is the same live-region problem `Snackbar` documents: assistive
        technology observes changes inside a region it already knows about, and an element that did
        not exist a moment ago has nothing to observe.
       */}
      {hasLabel ? (
        <Portal>
          <div
            ref={attachSurface}
            id={tooltipId}
            role="tooltip"
            className="uir-tooltip"
            dir={position?.dir}
            // The grace period lets the pointer get here; resting on the text is what then keeps it open.
            onPointerEnter={(event) => {
              if (event.pointerType === "touch") return;
              onSurface.current = true;
              clearTimers();
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "touch") return;
              onSurface.current = false;
              hide();
            }}
            data-placement={position?.side ?? toOverlay(placement)}
            data-arrow={arrow ? "" : undefined}
            data-tone={tone}
            data-variant={variant}
            hidden={!open}
            style={{
              maxInlineSize: maxWidth,
              ...(position !== null && {
                top: position.top,
                left: position.left,
                "--uir-tooltip-arrow-start": `${position.arrow}%`,
              }),
            }}
          >
            {label}
          </div>
        </Portal>
      ) : null}
    </>
  );
});
