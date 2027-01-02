import { useEffect, useRef, type RefObject } from "react";
import { activeElementOf, containsNode, focusedElement, isInput } from "./dom";
import { hasModifier } from "./keys";
import { layersAboveNode } from "./layers";
import { useSurfaceDocument } from "./surface";
import { useIsomorphicLayoutEffect } from "./use-media-query";

/** Selector for elements that can receive keyboard focus. */
export const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
  "[contenteditable]:not([contenteditable='false'])",
  "details > summary:first-of-type",
  "iframe",
  "audio[controls]",
  "video[controls]",
].join(",");

/**
 * Attribute marking a member of a roving-tabindex group.
 *
 * Roving focus cannot reuse {@link FOCUSABLE_SELECTOR}: that selector deliberately
 * excludes `[tabindex="-1"]`, which is exactly what every inactive group member
 * carries. Using it would make the group look like it had one member.
 */
export const ROVING_ITEM_ATTRIBUTE = "data-uir-roving-item";

/** Elements considered hidden when computing whether a trap is possible. */
function isVisible(element: HTMLElement): boolean {
  return !element.hasAttribute("hidden") && element.getAttribute("aria-hidden") !== "true";
}

/** Whether Tab really stops here: the selector alone cannot see an ancestor, or a style. */
function isTabbable(element: HTMLElement): boolean {
  if (Number(element.getAttribute("tabindex") ?? 0) < 0) return false;
  if (element.closest("[hidden], [inert]") !== null || element.matches(":disabled")) return false;
  // Not in every engine, and not in jsdom.
  if (typeof element.checkVisibility === "function") {
    return element.checkVisibility({ visibilityProperty: true });
  }
  return true;
}

/** An unchecked radio is not a tab stop once another one in its group is checked. */
function isSkippedRadio(element: HTMLElement, container: HTMLElement): boolean {
  if (!isInput(element) || element.type !== "radio") return false;
  if (element.checked || element.name === "") return false;
  return Array.from(container.querySelectorAll<HTMLInputElement>("input[type='radio']")).some(
    (other) => other.name === element.name && other.form === element.form && other.checked
  );
}

/** All tabbable descendants of a container, in DOM order. */
export function getTabbableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => isVisible(element) && isTabbable(element) && !isSkippedRadio(element, container)
  );
}

/**
 * All roving-group members within a container, in DOM order.
 *
 * `selector` defaults to the `[data-uir-roving-item]` marker, but a component whose
 * members are already identifiable by role can pass its own rather than adding a
 * marker attribute purely so this helper can find them.
 */
export function getRovingItems(
  container: HTMLElement | null,
  selector: string = `[${ROVING_ITEM_ATTRIBUTE}]`
): HTMLElement[] {
  if (!container) return [];
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(isVisible);
}

/** Move focus to a node without scrolling the page unless necessary. */
export function focusElement(element: HTMLElement | null, options?: FocusOptions): void {
  if (!element) return;
  element.focus({ preventScroll: true, ...options });
}

/* ------------------------------------------------------------------ *
 * Roving tabindex
 * ------------------------------------------------------------------ */

export interface RovingFocusOptions {
  /** Orientation of the composite widget. `horizontal` maps to ArrowLeft/ArrowRight, in RTL too, as native radios do. */
  orientation?: "horizontal" | "vertical" | "both";
  /** Loop from last to first and back. Default `true`, matching WAI-ARIA APG. */
  loop?: boolean;
  /**
   * How to find the group's members among the container's children.
   *
   * Defaults to the `[data-uir-roving-item]` marker written by `getItemProps`. A
   * component whose members are already identifiable by role — a radiogroup's radios,
   * for instance — passes a selector instead of adding a marker attribute purely so
   * this hook can find them.
   */
  itemSelector?: string | undefined;
  /**
   * Called when an arrow key or Home/End moves focus to a different member.
   *
   * The APG radio-group pattern requires selection to follow focus, which is not
   * something a focus-management helper can do on its own. The index is into the
   * resolved member list, so a consumer must re-resolve it — hence `index` rather
   * than the element.
   */
  onNavigate?: ((index: number) => void) | undefined;
  /** Where the items are, when they are not all children of one element. @default the parent of the item */
  within?: RefObject<HTMLElement | null> | undefined;
}

/** Key codes for the four arrow keys, checked once. */
const ARROW_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

