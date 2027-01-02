/** ImageViewer: small pictures that open large, to zoom into and go through. */

import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useAnnounce } from "../../internal/use-announce";
import {
  composeRefs,
  glyph,
  isRenderable,
  partProps,
  Portal,
  portalDirection,
  readDirection,
  useControllableState,
  useDefaultProps,
  useDismiss,
  useFocusTrap,
  useIsomorphicLayoutEffect,
  useNodeRef,
  usePresence,
  useScrollLock,
  useTranslator,
  type Direction,
  type GlyphName,
} from "../../internal";
import { Spinner } from "../spinner";
import type { ImageViewerAction, ImageViewerProps } from "./image-viewer.types";
import { REST, useZoomPan } from "./use-zoom-pan";

const ACTIONS: readonly ImageViewerAction[] = ["zoom", "rotate", "reset", "download"];
/** Pixels an arrow key moves a picture that is zoomed. */
const NUDGE = 60;

/**
 * Pictures on the page that open large, with zoom, turning and a way through the set.
 *
 * **Use when** people look closely at pictures: products, documents, photos of a place.
 *
 * **Use instead:** `Carousel` to go through pictures on the page itself, `FileTile` for files of any kind,
 * a plain `img` where there is nothing to see larger.
 *
 * **Note:** give each picture an `alt`. Give a `thumbnail` too when the pictures are large, or the page
 * loads all of them in full.
 *
 * @example
 * ```tsx
 * import { ImageViewer } from "uireload/components/image-viewer";
 *
 * <ImageViewer
 *   label="Photos of the flat"
 *   images={[
 *     { src: "/kitchen.jpg", thumbnail: "/kitchen-small.jpg", alt: "The kitchen, with a window" },
 *     { src: "/garden.jpg", alt: "The garden from above", caption: "Shared with one neighbour" },
 *   ]}
 * />;
 * ```
 */
