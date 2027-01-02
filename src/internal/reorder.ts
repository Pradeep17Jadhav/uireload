/**
 * Moving items to another place, with a pointer and with the keyboard.
 *
 * The items stay where the parent put them. A move is reported, the parent changes its data, and the items
 * come back in the new order, as with every other value in the library.
 *
 * What is being dragged and where it would land are shown by `data-dragging` and `data-drop`, which are set on
 * the elements by hand. A drag changes them many times a second, and nothing else needs to render for that.
 */

import {
  useCallback,
  useEffect,
  useRef,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { useAnnounce } from "./use-announce";
import type { Translate } from "./translate";
import { activeElementOf, isElement, isFocusLost } from "./dom";
import { holdPointer } from "./hold-pointer";
import { useIsomorphicLayoutEffect } from "./use-media-query";
import { readDirection } from "./use-direction";

/** How far a pointer goes before a press is a drag, in pixels. */
const THRESHOLD = 5;
/** How close to the edge of a scrolling box a drag scrolls it, and how far each frame, in pixels. */
const EDGE = 32;
const SCROLL_STEP = 10;

export type DropPlace = "before" | "after" | "inside";

export interface DragOptions<T> {
  /** The element that would be dragged by a press here, with whatever `over` and `drop` need. */
  start: (event: PointerEvent) => { element: HTMLElement; data: T } | null;
  /** Where the item would land with the pointer here. `null` when it cannot be dropped. */
  over: (data: T, event: PointerEvent) => { element: HTMLElement; place: DropPlace } | null;
  /** The item was let go at the last place that `over` gave. */
  drop: (data: T, element: HTMLElement, place: DropPlace) => void;
}

/** The nearest element around `node` that scrolls. */
function scrollerOf(node: HTMLElement): HTMLElement | null {
  for (let at = node.parentElement; at !== null; at = at.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(at);
    if (at.scrollHeight > at.clientHeight && /auto|scroll/.test(overflowY)) return at;
    if (at.scrollWidth > at.clientWidth && /auto|scroll/.test(overflowX)) return at;
  }
  return null;
}

/** -1 or 1 near the start or the end of a range, and 0 elsewhere. */
const pull = (at: number, start: number, end: number): number =>
  at < start + EDGE ? -1 : at > end - EDGE ? 1 : 0;

/** Dragging an element over others. Returns the `pointerdown` handler for the element around them. */
export function useDrag<T>(options: DragOptions<T>): (event: ReactPointerEvent) => void {
  const latest = useRef(options);
  latest.current = options;
  const cancel = useRef<(() => void) | null>(null);
  useEffect(() => () => cancel.current?.(), []);

  return useCallback((press: ReactPointerEvent) => {
    if (press.button !== 0 || !press.isPrimary || press.defaultPrevented) return;
    const from = latest.current.start(press.nativeEvent);
    if (from === null) return;
    const { element, data } = from;
    const doc = element.ownerDocument;
    const view = doc.defaultView ?? window;
    const origin = { x: press.clientX, y: press.clientY };
    let dragging = false;
    let target: { element: HTMLElement; place: DropPlace } | null = null;
    let last: PointerEvent | null = null;
    let frame = 0;

    const mark = (next: typeof target): void => {
      if (target !== null) delete target.element.dataset["drop"];
      target = next;
      if (target !== null) target.element.dataset["drop"] = target.place;
    };
    const look = (): void => {
      if (last !== null) mark(latest.current.over(data, last));
    };
    const scroll = (): void => {
      const box = scrollerOf(element);
      if (box !== null && last !== null) {
        const area = box.getBoundingClientRect();
        const left = pull(last.clientX, area.left, area.right) * SCROLL_STEP;
        const top = pull(last.clientY, area.top, area.bottom) * SCROLL_STEP;
        if (left !== 0 || top !== 0) {
          box.scrollBy({ left, top, behavior: "instant" });
          look();
        }
      }
      frame = view.requestAnimationFrame(scroll);
    };

    const move = (event: PointerEvent): void => {
      if (event.pointerId !== press.pointerId) return;
      if (!dragging) {
        if (Math.hypot(event.clientX - origin.x, event.clientY - origin.y) < THRESHOLD) return;
        dragging = true;
        element.dataset["dragging"] = "";
        holdPointer(element, event.pointerId);
        /* Text that was selected on the way here would otherwise be dragged by the browser. */
        doc.getSelection()?.removeAllRanges();
        frame = view.requestAnimationFrame(scroll);
      }
      event.preventDefault();
      last = event;
      look();
    };
    const stop = (): void => {
      view.cancelAnimationFrame(frame);
      mark(null);
      delete element.dataset["dragging"];
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerup", up);
      view.removeEventListener("pointercancel", stop);
      view.removeEventListener("keydown", key, true);
      doc.removeEventListener("selectstart", refuse);
      cancel.current = null;
    };
    const up = (event: PointerEvent): void => {
      if (event.pointerId !== press.pointerId) return;
      const landed = target;
      const dragged = dragging;
      stop();
      if (!dragged) return;
      /* Letting go makes a click, and it is not one on whatever is under the pointer. */
      const swallow = (click: Event): void => {
        click.preventDefault();
        click.stopPropagation();
      };
      view.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => view.removeEventListener("click", swallow, true));
      if (landed !== null) latest.current.drop(data, landed.element, landed.place);
    };
    const key = (event: globalThis.KeyboardEvent): void => {
      if (event.key !== "Escape" || !dragging) return;
      event.preventDefault();
      event.stopPropagation();
      stop();
    };
    const refuse = (event: Event): void => {
      if (dragging) event.preventDefault();
    };

    cancel.current?.();
    cancel.current = stop;
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", up);
    view.addEventListener("pointercancel", stop);
    view.addEventListener("keydown", key, true);
    doc.addEventListener("selectstart", refuse);
  }, []);
}

