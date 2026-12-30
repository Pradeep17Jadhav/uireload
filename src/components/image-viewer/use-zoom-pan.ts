import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

export interface View {
  zoom: number;
  x: number;
  y: number;
  /** In quarter turns, and never taken back to 0 on the way, so that it always turns onwards. */
  turns: number;
  flipped: boolean;
}

export const REST: View = { zoom: 1, x: 0, y: 0, turns: 0, flipped: false };

interface Point {
  x: number;
  y: number;
}

/** Keeps at least an edge of the picture where it was: no further than what sticks out on that side. */
function within(view: View, stage: Element | null, image: HTMLElement | null): View {
  if (view.zoom <= 1) return { ...view, x: 0, y: 0 };
  if (stage === null || image === null || image.offsetWidth === 0) return view;
  const sideways = view.turns % 2 !== 0;
  const [width, height] = sideways
    ? [image.offsetHeight, image.offsetWidth]
    : [image.offsetWidth, image.offsetHeight];
  const mostX = Math.max(0, (width * view.zoom - stage.clientWidth) / 2);
  const mostY = Math.max(0, (height * view.zoom - stage.clientHeight) / 2);
  return {
    ...view,
    x: Math.min(mostX, Math.max(-mostX, view.x)),
    y: Math.min(mostY, Math.max(-mostY, view.y)),
  };
}

/** Zoom, drag, pinch and swipe on one picture. */
export function useZoomPan({
  stage,
  image,
  maxZoom,
  wheel,
  pinch,
  onSwipe,
}: {
  stage: RefObject<HTMLElement | null>;
  image: RefObject<HTMLElement | null>;
  maxZoom: number;
  wheel: boolean;
  /** Whether two fingers zoom. */
  pinch: boolean;
  /** A quick drag to the side while it is not zoomed: 1 to the right, -1 to the left. */
  onSwipe: (side: 1 | -1) => void;
}) {
  const [view, setView] = useState<View>(REST);
  const [dragging, setDragging] = useState(false);
  /** How far a swipe has come. */
  const [pull, setPull] = useState(0);
  const pointers = useRef(new Map<number, Point>());
  /** Set by a drag, so that the click at its end does not close the viewer. */
  const dragged = useRef(false);
  const travel = useRef<Point>({ x: 0, y: 0 });

  const change = useCallback(
    (update: (view: View) => View) => {
      setView((now) => within(update(now), stage.current, image.current));
    },
    [image, stage]
  );

  /** Zooms, and keeps what is at this place of the screen where it is. The middle by default. */
  const zoomTo = useCallback(
    (to: number | ((zoom: number) => number), at?: Point) => {
      change((now) => {
        const zoom = Math.min(maxZoom, Math.max(1, typeof to === "function" ? to(now.zoom) : to));
        const rect = stage.current?.getBoundingClientRect();
        if (at === undefined || rect === undefined) {
          const share = zoom / now.zoom;
          return { ...now, zoom, x: now.x * share, y: now.y * share };
        }
        const from = {
          x: at.x - rect.left - rect.width / 2,
          y: at.y - rect.top - rect.height / 2,
        };
        const share = zoom / now.zoom;
        return {
          ...now,
          zoom,
          x: from.x - (from.x - now.x) * share,
          y: from.y - (from.y - now.y) * share,
        };
      });
    },
    [change, maxZoom, stage]
  );

  /* React listens to the wheel passively, and the page would scroll or zoom too. */
  useEffect(() => {
    const node = stage.current;
    if (node === null || !wheel) return;
    const onWheel = (event: WheelEvent): void => {
      event.preventDefault();
      /* A pinch on a touchpad comes as a wheel with Ctrl, in smaller steps. */
      const step = Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0015));
      zoomTo((zoom) => zoom * step, { x: event.clientX, y: event.clientY });
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [stage, wheel, zoomTo]);

  const middle = (points: readonly Point[]): Point => ({
    x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
    y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
  });
  const spread = ([a, b]: readonly Point[]): number =>
    a === undefined || b === undefined ? 0 : Math.hypot(a.x - b.x, a.y - b.y);

  const release = (event: ReactPointerEvent<HTMLElement>): void => {
    if (!pointers.current.delete(event.pointerId) || pointers.current.size > 0) return;
    setDragging(false);
    setPull(0);
    const { x, y } = travel.current;
    if (event.type === "pointerup" && Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 1.5) {
      onSwipe(x > 0 ? 1 : -1);
    }
  };

  const handlers = {
    onPointerDown: (event: ReactPointerEvent<HTMLElement>): void => {
      if (event.button !== 0) return;
      if (pointers.current.size === 0) {
        dragged.current = false;
        travel.current = { x: 0, y: 0 };
      }
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    },
    onPointerMove: (event: ReactPointerEvent<HTMLElement>): void => {
      const last = pointers.current.get(event.pointerId);
      if (last === undefined) return;
      const before = [...pointers.current.values()];
      const now = { x: event.clientX, y: event.clientY };
      pointers.current.set(event.pointerId, now);
      const after = [...pointers.current.values()];
      if (!dragged.current) {
        if (Math.hypot(now.x - last.x, now.y - last.y) < 1 && after.length === 1) return;
        dragged.current = true;
        setDragging(true);
        /* Only now, or a plain press would not reach the picture as a click. */
        event.currentTarget.setPointerCapture?.(event.pointerId);
      }
      const from = middle(before);
      const to = middle(after);
      if (after.length > 1) {
        if (!pinch) return;
        const share = spread(before) === 0 ? 1 : spread(after) / spread(before);
        zoomTo((zoom) => zoom * share, to);
        return;
      }
      if (view.zoom > 1) {
        change((was) => ({ ...was, x: was.x + to.x - from.x, y: was.y + to.y - from.y }));
      } else {
        travel.current = {
          x: travel.current.x + to.x - from.x,
          y: travel.current.y + to.y - from.y,
        };
        setPull(travel.current.x);
      }
    },
    onPointerUp: release,
    onPointerCancel: release,
  };

  return {
    view,
    dragging,
    pull,
    dragged,
    zoomTo,
    turn: () => change((now) => ({ ...now, turns: now.turns + 1, x: 0, y: 0 })),
    flip: () => change((now) => ({ ...now, flipped: !now.flipped, x: -now.x })),
    move: (x: number, y: number) => change((now) => ({ ...now, x: now.x + x, y: now.y + y })),
    reset: useCallback(() => setView(REST), []),
    handlers,
  };
}
