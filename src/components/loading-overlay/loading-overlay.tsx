/** LoadingOverlay: covers a part of the page, or all of it, while something loads. */

import { forwardRef, useEffect, useRef, useState, type ReactNode } from "react";
import { activeElementOf, isFocusLost, isFocusable } from "../../internal/dom";
import { useAnnounce } from "../../internal/use-announce";
import {
  composeRefs,
  isRenderable,
  partProps,
  Portal,
  readDirection,
  type Direction,
  useDefaultProps,
  useDismiss,
  useFocusTrap,
  useNodeRef,
  usePresence,
  useScrollLock,
  useTranslator,
} from "../../internal";
import { Button } from "../button";
import { Loader } from "../loader";
import { ProgressRing } from "../progress-ring";
import { Spinner, type SpinnerVariant } from "../spinner";
import type { LoadingOverlayProps } from "./loading-overlay.types";

const SPINNER_VARIANTS: ReadonlySet<unknown> = new Set<SpinnerVariant>([
  "ring",
  "comet",
  "dual-ring",
  "segments",
  "orbit",
  "dots",
  "bars",
  "pulse",
  "ripple",
  "grid",
]);

const isVariant = (indicator: ReactNode): indicator is SpinnerVariant =>
  SPINNER_VARIANTS.has(indicator);

/** `loading`, but late to start and slow to end, so that quick work does not flash. */
function useSteady(loading: boolean, delay: number, minDuration: number): boolean {
  const [shown, setShown] = useState(loading && delay <= 0);
  const since = useRef(0);
  useEffect(() => {
    if (loading === shown) {
      if (shown && since.current === 0) since.current = Date.now();
      return;
    }
    const wait = loading ? delay : Math.max(0, since.current + minDuration - Date.now());
    const change = (): void => {
      since.current = loading ? Date.now() : 0;
      setShown(loading);
    };
    if (wait <= 0) {
      change();
      return;
    }
    const timer = setTimeout(change, wait);
    return () => clearTimeout(timer);
  }, [delay, loading, minDuration, shown]);
  return shown;
}

/**
 * Covers a card, a table or the whole page while it loads, and keeps people from using it.
 *
 * **Use when** something that is already on the page is loaded again or saved, and must not be changed
 * meanwhile.
 *
 * **Use instead:** `Skeleton` for content that is not there yet, `Button` with `loading` for one step,
 * `Loader` or `Spinner` with nothing to cover.
 *
 * **Note:** set `delay` to about 200 where the work is often quick, so that it does not flash.
 *
 * @example
 * ```tsx
 * import { LoadingOverlay } from "uireload/components/loading-overlay";
 * import { Text } from "uireload/components/text";
 *
 * <LoadingOverlay loading label="Loading the report" delay={200}>
 *   <Text>Sales went up by 12% in March.</Text>
 * </LoadingOverlay>;
 * ```
 */
