/** Toaster: the place on the page where toasts appear, stack and leave. */

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useSurfaceDocument } from "../../internal/surface";
import { activeElementOf, containsNode, isFocusable } from "../../internal/dom";
import {
  composeRefs,
  cx,
  glyph,
  isRenderable,
  Portal,
  statusGlyph,
  useTranslator,
  useDefaultProps,
  type Translate,
} from "../../internal";
import type { PartClassNames } from "../../types";
import { Spinner } from "../spinner";
import { close, serverSnapshot, snapshot, subscribe } from "./toast";
import { useAnnounce } from "../../internal/use-announce";
import { topModalNode } from "../../internal/layers";
import type { ToastCloseReason, ToasterPart, ToasterProps, ToastRecord } from "./toaster.types";

/* People need this long to notice, read and reach a message. */
const MIN_DURATION = 5000;
const DEFAULT_DURATION = 7000;
/* How far a finger moves a toast before letting go closes it. */
const SWIPE_DISTANCE = 60;

/**
 * Where toasts appear. Put one in the app, then call `toast` from anywhere to fill it.
 *
 * **Use when** the app confirms actions with short messages that leave by themselves.
 *
 * **Use instead:** `Snackbar` for one message whose open state you hold in a component.
 *
 * **Note:** a toast is easy to miss. Anything the user must act on belongs in the page or a dialog.
 *
 * @example
 * ```tsx
 * import { Button } from "uireload/components/button";
 * import { toast, Toaster } from "uireload/components/toaster";
 *
 * <>
 *   <Button onClick={() => toast("Link copied")}>Copy link</Button>
 *   <Toaster placement="top-end" max={4} />
 * </>;
 * ```
 */
export const Toaster = forwardRef<HTMLElement, ToasterProps>(function Toaster(inProps, ref) {
  const {
    placement = "bottom-end",
    max = 3,
    duration = DEFAULT_DURATION,
    closable = true,
    tinted = false,
    showProgress = false,
    pauseOnHover = true,
    swipeToDismiss = true,
    hotkey = "F8",
    toasterId,
    label,
    container,
    messages,
    classNames,
    className,
    style,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...rest
  } = useDefaultProps("Toaster", inProps);
  const t = useTranslator(messages);
  const announce = useAnnounce();

  const all = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const shown = all.filter((entry) => entry.toasterId === toasterId).slice(0, Math.max(1, max));
  const top = placement.startsWith("top");
  /* The newest is nearest the edge the stack grows from, so older ones move and it does not. */
  const ordered = top ? [...shown].reverse() : shown;

  const rootRef = useRef<HTMLElement | null>(null);
  const surfaceDocument = useSurfaceDocument();
  const cameFrom = useRef<HTMLElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [away, setAway] = useState(false);

  /* A countdown nobody can see is not time to read. */
  useEffect(() => {
    const doc = surfaceDocument();
    const sync = (): void => setAway(doc.visibilityState === "hidden");
    sync();
    doc.addEventListener("visibilitychange", sync);
    return () => doc.removeEventListener("visibilitychange", sync);
  }, [surfaceDocument]);

  useEffect(() => {
    if (hotkey === null) return;
    const onKey = (event: globalThis.KeyboardEvent): void => {
      if (event.key !== hotkey || event.defaultPrevented) return;
      const list = rootRef.current?.querySelectorAll<HTMLElement>(".uir-toaster__toast");
      const newest = list?.[top ? 0 : list.length - 1];
      if (newest === undefined) return;
      event.preventDefault();
      newest.focus();
    };
    const doc = surfaceDocument();
    doc.addEventListener("keydown", onKey);
    return () => doc.removeEventListener("keydown", onKey);
  }, [hotkey, surfaceDocument, top]);

  /* Closing the toast that holds the focus hands it to the next toast, or back where it came from. */
  const closeToast = useCallback((id: string, reason: ToastCloseReason) => {
    const root = rootRef.current;
    const active = activeElementOf(root);
    const item = active?.closest<HTMLElement>(".uir-toaster__toast");
    if (root !== null && item !== null && item !== undefined && item.dataset["id"] === id) {
      const next = item.nextElementSibling ?? item.previousElementSibling;
      const target = isFocusable(next) ? next : cameFrom.current;
      if (target?.isConnected) target.focus({ preventScroll: true });
      else setFocused(false);
    }
    close(id, reason);
  }, []);

  /* An open dialog is all that a screen reader looks at, and this list is outside it. */
  const told = useRef(new Set<string>());
  useEffect(() => {
    const modal = topModalNode();
    const now = new Set(shown.map((entry) => `${entry.id} ${entry.version}`));
    for (const entry of shown) {
      if (told.current.has(`${entry.id} ${entry.version}`)) continue;
      const node = Array.from(
        rootRef.current?.querySelectorAll<HTMLElement>("[data-id]") ?? []
      ).find((item) => item.dataset["id"] === entry.id);
      if (modal !== null && node !== undefined && !containsNode(modal, node)) {
        /* The message and the description, without the names of the buttons. */
        const copy = node.querySelector(".uir-toaster__copy")?.children ?? [];
        announce(Array.from(copy, (part) => part.textContent).join(". "));
      }
    }
    told.current = now;
  });

  const empty = shown.length === 0;
  useEffect(() => {
    /* The last toast took the pointer with it, and no leave event follows. */
    if (empty) {
      setHovered(false);
      setFocused(false);
    }
  }, [empty]);

  return (
    <Portal container={container}>
      <section
        aria-label={label ?? t("toaster.region")}
        {...rest}
        ref={composeRefs(rootRef, ref)}
        className={cx("uir-toaster", classNames?.root, className)}
        style={style}
        data-placement={placement}
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          if (event.pointerType !== "touch") setHovered(true);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          setHovered(false);
        }}
        onFocus={(event) => {
          onFocus?.(event);
          const from = event.relatedTarget;
          if (isFocusable(from) && !event.currentTarget.contains(from)) {
            cameFrom.current = from;
          }
          setFocused(true);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
      >
        {/* Always in the page: a live region is only heard if it was there before its content. */}
        <ol
          className={cx("uir-toaster__list", classNames?.list)}
          aria-live="polite"
          aria-relevant="additions text"
        >
          {ordered.map((entry) => (
            <ToastItem
              key={entry.id}
              entry={entry}
              duration={entry.duration === undefined ? duration : entry.duration}
              paused={away || (pauseOnHover && (hovered || focused))}
              closable={entry.closable ?? closable}
              tinted={tinted}
              showProgress={showProgress}
              swipe={swipeToDismiss}
              classNames={classNames}
              onClose={closeToast}
              t={t}
            />
          ))}
        </ol>
      </section>
    </Portal>
  );
});

