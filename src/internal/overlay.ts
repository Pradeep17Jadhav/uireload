/**
 * Overlay infrastructure: portals, scroll locking, and dismissal.
 *
 * `Popover`, `Select` and `Dialog` all need the same things, and getting any of them subtly
 * wrong is the kind of bug users report as "the popover is stuck" or "I can't scroll the
 * page any more". They live here so the three components cannot each solve them differently.
 */

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { containsNode, isNode, rootOf, targetOf, windowOf } from "./dom";
import { useSurfaceContainer, useSurfaceDocument, type SurfaceContainer } from "./surface";
import { isInLayerAbove, layersAboveNode, ownsEscape, pushLayer, type Layer } from "./layers";
import { isBrowser } from "./use-media-query";

/* ------------------------------------------------------------------ *
 * Portal
 * ------------------------------------------------------------------ */

/**
 * Render `children` into `container`, once mounted.
 *
 * ## Why a portal at all
 *
 * Three problems a surface rendered in place cannot avoid:
 *
 * - `overflow: hidden` on any ancestor between the trigger and the surface clips it.
 * - `transform`, `filter` or `will-change` on an ancestor makes that ancestor the containing
 *   block for `position: fixed`, so a "fixed" surface scrolls away with the page.
 * - A `z-index` on an ancestor creates a stacking context, and there is no z-index high
 *   enough to be reliably on top of every consumer's stacking context.
 *
 * ## Why a portal does not fix the accessibility tree
 *
 * It does not, and this is a documented limitation rather than a solved problem. Moving a
 * node in the DOM *does* move it in the accessibility tree, so a portalled surface is a
 * sibling of the trigger rather than its descendant. Two consequences:
 *
 * - `aria-labelledby` and `aria-describedby` still work, because those are document-wide
 *   id references. This is why `Popover` can label itself from a heading that lives inside
 *   the trigger's subtree.
 * - CSS inheritance does *not* cross the boundary. `--uir-*` tokens declared on a wrapper
 *   around the trigger are not inherited by the surface, so a consumer who scopes tokens to
 *   a subtree must also apply them to `body` or pass `container`.
 *
 * Established implementations all portal (through a `container` prop or a static area) and all
 * the second problem. Recorded rather than worked around.
 */
export function Portal({
  children,
  container,
}: {
  children: ReactNode;
  /** Where to render. The app's `container` by default, and the end of the page without one. */
  container?: SurfaceContainer | undefined;
}): ReactNode {
  const [mounted, setMounted] = useState(false);
  const appContainer = useSurfaceContainer();

  /*
   * The mount gate, and the reason this is SSR safe.
   *
   * A portal has nowhere to render to on the server, so rendering during SSR would produce
   * nothing on the server and something on the client: a hydration mismatch, plus a surface
   * that appears after hydration. Returning `null` on the first pass — on the server and in
   * the browser alike — makes the two identical and lets the surface appear in an effect.
   *
   * `useEffect` rather than the layout effect on purpose: the surface must not appear before
   * the browser has painted the page it is attached to, or it flashes over unlaid-out
   * content.
   */
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isBrowser()) return null;

  const target = container ?? appContainer();
  /* The app has a place for its surfaces, and it is not there yet. */
  if (target === null) return null;
  return createPortal(children, target ?? document.body);
}

/* ------------------------------------------------------------------ *
 * Scroll lock
 * ------------------------------------------------------------------ */

/**
 * Block page scroll for as long as `active`, and release it on unmount.
 *
 * ## The two things that make this hard
 *
 * 1. **The scrollbar gutter.** `overflow: hidden` on `<html>` removes the scrollbar, so the
 *    page reflows sideways by its width the moment a surface opens. The content box is measured
 *    before and after the change, and what it gained is applied as `padding-inline-end`, which keeps
 *    it the same size. A page that reserves its gutter with `scrollbar-gutter: stable` gains nothing
 *    and gets no padding. This is the visible half of the "dialog makes my page jump" bug.
 * 2. **Nested modals.** Two dialogs can legitimately be open, and a plain boolean lets the
 *    inner one unlock the page for the outer one. A counter does not: the page unlocks when
 *    the last lock is released, whatever order they were acquired in.
 *
 * ## Cleanup is what makes this safe
 *
 * The effect's cleanup is unconditional. A surface closed by an unexpected unmount — a route
 * change, a `key` change on an ancestor — would otherwise leave the page permanently
 * unscrollable, which is the worst failure this file can have.
 *
 * ## Known gap
 *
 * iOS Safari ignores `overflow: hidden` on `<html>` and scrolls the body regardless. Recorded
 * rather than patched with a `touchmove` listener, which breaks momentum scrolling when it guesses
 * wrong.
 */