/** A finger on a whole item scrolls the page. Only a handle is there to be dragged. */
export const isScroll = (event: PointerEvent, grip: string | undefined): boolean =>
  event.pointerType === "touch" &&
  (grip === undefined || !isElement(event.target) || event.target.closest(grip) === null);

/** Whether an element comes after the middle of another along an axis, in reading order. */
export function placeAlong(
  event: PointerEvent,
  element: HTMLElement,
  axis: "block" | "inline"
): "before" | "after" {
  const box = element.getBoundingClientRect();
  if (axis === "block") return event.clientY < box.top + box.height / 2 ? "before" : "after";
  const first = event.clientX < box.left + box.width / 2;
  return first === (readDirection(element) === "ltr") ? "before" : "after";
}

/** Puts the focus back on an element that a move took it from: moving a node in the page blurs it. */
export function useRefocus(
  find: (id: string) => HTMLElement | null | undefined
): (id: string) => void {
  const wanted = useRef<{ id: string; until: number } | null>(null);
  useIsomorphicLayoutEffect(() => {
    if (wanted.current === null) return;
    if (Date.now() > wanted.current.until) {
      wanted.current = null;
      return;
    }
    const node = find(wanted.current.id);
    if (!node) return;
    if (activeElementOf(node) === node) return;
    /* A lost focus is on the page as a whole. On anything else the user has moved on. */
    if (isFocusLost(node)) node.focus();
    else wanted.current = null;
  });
  return useCallback((id: string) => {
    /* Long enough for a parent that waits for a server before it changes the order. */
    wanted.current = { id, until: Date.now() + 1000 };
  }, []);
}

export interface ReorderOptions {
  /** Off when the parent does not listen for moves. */
  enabled: boolean;
  /** The element around the items. */
  container: RefObject<HTMLElement | null>;
  /** Finds the items. Each has its id in `data-uir-value`. */
  items: string;
  /** Finds the part of an item that is dragged and has the keys. The whole item when left out. */
  handle?: string | undefined;
  /** Finds the part of an item that a finger drags it by, where the whole item is dragged by a mouse. */
  grip?: string | undefined;
  axis: "block" | "inline";
  /** The items in their new order, by id, and the one that moved. */
  onMove: (order: string[], id: string) => void;
  /** What an item is called, for the announcement. */
  nameOf: (id: string) => string;
  /** Where the first item stands in the whole list, for one that shows a page of it. @default 0 */
  offset?: number | undefined;
  /** How many items there are in the whole list. Those in the page by default. */
  total?: number | undefined;
  t: Translate;
}