export const LoadingOverlay = forwardRef<HTMLDivElement, LoadingOverlayProps>(
  function LoadingOverlay(inProps, ref) {
    const {
      loading = true,
      children,
      fullPage = false,
      label,
      description,
      indicator = "spinner",
      progress,
      backdrop = "fade",
      panel = false,
      position = "center",
      delay = 0,
      minDuration = 0,
      onCancel,
      cancelLabel,
      tone = "primary",
      size = "md",
      messages,
      classNames,
      slotProps,
      className,
      style,
      ...rest
    } = useDefaultProps("LoadingOverlay", inProps);
    const t = useTranslator(messages);
    const announce = useAnnounce();
    const shown = useSteady(loading, delay, minDuration);
    const root = useRef<HTMLDivElement | null>(null);
    const [cover, attachCover] = useNodeRef<HTMLDivElement>();
    const content = useRef<HTMLDivElement | null>(null);
    const { present, closing } = usePresence(shown, [cover]);

    const words = typeof label === "string" ? label : t("common.loading");
    useEffect(() => {
      if (shown) announce(words);
    }, [announce, shown, words]);

    /* The focus is lost when its element is covered. It goes back there, unless it went on meanwhile. */
    useEffect(() => {
      const node = content.current;
      if (!shown || node === null || fullPage) return;
      const active = activeElementOf(node);
      const had = node.contains(active) ? active : null;
      node.inert = true;
      return () => {
        node.inert = false;
        if (isFocusable(had) && had.isConnected && isFocusLost(node)) {
          had.focus({ preventScroll: true });
        }
      };
    }, [fullPage, shown]);

    const page = fullPage && shown;
    const [direction, setDirection] = useState<Direction | undefined>(undefined);
    useEffect(() => {
      if (page) setDirection(readDirection(root.current));
    }, [page]);
    useScrollLock(page);
    useFocusTrap({ active: page, containerRef: cover });
    useDismiss({
      active: page,
      containerRef: cover,
      modal: true,
      escape: onCancel !== undefined,
      outsidePress: false,
      onDismiss: () => onCancel?.(),
    });

    const percent = progress === undefined ? undefined : Math.min(100, Math.max(0, progress));
    let turning: ReactNode;
    if (indicator === "bar") {
      turning = <Loader aria-hidden="true" value={percent} max={100} tone={tone} size={size} />;
    } else if (percent !== undefined && (indicator === "spinner" || isVariant(indicator))) {
      turning = (
        <ProgressRing aria-hidden="true" value={percent} showValue tone={tone} size={size} />
      );
    } else if (indicator === "dots") {
      turning = (
        <span className="uir-loading-overlay__dots">
          <span />
          <span />
          <span />
        </span>
      );
    } else if (indicator === "spinner" || isVariant(indicator)) {
      turning = (
        <Spinner
          aria-hidden="true"
          variant={isVariant(indicator) ? indicator : undefined}
          tone={tone}
          size={size === "sm" ? "md" : "lg"}
        />
      );
    } else {
      turning = indicator;
    }

    const layer = present ? (
      <div
        {...partProps("cover", "uir-loading-overlay__cover", classNames, slotProps)}
        ref={attachCover}
        data-backdrop={backdrop}
        data-position={position}
        data-bar={indicator === "bar" ? "" : undefined}
        data-full-page={fullPage ? "" : undefined}
        data-closing={closing ? "" : undefined}
        data-size={size}
        data-tone={tone}
        {...(fullPage
          ? {
              role: "dialog",
              "aria-modal": true,
              "aria-label": words,
              tabIndex: -1,
              dir: direction,
            }
          : {})}
      >
        <div
          {...partProps("panel", "uir-loading-overlay__panel", classNames, slotProps)}
          data-panel={panel ? "" : undefined}
        >
          <span
            {...partProps("indicator", "uir-loading-overlay__indicator", classNames, slotProps)}
            aria-hidden="true"
          >
            {turning}
          </span>
          {isRenderable(label) ? (
            <span {...partProps("label", "uir-loading-overlay__label", classNames, slotProps)}>
              {label}
            </span>
          ) : null}
          {isRenderable(description) ? (
            <span
              {...partProps(
                "description",
                "uir-loading-overlay__description",
                classNames,
                slotProps
              )}
            >
              {description}
            </span>
          ) : null}
          {onCancel === undefined ? null : (
            <Button
              {...partProps("cancel", "uir-loading-overlay__cancel", classNames, slotProps)}
              variant="outline"
              tone="neutral"
              size="sm"
              onClick={onCancel}
            >
              {cancelLabel ?? t("confirmDialog.cancel")}
            </Button>
          )}
        </div>
      </div>
    ) : null;

    return (
      <div
        {...rest}
        {...partProps("root", "uir-loading-overlay", classNames, slotProps, className)}
        ref={composeRefs(root, ref)}
        style={{ ...slotProps?.root?.style, ...style }}
        aria-busy={shown}
        data-loading={shown ? "" : undefined}
      >
        <div
          {...partProps("content", "uir-loading-overlay__content", classNames, slotProps)}
          ref={content}
          data-backdrop={shown && !fullPage ? backdrop : undefined}
        >
          {children}
        </div>
        {fullPage && layer !== null ? <Portal>{layer}</Portal> : layer}
      </div>
    );
  }
);
