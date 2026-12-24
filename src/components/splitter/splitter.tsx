/**
 * Splitter: panels with handles between them that change their sizes.
 *
 * Sizes are percentages, and the panels grow in that proportion. So the first paint is right without a
 * measurement, and the panels keep their share when the window changes.
 */

import {
  forwardRef,
  Fragment,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  composeRefs,
  cx,
  holdPointer,
  readDirection,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useSafeId,
} from "../../internal";
import { initialSizes, reach, resizePanels, type PanelLimits } from "./resize";
import type { SplitterProps } from "./splitter.types";

/**
 * Panels side by side or on top of each other, with handles to change their sizes.
 *
 * **Use when** people decide how much room each part gets: a list and its details, code and a preview.
 *
 * **Use instead:** `Grid` for a fixed layout, `AppShell` for a sidebar with navigation, `Drawer` for details
 * that come and go.
 *
 * **Note:** give it a height. Save the sizes in `onSizesCommit` to bring them back later.
 *
 * @example
 * ```tsx
 * import { Splitter } from "uireload/components/splitter";
 *
 * <Splitter
 *   style={{ blockSize: "20rem" }}
 *   panels={[
 *     { id: "files", label: "Files", defaultSize: 30, minSize: 15, content: "Files" },
 *     { id: "editor", label: "Editor", content: "Editor" },
 *   ]}
 * />;
 * ```
 */
