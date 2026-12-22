/**
 * Snackbar.
 *
 * A transient message, portalled to the bottom of the page, in a live region so it is announced.
 *
 * Two things carry the whole design, and both are about *not losing the user's place*:
 *
 * 1. **The timer pauses** while the pointer is over it or focus is inside it. A countdown that keeps
 *    running while someone is reading the message, or has tabbed into its action, removes the thing
 *    they were interacting with — and the second case is the worse one, because a focused element
 *    vanishing from the tab order takes the user's place with it.
 * 2. **The close reason is reported.** A timed-out message and a dismissed one want different
 *    responses, and a consumer that cannot tell them apart gets the behaviour wrong in a way that is
 *    very hard to see.
 */

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  composeHandlers,
  composeRefs,
  cx,
  Portal,
  statusGlyph,
  useControllableState,
  useDefaultProps,
  useIsomorphicLayoutEffect,
} from "../../internal";
import { resolveMessage, BASE_MESSAGES } from "../../i18n";

/*
 * NOTE: this file deliberately does NOT import "./snackbar.css".
 *
 * Component CSS is assembled into `uireload/styles.css` by `scripts/bundle-css.mjs`.
 */

import { IconButton } from "../icon-button";

import type { SnackbarProps, SnackbarCloseReason } from "./snackbar.types";

/** Whether a slot has anything to render. */
function isRenderable(node: unknown): boolean {
  return node !== undefined && node !== null && node !== false;
}

/**
 * The shortest a message may stay up.
 *
 * 5000ms, floored rather than validated. Below that a message is more likely to disappear while it is
 * being read than to have been read, and the failure is invisible to the person who set the timer.
 */
const MIN_DURATION = 5000;

const DEFAULT_DURATION = 7000;

/**
 * A short message that appears at the edge of the screen and leaves by itself.
 *
 * **Use when** confirming something that just happened, often with an undo.
 *
 * **Use instead:** `Toaster` to send messages from anywhere in code, `Alert` for one that must stay,
 * `Dialog` when an answer is needed.
 *
 * **Note:** The shortest `duration` is 5000 ms; `null` keeps it open.
 *
 * @example
 * ```tsx
 * import { useState } from "react";
 * import { Button } from "uireload/components/button";
 * import { Snackbar } from "uireload/components/snackbar";
 *
 * function Archive() {
 *   const [open, setOpen] = useState(false);
 *   return (
 *     <>
 *       <Button onClick={() => setOpen(true)}>Archive</Button>
 *       <Snackbar
 *         open={open}
 *         onClose={() => setOpen(false)}
 *         tone="success"
 *         action={<Button size="sm">Undo</Button>}
 *       >
 *         Conversation archived
 *       </Snackbar>
 *     </>
 *   );
 * }
 * ```
 */