/**
 * Implement roving tabindex for a composite widget (listbox, menu, toolbar, tabs).
 *
 * Exactly one member has `tabindex=0`; the rest carry `tabindex=-1`, so the whole
 * group is a single tab stop. Arrow keys move focus within the group.
 *
 * Returns `getItemProps` and `handleKeyDown` rather than a component, so items stay
 * plain DOM elements owned by the consumer's markup.
 */
export function useRovingFocus({
  orientation = "vertical",
  loop = true,
  itemSelector = `[${ROVING_ITEM_ATTRIBUTE}]`,
  onNavigate,
  within,
}: RovingFocusOptions = {}) {
  const activeRef = useRef<HTMLElement | null>(null);
  /*
   * The group container is captured the first time a key is handled and then kept.
   * Re-deriving it from `activeRef.current.parentElement` would not work: once the
   * active item is unmounted its `parentElement` is already null, which is exactly
   * the moment we need the container to repair the tab stop.
   */
  const containerRef = useRef<HTMLElement | null>(null);

  /** Spread onto each group member. `index` is its position in the group. */
  const getItemProps = (index: number) => ({
    [ROVING_ITEM_ATTRIBUTE]: "",
    tabIndex: index === 0 ? 0 : -1,
    ...(orientation === "both" ? {} : { "data-orientation": orientation }),
  });

  /**
   * Keyboard handler for a group member.
   *
   * Reads the group from the DOM at event time rather than from a React array, so
   * disabled, filtered and reordered items are always handled correctly. Reading a
   * stale closure of `items` is the usual source of roving-focus bugs.
   */
  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>): void => {
    if (event.defaultPrevented || hasModifier(event)) return;

    const current = event.currentTarget;
    const container = within?.current ?? current.parentElement;
    if (container) containerRef.current = container;

    const items = getRovingItems(container, itemSelector);

    if (items.length === 0) return;

    const index = items.indexOf(current);
    if (index === -1) return;

    const useInline = orientation === "horizontal" || orientation === "both";
    const useBlock = orientation === "vertical" || orientation === "both";

    let next: number | null = null;

    if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = items.length - 1;
    } else if (ARROW_KEYS.has(event.key)) {
      const isForward =
        (useBlock && event.key === "ArrowDown") || (useInline && event.key === "ArrowRight");
      const isBackward =
        (useBlock && event.key === "ArrowUp") || (useInline && event.key === "ArrowLeft");

      if (!isForward && !isBackward) return;
      next = index + (isForward ? 1 : -1);
    } else {
      return;
    }

    event.preventDefault();

    const target = loop
      ? ((next % items.length) + items.length) % items.length
      : Math.min(Math.max(next, 0), items.length - 1);

    const node = items[target];
    if (!node) return;

    // Update the single tab stop so tabbing into the group later resumes here.
    for (const item of items) {
      item.tabIndex = item === node ? 0 : -1;
    }

    activeRef.current = node;
    focusElement(node);

    // Selection-follows-focus: the APG radio-group pattern requires it, and a helper
    // that moves focus cannot assume the consumer wants it, so it is opt-in.
    onNavigate?.(target);
  };

  /*
   * Repair the tab stop when the active item leaves the DOM (a filtered list, a
   * deleted row). Without this the group keeps exactly one `tabindex=0` on a node
   * that no longer exists, and the group becomes unreachable by keyboard.
   *
   * Runs after every render rather than on a specific dependency, because the
   * failure mode is "the DOM changed underneath us".
   */
  useEffect(() => {
    const container = containerRef.current;
    if (!container?.isConnected) return;

    const items = getRovingItems(container, itemSelector);
    if (items.length === 0) return;
    if (items.some((item) => item.tabIndex === 0)) return;

    const first = items[0];
    if (first) first.tabIndex = 0;
  });

  return { getItemProps, handleKeyDown, activeRef };
}

/* ------------------------------------------------------------------ *
 * Focus trap
 * ------------------------------------------------------------------ */

export interface FocusTrapOptions {
  /**
   * Whether the trap is currently active.
   *
   * May turn true before the container exists. A surface in a portal arrives a commit later, and what had
   * focus is recorded at the start, before an `autoFocus` inside the surface can move it.
   */
  active: boolean;
  /** The element that contains the trapped focus. Pass a new ref object when the node arrives. */
  containerRef: RefObject<HTMLElement | null>;
  /**
   * Element to focus on activation. Defaults to whatever inside already took focus, then to the first
   * tabbable descendant. `false` leaves focus where it is.
   */
  initialFocus?: RefObject<HTMLElement | null> | (() => HTMLElement | null) | false | undefined;
  /**
   * Restore focus to the previously focused element on deactivation. Default
   * `true`. Disable only when the consumer takes over focus management itself.
   */
  restoreFocus?: boolean;
}