export const Splitter = forwardRef<HTMLDivElement, SplitterProps>(function Splitter(inProps, ref) {
  const {
    panels,
    sizes: sizesProp,
    onSizesChange,
    onSizesCommit,
    orientation = "horizontal",
    step = 5,
    disabled = false,
    grip = true,
    messages,
    className,
    classNames,
    ...rest
  } = useDefaultProps("Splitter", inProps);
  const t = useTranslator(messages);
  const baseId = useSafeId("uir-splitter");
  const rootRef = useRef<HTMLDivElement>(null);

  const defaults = initialSizes(panels.map((panel) => panel.defaultSize));
  const [stored, setStored] = useControllableState<readonly number[]>({
    value: sizesProp,
    defaultValue: defaults,
    onChange: (next) => onSizesChange?.([...next]),
  });
  /* Sizes for another number of panels say nothing about these ones. */
  const sizes = stored.length === panels.length ? initialSizes(stored) : defaults;
  const limits = panels.map<PanelLimits>((panel) => ({
    min: panel.minSize ?? 10,
    max: panel.maxSize ?? 100,
    collapsible: panel.collapsible === true,
  }));

  /** What a drag needs to read when it goes on after a render. */
  const latest = useRef({ sizes, limits, setStored, onSizesCommit });
  useEffect(() => {
    latest.current = { sizes, limits, setStored, onSizesCommit };
  });
  /** The size of a panel before it was closed, to open it to. */
  const opened = useRef(new Map<string, number>());

  const apply = (next: number[], commit: boolean): void => {
    const { sizes: before } = latest.current;
    next.forEach((size, index) => {
      const id = panels[index]?.id;
      if (id !== undefined && size === 0 && (before[index] ?? 0) > 0)
        opened.current.set(id, before[index] ?? 0);
    });
    if (next.some((size, index) => Math.abs(size - (before[index] ?? 0)) > 0.001)) {
      latest.current.sizes = next;
      latest.current.setStored(next);
      if (commit) latest.current.onSizesCommit?.(next);
    }
  };

  const [dragging, setDragging] = useState<number | null>(null);
  const stopDrag = useRef<(() => void) | null>(null);
  useEffect(() => () => stopDrag.current?.(), []);

  const startDrag = (event: PointerEvent<HTMLDivElement>, index: number): void => {
    if (disabled || event.button !== 0 || rootRef.current === null) return;
    /* No text selection. Focus is set by hand, since it goes with the default action. */
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    holdPointer(event.currentTarget, event.pointerId);
    stopDrag.current?.();
    const view = event.currentTarget.ownerDocument.defaultView;
    if (view === null) return;
    const row = orientation === "horizontal";
    /* The handles take no part in the sizes. */
    const length = [...rootRef.current.children]
      .filter((child) => child.classList.contains("uir-splitter__panel"))
      .reduce((sum, child) => {
        const box = child.getBoundingClientRect();
        return sum + (row ? box.width : box.height);
      }, 0);
    const mirror = row && readDirection(rootRef.current) === "rtl" ? -1 : 1;
    const start = row ? event.clientX : event.clientY;
    const from = latest.current.sizes;
    const pointer = event.pointerId;

    const move = (next: globalThis.PointerEvent): void => {
      if (next.pointerId !== pointer || length === 0) return;
      const distance = ((row ? next.clientX : next.clientY) - start) * mirror;
      apply(resizePanels(from, latest.current.limits, index, (distance / length) * 100), false);
    };
    const end = (next: globalThis.PointerEvent): void => {
      if (next.pointerId !== pointer) return;
      stop();
      const now = latest.current.sizes;
      if (now.some((size, at) => size !== from[at])) latest.current.onSizesCommit?.([...now]);
    };
    const stop = (): void => {
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerup", end);
      view.removeEventListener("pointercancel", end);
      stopDrag.current = null;
      setDragging(null);
    };
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", end);
    view.addEventListener("pointercancel", end);
    stopDrag.current = stop;
    setDragging(index);
  };

  /** Closes the panel beside a handle that may close, or opens it to what it was. */
  const toggle = (index: number): void => {
    const at = limits[index]?.collapsible ? index : index + 1;
    const panel = panels[at];
    if (panel === undefined || limits[at]?.collapsible !== true) return;
    const other = at === index ? index + 1 : index;
    const total = (sizes[index] ?? 0) + (sizes[index + 1] ?? 0);
    const closed = (sizes[at] ?? 0) === 0;
    const room = total - (limits[other]?.min ?? 0);
    const size = closed
      ? Math.min(room, opened.current.get(panel.id) ?? Math.max(defaults[at] ?? 0, limits[at].min))
      : 0;
    apply(
      sizes.map((old, i) => (i === at ? size : i === other ? total - size : old)),
      true
    );
  };

  const reset = (index: number): void => {
    if (disabled) return;
    const total = (sizes[index] ?? 0) + (sizes[index + 1] ?? 0);
    const [before, after] = [defaults[index] ?? 0, defaults[index + 1] ?? 0];
    if (before + after === 0) return;
    const target = (before / (before + after)) * total;
    apply(resizePanels(sizes, limits, index, target - (sizes[index] ?? 0)), true);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>, index: number): void => {
    if (disabled || event.altKey || event.ctrlKey || event.metaKey) return;
    const row = orientation === "horizontal";
    const rtl = row && readDirection(event.currentTarget) === "rtl";
    const [back, forth] = row
      ? rtl
        ? ["ArrowRight", "ArrowLeft"]
        : ["ArrowLeft", "ArrowRight"]
      : ["ArrowUp", "ArrowDown"];
    const size = sizes[index] ?? 0;
    const { low, high } = reach(sizes, limits, index);
    /* Opening a closed panel goes to its smallest size, since a step from nothing would close it again. */
    const nudge = (by: number): number[] => {
      if ((size < low && by < 0) || (size > high && by > 0)) return [...sizes];
      const next = size < low ? low : size > high ? high : size + by;
      return resizePanels(sizes, limits, index, Math.min(high, Math.max(low, next)) - size);
    };
    if (event.key === back) apply(nudge(-step), true);
    else if (event.key === forth) apply(nudge(step), true);
    else if (event.key === "Home") apply(resizePanels(sizes, limits, index, low - size), true);
    else if (event.key === "End") apply(resizePanels(sizes, limits, index, high - size), true);
    else if (event.key === "Enter") toggle(index);
    else return;
    event.preventDefault();
  };

  return (
    <div
      {...rest}
      ref={composeRefs(rootRef, ref)}
      className={cx("uir-splitter", classNames?.root, className)}
      data-orientation={orientation}
      data-dragging={dragging === null ? undefined : ""}
      data-disabled={disabled ? "" : undefined}
    >
      {panels.map((panel, index) => {
        const size = sizes[index] ?? 0;
        const { low, high } = reach(sizes, limits, index);
        return (
          <Fragment key={panel.id}>
            <div
              id={`${baseId}-${index}`}
              /* Set by hand, because React 18 and 19 spell `inert` differently. */
              ref={(node) => {
                node?.toggleAttribute("inert", size === 0);
              }}
              className={cx("uir-splitter__panel", classNames?.panel)}
              style={{ flexGrow: size }}
              data-collapsed={size === 0 ? "" : undefined}
            >
              {panel.content}
            </div>
            {index === panels.length - 1 ? null : (
              <div
                role="separator"
                tabIndex={disabled ? undefined : 0}
                aria-label={t("splitter.handle", { name: panel.label })}
                aria-controls={`${baseId}-${index}`}
                aria-orientation={orientation === "horizontal" ? "vertical" : "horizontal"}
                aria-valuenow={Math.round(size)}
                aria-valuemin={Math.round(limits[index]?.collapsible ? 0 : Math.min(low, size))}
                aria-valuemax={Math.round(Math.max(high, size))}
                aria-disabled={disabled || undefined}
                className={cx("uir-splitter__handle", classNames?.handle)}
                data-active={dragging === index ? "" : undefined}
                onPointerDown={(event) => startDrag(event, index)}
                onDoubleClick={() => reset(index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                {grip ? (
                  <span className={cx("uir-splitter__grip", classNames?.grip)} aria-hidden="true" />
                ) : null}
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
  );
});