function ToastItem({
  entry,
  duration,
  paused,
  closable,
  tinted,
  showProgress,
  swipe,
  classNames,
  onClose,
  t,
}: {
  entry: ToastRecord;
  duration: number | null;
  paused: boolean;
  closable: boolean;
  tinted: boolean;
  showProgress: boolean;
  swipe: boolean;
  classNames: PartClassNames<ToasterPart> | undefined;
  onClose: (id: string, reason: ToastCloseReason) => void;
  t: Translate;
}) {
  const { id, version, tone = "neutral", action } = entry;
  const total = duration === null ? null : Math.max(duration, MIN_DURATION);

  /* Time left survives a pause and starts over when the toast is updated. */
  const left = useRef(total);
  useEffect(() => {
    left.current = total;
  }, [total, version]);
  useEffect(() => {
    if (total === null || paused) return;
    const started = Date.now();
    const timer = setTimeout(() => onClose(id, "timeout"), left.current ?? total);
    return () => {
      clearTimeout(timer);
      left.current = Math.max(0, (left.current ?? total) - (Date.now() - started));
    };
  }, [id, onClose, paused, total, version]);

  const start = useRef<{ x: number; y: number } | null>(null);
  const [offset, setOffset] = useState(0);
  const move = (event: PointerEvent<HTMLLIElement>): void => {
    if (start.current === null) return;
    const x = event.clientX - start.current.x;
    const y = event.clientY - start.current.y;
    if (offset === 0 && Math.abs(y) > Math.abs(x)) {
      start.current = null;
      return;
    }
    setOffset(x);
  };
  const release = (): void => {
    if (start.current !== null && Math.abs(offset) >= SWIPE_DISTANCE) onClose(id, "swipe");
    start.current = null;
    setOffset(0);
  };

  const icon = entry.loading ? (
    <Spinner size="1em" tone="inherit" />
  ) : entry.icon === undefined ? (
    statusGlyph(tone, "uir-toaster__glyph")
  ) : (
    entry.icon
  );
  const urgent = (entry.live ?? (tone === "danger" ? "assertive" : "polite")) === "assertive";

  return (
    <li
      className={cx("uir-toaster__toast", classNames?.toast, entry.className)}
      style={{
        ...entry.style,
        ...(offset === 0 ? {} : { "--uir-toaster-swipe": `${offset}px` }),
      }}
      tabIndex={-1}
      data-id={id}
      data-tone={tone}
      data-tinted={tinted ? "" : undefined}
      data-swiping={offset === 0 ? undefined : ""}
      onKeyDown={(event: KeyboardEvent<HTMLLIElement>) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        onClose(id, "dismiss");
      }}
      onPointerDown={(event) => {
        if (!swipe || event.pointerType === "mouse") return;
        start.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={() => {
        start.current = null;
        setOffset(0);
      }}
    >
      {isRenderable(icon) ? (
        <span className={cx("uir-toaster__icon", classNames?.icon)} aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <div
        className={cx("uir-toaster__copy", classNames?.copy)}
        role={urgent ? "alert" : undefined}
      >
        <div className={cx("uir-toaster__message", classNames?.message)}>{entry.message}</div>
        {isRenderable(entry.description) ? (
          <div className={cx("uir-toaster__description", classNames?.description)}>
            {entry.description}
          </div>
        ) : null}
      </div>
      {action === undefined ? null : (
        <button
          type="button"
          className={cx("uir-toaster__action", classNames?.action)}
          onClick={() => {
            action.onClick();
            if (action.keepOpen !== true) onClose(id, "action");
          }}
        >
          {action.label}
        </button>
      )}
      {closable ? (
        <button
          type="button"
          className={cx("uir-toaster__close", classNames?.close)}
          aria-label={t("common.close")}
          onClick={() => onClose(id, "dismiss")}
        >
          {glyph("close")}
        </button>
      ) : null}
      {showProgress && total !== null ? (
        <span
          key={version}
          className={cx("uir-toaster__progress", classNames?.progress)}
          style={{ animationDuration: `${total}ms` }}
          data-paused={paused ? "" : undefined}
          aria-hidden="true"
        />
      ) : null}
    </li>
  );
}