/**
 * Trap focus inside a container while `active`, then restore focus to whatever was
 * focused before activation.
 *
 * Deliberately implemented with a scoped capture-phase `keydown` listener plus an
 * explicit restore, rather than sentinel `<div tabindex="-1">` nodes. Sentinels
 * leak into the accessibility tree as unnamed focus stops and are the source of
 * most "focus jumped somewhere odd" bug reports in component libraries.
 */
export function useFocusTrap({
  active,
  containerRef,
  initialFocus,
  restoreFocus = true,
}: FocusTrapOptions): void {
  const previouslyFocused = useRef<Element | null>(null);
  const surfaceDocument = useSurfaceDocument();

  // Read when the trap starts, never a reason to start it again: an inline function is a new value on
  // every render, and re-running would pull focus back to the start while the user is typing.
  const initialFocusRef = useRef(initialFocus);
  initialFocusRef.current = initialFocus;
  const restoreFocusRef = useRef(restoreFocus);
  restoreFocusRef.current = restoreFocus;

  /* Once for each time it is active. Later on the focus is in the surface, which is not where it came from. */
  const surfaceDocumentRef = useRef(surfaceDocument);
  surfaceDocumentRef.current = surfaceDocument;
  useIsomorphicLayoutEffect(() => {
    if (active) previouslyFocused.current = focusedElement(surfaceDocumentRef.current());
  }, [active]);

  useIsomorphicLayoutEffect(() => {
    if (!active) return;
    const container = containerRef.current;
    if (!container) return;
    const doc = container.ownerDocument;

    const focusContainer = (): void => {
      if (!container.hasAttribute("tabindex")) container.tabIndex = -1;
      focusElement(container);
    };

    // A container with nothing tabbable still needs to be focusable, otherwise Tab
    // would escape the dialog entirely on the very first press.
    const items = getTabbableElements(container);
    if (items.length === 0 && !container.hasAttribute("tabindex")) {
      container.tabIndex = -1;
    }

    const wanted = initialFocusRef.current;
    if (wanted !== false) {
      const requested = typeof wanted === "function" ? wanted() : wanted?.current;
      /* A field that took the focus as it appeared keeps it: the container would only take it away. */
      const settled = requested === container && container.contains(activeElementOf(container));
      if (requested && !settled) focusElement(requested);

      // Nothing was asked for, or it could not take focus: a disabled button, say. Focus left on the page
      // behind would put the user outside the surface they were just moved to.
      if (!container.contains(activeElementOf(container))) focusElement(items[0] ?? null);
      if (!container.contains(activeElementOf(container))) focusContainer();
    }

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== "Tab" || event.defaultPrevented) return;

      const current = activeElementOf(container);
      const above = layersAboveNode(container);
      // A surface opened from this one, such as a dropdown list, handles its own Tab.
      if (above.some((layer) => layer.modal || containsNode(layer.node(), current))) return;

      const tabbable = getTabbableElements(container);
      if (tabbable.length === 0) {
        event.preventDefault();
        focusContainer();
        return;
      }

      const first = tabbable[0] as HTMLElement;
      const last = tabbable[tabbable.length - 1] as HTMLElement;
      const outside = !container.contains(current);

      if (event.shiftKey && (current === first || current === container || outside)) {
        event.preventDefault();
        focusElement(last);
      } else if (!event.shiftKey && (current === last || outside)) {
        event.preventDefault();
        focusElement(first);
      }
    };

    // Capture phase: we must see Tab before it moves focus, and before any consumer
    // handler can stop propagation on an inner element.
    doc.addEventListener("keydown", onKeyDown, true);

    return () => {
      doc.removeEventListener("keydown", onKeyDown, true);
    };
  }, [active, containerRef]);

  // Give focus back, in the cleanup so it also happens when the whole surface unmounts while open.
  useEffect(() => {
    if (!active) return;
    return () => {
      const previous = previouslyFocused.current as HTMLElement | null;
      previouslyFocused.current = null;
      if (!restoreFocusRef.current || !previous?.isConnected) return;
      if (typeof previous.focus === "function") focusElement(previous);
    };
  }, [active]);
}