/** The locks of each page. An iframe is a page of its own, and locking it leaves the one around it alone. */
const locks = new WeakMap<Document, { count: number; restore: () => void }>();

function acquireScrollLock(doc: Document): () => void {
  const held = locks.get(doc);
  // Already locked: this lock is a participant, not the one that mutated the document.
  if (held !== undefined) {
    held.count += 1;
    return release;
  }

  const element = doc.documentElement;
  const previousOverflow = element.style.overflow;
  const previousPadding = element.style.paddingInlineEnd;

  const widthBefore = element.clientWidth;
  element.style.overflow = "hidden";
  const gutter = element.clientWidth - widthBefore;
  if (gutter > 0) element.style.paddingInlineEnd = `${gutter}px`;

  const restore = (): void => {
    element.style.overflow = previousOverflow;
    element.style.paddingInlineEnd = previousPadding;
  };
  locks.set(doc, { count: 1, restore });

  return release;

  function release(): void {
    const lock = locks.get(doc);
    if (lock === undefined) return;
    lock.count -= 1;
    if (lock.count > 0) return;
    locks.delete(doc);
    lock.restore();
  }
}

export function useScrollLock(active: boolean): void {
  const appContainer = useSurfaceContainer();
  useEffect(() => {
    if (!active) return;
    const container = appContainer();
    /* `Portal` draws nothing yet, and a page that is locked with nothing on top of it looks broken. */
    if (container === null) return;
    return acquireScrollLock(container?.ownerDocument ?? document);
  }, [active, appContainer]);
}

/* ------------------------------------------------------------------ *
 * Dismissal
 * ------------------------------------------------------------------ */

/**
 * Dismiss on Escape, and on a press outside `containerRef` that is not inside `ignoreRef`.
 *
 * ## Why the listeners are on the document, not on the surface
 *
 * A `click` handler on the surface only sees clicks that *reached* the surface. A click on
 * the page behind, on a scrollbar, or on anything that stops propagation before it arrives
 * never triggers it, so "click outside to dismiss" fails in exactly the cases that matter.
 * A document-level capture-phase listener sees the press before anything can intercept it.
 *
 * Escape is the opposite case. A control inside the surface may want the key first, to clear a
 * search or close its own list, so it is listened for at the very end of the bubble phase and left
 * alone once something has called `preventDefault()`.
 *
 * ## Why there is a stack
 *
 * Only the topmost open surface answers Escape, and a press in a surface above is not a press
 * outside this one. See `layers.ts`.
 *
 * ## Why `pointerdown` and not `click`
 *
 * `pointerdown` fires before focus moves, so the surface is still mounted and its geometry
 * still valid when the decision is made. With `click`, a press on a scrollable child can
 * scroll it first, moving the surface's contents between the press and the check, and the
 * press is then misattributed.
 *
 * ## Why `keydown` and not `keyup`
 *
 * `keydown` is the event assistive technology synthesises for its own Escape handling. A
 * `keyup` listener never fires for a synthetic Escape.
 *
 * ## Why the reason is reported
 *
 * A consumer whose surface holds unsaved input has to treat Escape differently from a click
 * outside, and cannot tell them apart from a single boolean.
 */
/** Any element a press can be tested against, so an anchor need not be an `HTMLElement`. */
export type DismissContainer = Element | null;