export const ImageViewer = forwardRef<HTMLDivElement, ImageViewerProps>(
  function ImageViewer(inProps, ref) {
    const {
      images,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      index: indexProp,
      defaultIndex = 0,
      onIndexChange,
      layout = "grid",
      size = "md",
      aspectRatio = "1",
      imageLoading = "lazy",
      maxVisible = Number.POSITIVE_INFINITY,
      actions = ACTIONS,
      prerender = false,
      extraActions,
      loop = true,
      showStrip = true,
      showCounter = true,
      maxZoom = 5,
      zoomStep = 0.5,
      wheelZoom = true,
      backdrop = "dark",
      closeOnBackdropPress = true,
      label,
      messages,
      classNames,
      slotProps,
      className,
      style,
      ...rest
    } = useDefaultProps("ImageViewer", inProps);
    const t = useTranslator(messages);
    const announce = useAnnounce();
    const name = label ?? t("imageViewer.label");

    const [wanted, setOpen] = useControllableState<boolean>({
      value: openProp,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });
    const [indexValue, setIndex] = useControllableState<number>({
      value: indexProp,
      defaultValue: defaultIndex,
      onChange: onIndexChange,
    });
    const count = images.length;
    const open = wanted && count > 0;
    const index = Math.min(Math.max(0, indexValue), Math.max(0, count - 1));
    const image = images[index];

    const root = useRef<HTMLDivElement | null>(null);
    const [viewer, attachViewer] = useNodeRef<HTMLDivElement>();
    const [stage, attachStage] = useNodeRef<HTMLDivElement>();
    const picture = useRef<HTMLImageElement | null>(null);
    const strip = useRef<HTMLDivElement | null>(null);
    const { present, closing } = usePresence(open, [viewer]);
    const [direction, setDirection] = useState<Direction | undefined>(undefined);
    useIsomorphicLayoutEffect(() => {
      if (viewer.current !== null) setDirection(portalDirection(root.current, viewer.current));
    }, [viewer]);

    /** Which way the last step went, for the picture to come in from that side. */
    const [side, setSide] = useState<"next" | "previous" | "none">("none");
    const [states, setStates] = useState<Record<string, "loaded" | "error">>({});
    const state = image === undefined ? undefined : states[image.src];

    const hasPrevious = count > 1 && (loop || index > 0);
    const hasNext = count > 1 && (loop || index < count - 1);
    const go = (to: number, towards: "next" | "previous"): void => {
      const target = loop ? (to + count) % count : to;
      if (target < 0 || target >= count || target === index) return;
      setSide(towards);
      setIndex(target);
      announce(
        `${t("imageViewer.position", { index: target + 1, total: count })}. ${images[target]?.alt ?? ""}`
      );
    };
    const zoom = useZoomPan({
      stage,
      image: picture,
      maxZoom,
      wheel: wheelZoom && actions.includes("zoom"),
      pinch: actions.includes("zoom"),
      onSwipe: (towards) => {
        const ahead = readDirection(viewer.current) === "rtl" ? 1 : -1;
        if (towards === ahead) go(index + 1, "next");
        else go(index - 1, "previous");
      },
    });
    const { view, reset } = zoom;
    /* Each picture starts whole and upright. */
    useEffect(reset, [index, open, reset]);

    const close = (): void => setOpen(false);
    useScrollLock(open);
    useFocusTrap({ active: open, containerRef: viewer, initialFocus: viewer });
    useDismiss({
      active: open,
      containerRef: viewer,
      modal: true,
      outsidePress: false,
      onDismiss: close,
    });

    /* The ones beside it are ready before they are asked for. */
    const after = images[(index + 1) % count]?.src;
    const before = images[(index - 1 + count) % count]?.src;
    useEffect(() => {
      if (!open || count < 2) return;
      for (const src of [after, before]) if (src !== undefined) new Image().src = src;
    }, [after, before, count, open]);
    useEffect(() => {
      if (!open) return;
      strip.current
        ?.querySelector("[data-current]")
        ?.scrollIntoView?.({ block: "nearest", inline: "center", behavior: "smooth" });
    }, [index, open]);

    const zoomable = actions.includes("zoom");
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const rtl = readDirection(event.currentTarget) === "rtl";
      const zoomed = view.zoom > 1;
      switch (event.key) {
        case "ArrowLeft":
        case "ArrowRight": {
          const right = event.key === "ArrowRight";
          if (zoomed) zoom.move(right ? -NUDGE : NUDGE, 0);
          else if (right !== rtl) go(index + 1, "next");
          else go(index - 1, "previous");
          break;
        }
        case "ArrowUp":
        case "ArrowDown":
          if (!zoomed) return;
          zoom.move(0, event.key === "ArrowUp" ? NUDGE : -NUDGE);
          break;
        case "Home":
          go(0, "previous");
          break;
        case "End":
          go(count - 1, "next");
          break;
        case "+":
        case "=":
          if (zoomable) zoom.zoomTo((now) => now + zoomStep);
          break;
        case "-":
          if (zoomable) zoom.zoomTo((now) => now - zoomStep);
          break;
        case "0":
          reset();
          break;
        default:
          return;
      }
      event.preventDefault();
    };

    const download = (): void => {
      if (image === undefined) return;
      const link = document.createElement("a");
      link.href = image.src;
      link.download = image.downloadName ?? "";
      link.rel = "noopener";
      /* A picture of another site is opened, because browsers do not save those. */
      link.target = "_blank";
      link.click();
    };

    const button = (
      key: string,
      icon: GlyphName,
      text: string,
      onClick: () => void,
      disabled = false
    ): ReactNode => (
      <button
        key={key}
        type="button"
        className="uir-image-viewer__button"
        aria-label={text}
        title={text}
        aria-disabled={disabled || undefined}
        onClick={() => {
          if (!disabled) onClick();
        }}
      >
        {glyph(icon)}
      </button>
    );
    const changed =
      view.zoom !== REST.zoom ||
      view.flipped ||
      view.turns % 4 !== 0 ||
      view.x !== 0 ||
      view.y !== 0;
    const drawn: Record<ImageViewerAction, () => ReactNode> = {
      zoom: () => [
        button(
          "out",
          "zoom-out",
          t("imageViewer.zoomOut"),
          () => zoom.zoomTo((now) => now - zoomStep),
          view.zoom <= 1
        ),
        button(
          "in",
          "zoom-in",
          t("imageViewer.zoomIn"),
          () => zoom.zoomTo((now) => now + zoomStep),
          view.zoom >= maxZoom
        ),
      ],
      rotate: () => button("rotate", "rotate", t("imageViewer.rotate"), zoom.turn),
      flip: () => button("flip", "flip", t("imageViewer.flip"), zoom.flip),
      reset: () => button("reset", "retry", t("imageViewer.reset"), reset, !changed),
      download: () => button("download", "download", t("common.download"), download),
    };

    const shown = layout === "none" ? [] : images.slice(0, Math.max(1, maxVisible));
    const hidden = count - shown.length;
    const fail = (src: string): void => setStates((now) => ({ ...now, [src]: "error" }));
    const pictureName = (at: number): string =>
      images[at]?.alt === undefined || images[at].alt === ""
        ? t("imageViewer.picture", { index: at + 1 })
        : images[at].alt;
    const transform = useMemo(
      () =>
        `translate(${view.x + zoom.pull}px, ${view.y}px) scale(${view.zoom}) ` +
        `rotate(${view.turns * 90}deg) scaleX(${view.flipped ? -1 : 1})`,
      [view, zoom.pull]
    );

    return (
      <>
        <div
          role={layout === "none" ? undefined : "group"}
          aria-label={layout === "none" ? undefined : name}
          {...rest}
          {...partProps("root", "uir-image-viewer", classNames, slotProps, className)}
          ref={composeRefs(root, ref)}
          style={
            {
              "--uir-image-viewer-ratio": aspectRatio,
              ...slotProps?.root?.style,
              ...style,
            } as CSSProperties
          }
          data-layout={layout}
          data-size={size}
        >
          {shown.map((one, at) => {
            const isMore = hidden > 0 && at === shown.length - 1;
            return (
              <button
                {...partProps("thumbnail", "uir-image-viewer__thumbnail", classNames, slotProps)}
                key={`${at}-${one.src}`}
                type="button"
                aria-haspopup="dialog"
                aria-label={
                  t("imageViewer.open", { name: pictureName(at) }) +
                  (isMore ? `, ${t("multiCombobox.more", { count: hidden })}` : "")
                }
                onClick={() => {
                  setSide("none");
                  setIndex(at);
                  setOpen(true);
                }}
              >
                {states[one.thumbnail ?? one.src] === "error" ? (
                  <span className="uir-image-viewer__missing" aria-hidden="true">
                    {pictureName(at)}
                  </span>
                ) : (
                  <img
                    loading={imageLoading}
                    src={one.thumbnail ?? one.src}
                    /* The button has the name. This is for a search engine, which reads the picture's own. */
                    alt={one.alt}
                    draggable={false}
                    onError={() => fail(one.thumbnail ?? one.src)}
                  />
                )}
                {isMore ? (
                  <span
                    {...partProps("more", "uir-image-viewer__more", classNames, slotProps)}
                    aria-hidden="true"
                  >
                    {`+${hidden}`}
                  </span>
                ) : (
                  <span className="uir-image-viewer__hint" aria-hidden="true">
                    {glyph("zoom-in")}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {present && image !== undefined ? (
          <Portal>
            {/* The keys work wherever the focus is inside it, like those of a slide show. */}
            <div
              {...partProps("viewer", "uir-image-viewer__viewer", classNames, slotProps)}
              ref={attachViewer}
              role="dialog"
              aria-modal="true"
              aria-label={name}
              tabIndex={-1}
              dir={direction}
              data-backdrop={backdrop}
              data-closing={closing ? "" : undefined}
              onKeyDown={handleKeyDown}
            >
              <div
                {...partProps("stage", "uir-image-viewer__stage", classNames, slotProps)}
                ref={attachStage}
                data-zoomed={view.zoom > 1 ? "" : undefined}
                data-dragging={zoom.dragging ? "" : undefined}
                {...zoom.handlers}
                onClick={(event) => {
                  if (zoom.dragged.current || event.target !== event.currentTarget) return;
                  if (closeOnBackdropPress) close();
                }}
              >
                {state === "error" ? (
                  <div
                    {...partProps("error", "uir-image-viewer__error", classNames, slotProps)}
                    role="alert"
                  >
                    {t("imageViewer.error")}
                  </div>
                ) : (
                  <>
                    {state === undefined ? (
                      <span className="uir-image-viewer__loading">
                        <Spinner size="lg" tone="neutral" label={t("common.loading")} />
                      </span>
                    ) : null}
                    <span
                      className="uir-image-viewer__slide"
                      key={index}
                      data-side={side}
                      data-loaded={state === undefined ? undefined : ""}
                    >
                      <img
                        {...partProps("image", "uir-image-viewer__image", classNames, slotProps)}
                        ref={picture}
                        src={image.src}
                        alt={image.alt}
                        draggable={false}
                        style={{ ...slotProps?.image?.style, transform }}
                        onLoad={() => setStates((now) => ({ ...now, [image.src]: "loaded" }))}
                        onError={() => fail(image.src)}
                        onDoubleClick={(event) => {
                          if (!zoomable) return;
                          const at = { x: event.clientX, y: event.clientY };
                          zoom.zoomTo(view.zoom > 1 ? 1 : Math.min(maxZoom, 2.5), at);
                        }}
                      />
                    </span>
                  </>
                )}
              </div>
              <div {...partProps("toolbar", "uir-image-viewer__toolbar", classNames, slotProps)}>
                {showCounter && count > 1 ? (
                  <span
                    {...partProps("counter", "uir-image-viewer__counter", classNames, slotProps)}
                  >
                    {t("imageViewer.position", { index: index + 1, total: count })}
                  </span>
                ) : null}
                <span className="uir-image-viewer__actions">
                  {actions.map((action) => drawn[action]())}
                  {extraActions?.(image, index)}
                  {button("close", "close", t("common.close"), close)}
                </span>
              </div>
              {count > 1 ? (
                <>
                  <button
                    {...partProps("previous", "uir-image-viewer__arrow", classNames, slotProps)}
                    type="button"
                    data-side="previous"
                    aria-label={t("imageViewer.previous")}
                    aria-disabled={hasPrevious ? undefined : true}
                    onClick={() => go(index - 1, "previous")}
                  >
                    {glyph("chevron-end")}
                  </button>
                  <button
                    {...partProps("next", "uir-image-viewer__arrow", classNames, slotProps)}
                    type="button"
                    data-side="next"
                    aria-label={t("imageViewer.next")}
                    aria-disabled={hasNext ? undefined : true}
                    onClick={() => go(index + 1, "next")}
                  >
                    {glyph("chevron-end")}
                  </button>
                </>
              ) : null}
              {isRenderable(image.caption) || (showStrip && count > 1) ? (
                <div className="uir-image-viewer__foot">
                  {isRenderable(image.caption) ? (
                    <div
                      {...partProps("caption", "uir-image-viewer__caption", classNames, slotProps)}
                    >
                      {image.caption}
                    </div>
                  ) : null}
                  {showStrip && count > 1 ? (
                    <div
                      {...partProps("strip", "uir-image-viewer__strip", classNames, slotProps)}
                      ref={strip}
                    >
                      {images.map((one, at) => (
                        <button
                          {...partProps(
                            "strip-item",
                            "uir-image-viewer__strip-item",
                            classNames,
                            slotProps
                          )}
                          key={`${at}-${one.src}`}
                          type="button"
                          /* The arrow keys go through the set, so the row is no string of tab stops. */
                          tabIndex={-1}
                          aria-label={pictureName(at)}
                          aria-current={at === index ? "true" : undefined}
                          data-current={at === index ? "" : undefined}
                          onClick={() => {
                            if (at !== index) go(at, at > index ? "next" : "previous");
                          }}
                        >
                          {states[one.thumbnail ?? one.src] === "error" ? null : (
                            <img
                              src={one.thumbnail ?? one.src}
                              alt=""
                              draggable={false}
                              onError={() => fail(one.thumbnail ?? one.src)}
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </Portal>
        ) : null}
        {prerender && !present ? (
          <div hidden>
            {images.map((one, at) =>
              at < shown.length && !isRenderable(one.caption) ? null : (
                <figure key={`${at}-${one.src}`}>
                  <img loading="lazy" src={one.src} alt={one.alt} />
                  {isRenderable(one.caption) ? <figcaption>{one.caption}</figcaption> : null}
                </figure>
              )
            )}
          </div>
        ) : null}
      </>
    );
  }
);