/** Reordering items in one line. Returns handlers for the element around them. */
export function useReorder({
  enabled,
  container,
  items,
  handle,
  grip,
  axis,
  onMove,
  nameOf,
  offset = 0,
  total,
  t,
}: ReorderOptions): {
  onPointerDown: (event: ReactPointerEvent) => void;
  /** Whether the key moved something. */
  onKeyDown: (event: KeyboardEvent) => boolean;
} {
  const announce = useAnnounce();
  const all = (): HTMLElement[] =>
    [...(container.current?.querySelectorAll<HTMLElement>(items) ?? [])].filter((node) => {
      /* A list in an item of this list has its own, and a column that is hidden has no place to drop at. */
      const outer = node.parentElement?.closest(items) ?? null;
      return (
        (outer === null || container.current?.contains(outer) !== true) &&
        getComputedStyle(node).display !== "none"
      );
    });
  const idOf = (node: HTMLElement): string => node.dataset["uirValue"] ?? "";
  const refocus = useRefocus((id) => {
    const item = all().find((node) => idOf(node) === id);
    return handle === undefined ? item : item?.querySelector<HTMLElement>(handle);
  });

  const place = (from: number, to: number): void => {
    const ids = all().map(idOf);
    const id = ids[from];
    if (id === undefined || to === from || to < 0 || to >= ids.length) return;
    ids.splice(from, 1);
    ids.splice(to, 0, id);
    refocus(id);
    onMove(ids, id);
    announce(
      t("reorder.moved", {
        item: nameOf(id),
        position: offset + to + 1,
        total: total ?? ids.length,
      })
    );
  };
  const itemAt = (target: EventTarget | null): HTMLElement | null => {
    if (!isElement(target) || !enabled) return null;
    if (handle !== undefined && target.closest(handle) === null) return null;
    const item = target.closest<HTMLElement>(items);
    return item !== null && all().includes(item) ? item : null;
  };

  const onPointerDown = useDrag<HTMLElement>({
    start: (event) => {
      if (handle === undefined && isScroll(event, grip)) return null;
      const element = itemAt(event.target);
      return element === null ? null : { element, data: element };
    },
    over: (dragged, event) => {
      const others = all();
      const at = axis === "block" ? event.clientY : event.clientX;
      const distance = (node: HTMLElement): number => {
        const box = node.getBoundingClientRect();
        const [start, end] = axis === "block" ? [box.top, box.bottom] : [box.left, box.right];
        return at < start ? start - at : at > end ? at - end : 0;
      };
      const nearest = others.reduce<HTMLElement | null>(
        (best, node) => (best === null || distance(node) < distance(best) ? node : best),
        null
      );
      if (nearest === null || nearest === dragged) return null;
      return { element: nearest, place: placeAlong(event, nearest, axis) };
    },
    drop: (dragged, element, where) => {
      const nodes = all();
      const from = nodes.indexOf(dragged);
      const over = nodes.indexOf(element) + (where === "after" ? 1 : 0);
      place(from, over > from ? over - 1 : over);
    },
  });

  const onKeyDown = (event: KeyboardEvent): boolean => {
    /* On a handle the arrows have no other meaning. On an item they move the focus, so Alt tells them apart. */
    if (event.ctrlKey || event.metaKey || event.shiftKey) return false;
    if (handle === undefined && !event.altKey) return false;
    const item = itemAt(event.target);
    if (item === null) return false;
    const [back, on] =
      axis === "block"
        ? ["ArrowUp", "ArrowDown"]
        : readDirection(item) === "rtl"
          ? ["ArrowRight", "ArrowLeft"]
          : ["ArrowLeft", "ArrowRight"];
    if (event.key !== back && event.key !== on) return false;
    event.preventDefault();
    const from = all().indexOf(item);
    place(from, from + (event.key === on ? 1 : -1));
    return true;
  };

  return { onPointerDown, onKeyDown };
}