export function useDismiss({
  active,
  onDismiss,
  containerRef,
  ignoreRef,
  backdropRef,
  escape = true,
  outsidePress = true,
  modal = false,
}: {
  active: boolean;
  onDismiss: (reason: "escape" | "outside-press") => void;
  /** The surface. `contains` is the only method used, so an `Element` is enough. */
  containerRef: RefObject<DismissContainer>;
  /**
   * Nodes that should not count as "outside" — typically the anchor.
   *
   * Typed as `Element` rather than `HTMLElement` because an anchor can legitimately be an SVG
   * element, which is a positioning target but not an `HTMLElement`.
   */
  ignoreRef?: RefObject<Element | null> | undefined;
  /**
   * The surface's own backdrop, which closes it on the click instead of here. Gone on the way down, it
   * would let the rest of the press through to the page.
   */
  backdropRef?: RefObject<Element | null> | undefined;
  /** `"inside"` answers Escape only while focus is in the surface, for one that leaves the page usable. */
  escape?: boolean | "inside";
  outsidePress?: boolean;
  /** Whether the surface blocks everything below it, so nothing below reacts while it is open. */
  modal?: boolean;
}): void {
  /*
   * Latest-value refs, so the listeners attach once rather than being torn down and
   * re-attached on every render of a surface that is animating open.
   */
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  const surfaceDocument = useSurfaceDocument();
  const container = containerRef;
  const latestContainer = useRef(containerRef);
  latestContainer.current = containerRef;

  /*
   * This surface's place in the stack. Pushed in an effect that depends on `active` alone, so a prop
   * change while it is open cannot move it above a surface opened after it.
   */
  const [layer] = useState<Layer>(() => ({
    node: () => latestContainer.current.current,
    modal,
    escape: () => false,
  }));
  layer.modal = modal;
  layer.outsidePress = outsidePress;
  layer.escape = (target) => (escape === "inside" ? containsNode(layer.node(), target) : escape);

  useEffect(() => {
    if (!active || !isBrowser()) return;
    return pushLayer(layer);
  }, [active, layer]);

  useEffect(() => {
    if (!active || !isBrowser()) return;

    const doc = container.current?.ownerDocument ?? surfaceDocument();
    // The window rather than the document: a React root mounted on `document` itself listens there too,
    // and this has to run after it.
    const view = doc.defaultView ?? window;

    const onPointerDown = (event: Event): void => {
      const target = targetOf(event);
      if (!isNode(target)) return;

      /*
       * A press on the anchor is a toggle, not an outside press. Without this, pressing a
       * trigger while its surface is open closes it and then the click reopens it, which
       * reads as the surface being stuck open.
       */
      if (containsNode(ignoreRef?.current, target)) return;
      if (backdropRef?.current === target) return;
      if (containsNode(container.current, target)) return;
      if (isInLayerAbove(layer, target)) return;

      dismissRef.current("outside-press");
    };

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      // A modifier means the browser was asked for something else, and while text is being composed
      // Escape belongs to the input method.
      if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
      if (!ownsEscape(layer, targetOf(event))) return;

      event.preventDefault();
      dismissRef.current("escape");
    };

    if (outsidePress) doc.addEventListener("pointerdown", onPointerDown, true);
    view.addEventListener("keydown", onKeyDown);

    return () => {
      if (outsidePress) doc.removeEventListener("pointerdown", onPointerDown, true);
      view.removeEventListener("keydown", onKeyDown);
    };
  }, [active, backdropRef, container, ignoreRef, layer, outsidePress, surfaceDocument]);
}

/* ------------------------------------------------------------------ *
 * Anchor visibility
 * ------------------------------------------------------------------ */

/**
 * Whether the press going on now started with something open on top of a surface, such as a dropdown in
 * a dialog. That press closes the dropdown, and closing the dialog with it would lose what was typed.
 *
 * Read on the window, before any layer hears of the press: by the time the click arrives the dropdown
 * is gone and there is nothing left to see.
 */
export function useInnerLayerPress(
  containerRef: RefObject<Element | null>,
  active: boolean
): () => boolean {
  const pressed = useRef(false);
  const surfaceDocument = useSurfaceDocument();

  useEffect(() => {
    if (!active || !isBrowser()) return;
    const view = surfaceDocument().defaultView ?? window;
    const onPointerDown = (): void => {
      const container = containerRef.current;
      pressed.current =
        container !== null &&
        layersAboveNode(container).some((layer) => !layer.modal && layer.outsidePress === true);
    };
    view.addEventListener("pointerdown", onPointerDown, true);
    return () => view.removeEventListener("pointerdown", onPointerDown, true);
  }, [active, containerRef, surfaceDocument]);

  /* Asked once for each press. A click without one, from a script, closes as before. */
  return useCallback(() => {
    const inner = pressed.current;
    pressed.current = false;
    return inner;
  }, []);
}

/**
 * Report when the anchor has left the viewport entirely.
 *
 * The opener is watched with an `IntersectionObserver` and the surface closes when it is no longer
 * visible. The reason is not cosmetic: a surface pinned to an anchor that has scrolled away floats
 * over unrelated content, still holds focus, and is still announced.
 *
 * A missing `IntersectionObserver` reports nothing rather than closing, because a surface
 * that closes itself because the environment cannot answer the question is worse than one
 * that stays where it is.
 */