export function Snackbar(inProps: SnackbarProps) {
  const props = useDefaultProps("Snackbar", inProps);
  const {
    children,
    open: openProp,
    defaultOpen = false,
    onClose,
    onDismiss,
    duration = DEFAULT_DURATION,
    placement = "bottom-end",
    tone = "neutral",
    showClose = true,
    closeLabel,
    dismissOnClickOutside = false,
    pauseOnHover = true,
    live = "polite",
    action,
    icon,
    classNames,
    className,
    style,
    ref,
    id,
    onKeyDown,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...rest
  } = props;

  const [open, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
  });

  const baseId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const attachRoot = useMemo(() => composeRefs<HTMLDivElement>(rootRef, ref), [ref]);
  const closeName = closeLabel ?? resolveMessage(undefined, BASE_MESSAGES, "common.close");

  /*
   * The remaining time, as a ref rather than state.
   *
   * Pausing needs to remember *how much was left*, and re-rendering on every tick to hold that number
   * would mean a state update every frame of the countdown. Nothing renders from it, so a ref is the
   * right tool: the timer is read by the effect, and the effect re-runs only when it is restarted.
   */
  const remaining = useRef<number | null>(null);
  const startedAt = useRef<number>(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** How long the message may stay up, floored. */
  const total = duration === null ? null : Math.max(duration, MIN_DURATION);

  const clear = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  /**
   * Ask to close, once.
   *
   * The `closed` ref is what makes a controlled snackbar safe: a timer expiring and the user pressing
   * Escape in the same tick would otherwise call `onClose` twice, and a consumer that enqueues an undo
   * on `onClose` would offer it twice.
   */
  const closed = useRef(false);

  /*
   * Whether the countdown is currently frozen.
   *
   * State rather than read off `timer.current` during render: a ref read while rendering is not a
   * render-visible value, so a pause that happened between renders would paint the wrong attribute and
   * nothing would correct it until the next render. One boolean, set in two places, is the whole cost.
   */
  const [paused, setPaused] = useState(false);

  /*
   * The latest callbacks, read at call time.
   *
   * `requestClose` used to list `onClose`, `onDismiss` and `openProp` as dependencies, and the timer
   * effect depends on it through `start`. A parent passing an inline `onClose` therefore gave it a new
   * identity on every render, the effect re-ran, and the countdown restarted from the full duration:
   * a snackbar whose owner re-rendered more often than the duration never timed out. Reading the
   * callbacks through a ref keeps `requestClose`, `start` and the effect stable.
   */
  const latest = useRef({ onClose, onDismiss, openProp, setOpen });
  latest.current = { onClose, onDismiss, openProp, setOpen };

  const requestClose = useCallback(
    (reason: SnackbarCloseReason) => {
      if (closed.current) return;
      closed.current = true;
      // Only the same moment counts as twice. An owner that keeps the message up is asked again later.
      setTimeout(() => {
        closed.current = false;
      });
      clear();
      const { onClose, onDismiss, openProp, setOpen } = latest.current;

      /*
       * Both callbacks, both always.
       *
       * `onClose` is the request and `onDismiss` is the fact. In uncontrolled mode the component acts
       * on the request; in controlled mode it does not, and the consumer must — so `onDismiss` exists
       * to be the one a consumer can rely on having fired by the time the snackbar is gone.
       */
      onClose?.(reason);
      if (openProp === undefined) setOpen(false);

      /*
       * `onDismiss` fires here rather than at each call site, so it cannot be missed by a reason added
       * later — and so a consumer can rely on it having fired for *every* close, not just the ones
       * someone remembered to wire up.
       */
      onDismiss?.(reason);
    },
    [clear]
  );

  /**
   * Start the timer.
   *
   * `restarted` is the total on a fresh start and whatever was left on a resume — which is the whole
   * of the pause behaviour, and the reason the remaining time is tracked at all.
   */
  const start = useCallback(
    (restarted: number) => {
      clear();
      if (total === null) return;

      startedAt.current = Date.now();
      remaining.current = restarted;

      timer.current = setTimeout(() => {
        requestClose("timeout");
      }, restarted);
    },
    [clear, requestClose, total]
  );

  /* ---- Open state ---------------------------------------------------- */

  /** What is keeping the countdown frozen. Either one is enough, so both have to let go. */
  const held = useRef({ pointer: false, focus: false });

  useEffect(() => {
    if (!open) {
      // A closed snackbar's timer state must not survive into the next open, or a re-opened message
      // would resume a countdown that was already spent.
      clear();
      closed.current = false;
      remaining.current = null;
      held.current = { pointer: false, focus: false };
      setPaused(false);
      return;
    }

    start(total ?? MIN_DURATION);

    return clear;
  }, [clear, open, start, total]);

  /* ---- Pause and resume ---------------------------------------------- */

  /**
   * Freeze the countdown, remembering what was left.
   *
   * The elapsed time is measured from `startedAt` rather than counted in ticks, so a timer that was
   * throttled by a background tab resumes from where it actually was rather than from where the throttled
   * callbacks got to.
   */
  const pause = useCallback(
    (by: "pointer" | "focus") => {
      held.current[by] = true;
      if (!pauseOnHover) return;
      if (timer.current === null || remaining.current === null) return;

      clear();
      remaining.current = Math.max(remaining.current - (Date.now() - startedAt.current), 0);
      setPaused(true);
    },
    [clear, pauseOnHover]
  );

  const resume = useCallback(
    (by: "pointer" | "focus") => {
      held.current[by] = false;
      if (!pauseOnHover || held.current.pointer || held.current.focus) return;
      // Nothing to resume when the timer never started: `duration={null}` is not paused.
      if (remaining.current === null) return;

      setPaused(false);
      start(remaining.current);
    },
    [pauseOnHover, start]
  );

  /*
   * Where focus was before it came into the message. The message is hidden when it closes, and focus left
   * in it would fall to the page.
   */
  const focusedBefore = useRef<Element | null>(null);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (open || root === null || !root.contains(root.ownerDocument.activeElement)) return;
    (focusedBefore.current as HTMLElement | null)?.focus?.({ preventScroll: true });
  }, [open]);

  /* ---- Keyboard ------------------------------------------------------ */

  /**
   * Escape dismisses.
   *
   * On the root rather than on `document`, because the snackbar must not steal Escape from whatever
   * the user was doing when it appeared — and because the snackbar is portalled, a document-level
   * listener would close it from a keystroke aimed at a dialog behind it.
   *
   * `preventDefault` is called first: a bare Escape in a page should not also cancel a pending network
   * request the browser thinks it owns.
   */
  const handleKeyDown = composeHandlers<React.KeyboardEvent<HTMLDivElement>>((event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    requestClose("escape");
  }, onKeyDown);

  /* ---- Click away ---------------------------------------------------- */

  useEffect(() => {
    if (!open || !dismissOnClickOutside) return;
    const doc = rootRef.current?.ownerDocument ?? document;

    // On the document, because a press outside never reaches the message.
    const onPointerDown = (event: PointerEvent): void => {
      if (!(event.target instanceof Node) || rootRef.current?.contains(event.target)) return;
      requestClose("dismiss");
    };
    doc.addEventListener("pointerdown", onPointerDown, true);
    return () => doc.removeEventListener("pointerdown", onPointerDown, true);
  }, [dismissOnClickOutside, open, requestClose]);

  return (
    /*
     * Portalled to the end of the body.
     *
     * Not for z-index reasons — the fixed positioning would handle that. It is so a snackbar rendered
     * inside a container with `overflow: hidden` or a stacking context is still fully visible, and so a
     * `transform` on an ancestor does not become the containing block for something that is meant to be
     * pinned to the viewport. A transient message is a property of the page, not of the subtree that
     * happened to trigger it.
     */
    <Portal>
      <div
        {...rest}
        ref={attachRoot}
        className={cx("uir-snackbar", classNames?.root, className)}
        style={style}
        data-placement={placement}
        data-tone={tone}
        data-live={live}
        data-open={open ? "" : undefined}
        data-paused={paused ? "" : undefined}
        data-has-action={isRenderable(action) ? "" : undefined}
        /*
         * A live region, and `aria-live` is on the element **from the first render**, not added when the
         * message appears.
         *
         * A live region created at the same moment as its content is frequently not announced at all:
         * assistive technology observes changes inside a region it already knows about, and a region that
         * did not exist a moment ago has nothing to observe. This is the single most common way a toast
         * message is silently dropped.
         *
         * `visibility: hidden` while closed rather than unmounting, for the same reason — see
         * `snackbar.css`. A removed region and a re-added one is a new region.
         */
        aria-live={live === "off" ? undefined : live}
        aria-atomic="true"
        id={id ?? baseId}
        onKeyDown={handleKeyDown}
        /*
         * The hover pair.
         *
         * `onPointerLeave` rather than `onMouseLeave`, because a touch pointer fires neither and would
         * leave the timer paused forever after the first tap.
         */
        onPointerEnter={composeHandlers<React.PointerEvent<HTMLDivElement>>(
          () => pause("pointer"),
          onPointerEnter
        )}
        onPointerLeave={composeHandlers<React.PointerEvent<HTMLDivElement>>(
          () => resume("pointer"),
          onPointerLeave
        )}
        /*
         * `focus` / `blur` bubble, so a tab into the action inside the snackbar pauses the timer through
         * the same pair. That is the case the pause exists for.
         */
        onFocus={composeHandlers<React.FocusEvent<HTMLDivElement>>((event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            focusedBefore.current = event.relatedTarget;
          }
          pause("focus");
        }, onFocus)}
        onBlur={composeHandlers<React.FocusEvent<HTMLDivElement>>((event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) resume("focus");
        }, onBlur)}
      >
        {/*
        The tone glyph.
        *
        * The shared status glyph, one shape per status, suppressed for a neutral tone: an information mark
        * beside text that says nothing is decoration. `aria-hidden`, because the tone is not something
        * a screen reader can usefully relay and the message text already carries the meaning.
      */}
        {isRenderable(icon) ? (
          <span className={cx("uir-snackbar__icon", classNames?.["icon"])} aria-hidden="true">
            {icon}
          </span>
        ) : tone === "neutral" ? null : (
          <span className={cx("uir-snackbar__icon", classNames?.["icon"])} aria-hidden="true">
            {statusGlyph(tone, "uir-snackbar__glyph")}
          </span>
        )}

        <div className={cx("uir-snackbar__message", classNames?.["message"])}>{children}</div>

        {isRenderable(action) ? (
          <div className={cx("uir-snackbar__action", classNames?.["action"])}>{action}</div>
        ) : null}

        {showClose ? (
          /*
           * An `IconButton`, not a bare `<button>`.
           *
           * The close control is the same object as every other icon-only control in the library —
           * square, one control height, the library's hover fill and focus ring — and hand-rolling it
           * here is how it came to carry its own glyph and its own state rules. Composing the shared
           * component makes them impossible to get wrong rather than merely fixed.
           *
           * `stopPropagation` stays: the snackbar also closes on a click outside, and this click is
           * inside, so without it the close would fire twice.
           */
          <IconButton
            className={cx("uir-snackbar__close", classNames?.["close"])}
            aria-label={closeName}
            onClick={composeHandlers<React.MouseEvent<HTMLButtonElement>>((event) => {
              event.stopPropagation();
              requestClose("dismiss");
            }, undefined)}
          >
            {/* Two crossed bars, so the cross is `currentColor` in every scheme. */}
            <span
              className={cx("uir-snackbar__close-glyph", classNames?.["close-glyph"])}
              aria-hidden="true"
            />
          </IconButton>
        ) : null}
      </div>
    </Portal>
  );
}