export function useAnchorInView(
  ref: RefObject<Element | null>,
  active: boolean,
  onExit: () => void
): void {
  const exitRef = useRef(onExit);
  exitRef.current = onExit;

  useEffect(() => {
    const element = ref.current;
    if (!active || !element || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry?.isIntersecting === false) exitRef.current();
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [active, ref]);
}

/* ------------------------------------------------------------------ *
 * Repositioning
 * ------------------------------------------------------------------ */

const elementKeys = new WeakMap<Element, number>();
let lastElementKey = 0;

/** A number that stays with an element, so two elements of the same kind are still told apart. */
function elementKey(element: Element): number {
  let key = elementKeys.get(element);
  if (key === undefined) {
    key = ++lastElementKey;
    elementKeys.set(element, key);
  }
  return key;
}

/**
 * Re-measure whenever an observed element changes size, or the page scrolls or resizes.
 *
 * The alternative is a stale position: a surface whose content grows, or whose anchor moves
 * because the window scrolled, ends up pointing at the wrong place. `ResizeObserver` plus
 * the two viewport events cover every case that can move an anchor without a scroll event,
 * which includes a web font finishing loading and a `<details>` above it opening.
 *
 * Two details that are deliberate:
 *
 * - The scroll listener is `passive` and capture-phase. Passive because calling
 *   `preventDefault()` would break the page's own scrolling; capture-phase because a
 *   scrolling container inside the surface stops the event bubbling and a non-capturing
 *   listener would then miss its own surface scrolling.
 * - jsdom implements neither `ResizeObserver` nor `IntersectionObserver`, so both are
 *   feature-detected. The measurement itself is driven by the caller, which is what keeps
 *   the positioning testable without a layout engine.
 */
export function useRepositionOnChange(
  refs: RefObject<Element | null>[],
  active: boolean,
  onChange: () => void
): void {
  const changeRef = useRef(onChange);
  changeRef.current = onChange;

  /*
   * What the effect actually depends on is *which elements are currently resolved*, since
   * `refs` and the array `map`/`filter` produce are both fresh on every render and neither is a
   * usable dependency.
   *
   * `key` gives the set a stable identity, and `resolvedRef` lets the effect read the elements
   * without depending on them. A null ref that becomes a real element changes `key` from
   * `empty` to that element's number, which re-runs the effect — the one transition that
   * matters, since an observer can only observe what exists when it is attached.
   */
  const resolved: Element[] = refs
    .map((ref) => ref.current)
    .filter((element): element is Element => element !== null);

  const resolvedRef = useRef<Element[]>(resolved);
  resolvedRef.current = resolved;

  const key = resolved.map(elementKey).join("|");

  useEffect(() => {
    if (!active || !isBrowser()) return;

    const handle = (): void => changeRef.current();

    /*
     * The window of each element, which is the one of an iframe for an element in it, and its shadow root:
     * the window does not hear what scrolls in there.
     */
    const scrollers = new Set<Window | Document | ShadowRoot>([window]);
    for (const element of resolvedRef.current) {
      scrollers.add(windowOf(element));
      const root = rootOf(element);
      if (root.nodeType === 11) scrollers.add(root);
    }
    const views = new Set([window, ...resolvedRef.current.map(windowOf)]);
    for (const scroller of scrollers)
      scroller.addEventListener("scroll", handle, { passive: true, capture: true });
    for (const view of views) {
      view.addEventListener("resize", handle);
      // The keyboard of a phone changes what is visible, and tells only this one about it.
      view.visualViewport?.addEventListener("resize", handle);
    }

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(handle);
      // Null is skipped rather than observed: `observe` throws on a non-Element, and an
      // unpopulated ref is a normal state here, not an error.
      for (const element of resolvedRef.current) observer.observe(element);
    }

    return () => {
      for (const scroller of scrollers)
        scroller.removeEventListener("scroll", handle, { capture: true });
      for (const view of views) {
        view.removeEventListener("resize", handle);
        view.visualViewport?.removeEventListener("resize", handle);
      }
      observer?.disconnect();
    };
    // Only `key` and `active`. `refs` and `resolvedRef.current` are fresh every render, and
    // depending on them would tear the observers down and re-attach them continuously.
  }, [active, key]);
}
