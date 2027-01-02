/**
 * Carousel: slides in a row, one or a few at a time.
 *
 * The browser scrolls it, with snap points, so swiping feels as it does anywhere else and needs no code. The
 * component only reads where the scroll ended, and scrolls for the buttons.
 */

import {
  Children,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { activeElementOf, documentOf } from "../../internal/dom";
import {
  composeRefs,
  cssLength,
  cx,
  glyph,
  readDirection,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useMediaQuery,
  useSafeId,
} from "../../internal";
import type { CarouselProps } from "./carousel.types";

/** How long after the last scroll event the row has come to rest, in milliseconds. */
const SETTLED = 120;

/**
 * Slides that people swipe or step through.
 *
 * **Use when** pictures or cards belong together and the first ones matter most.
 *
 * **Use instead:** `Grid` when everything should be seen, `TabBar` when people look for one of them.
 *
 * **Note:** many people never go past the first slide. Do not put something there that they need.
 *
 * @example
 * ```tsx
 * import { Carousel } from "uireload/components/carousel";
 *
 * <Carousel label="Photos of the room">
 *   <img src="/bed.jpg" alt="A double bed by the window" />
 *   <img src="/bath.jpg" alt="A bathroom with a tub" />
 *   <img src="/view.jpg" alt="The river from the balcony" />
 * </Carousel>;
 * ```
 */
export const Carousel = forwardRef<HTMLElement, CarouselProps>(function Carousel(inProps, ref) {
  const {
    children,
    label,
    index: indexProp,
    defaultIndex = 0,
    onIndexChange,
    slidesPerView = 1,
    minSlideWidth,
    slidesPerMove = 1,
    loop = false,
    autoPlay,
    arrows = "inside",
    dots = true,
    indicator = "dots",
    gap,
    messages,
    className,
    classNames,
    style,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...rest
  } = useDefaultProps("Carousel", inProps);
  const t = useTranslator(messages);
  const viewportId = useSafeId("uir-carousel");
  const rootRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");

  const slides = Children.toArray(children);
  const count = slides.length;

  /* How many whole slides fit. A guess from the props until it is measured. */
  const [measured, setMeasured] = useState<number | null>(null);
  const fits = Math.max(1, Math.min(measured ?? Math.floor(slidesPerView), Math.max(1, count)));
  const last = Math.max(0, count - fits);

  const [requested, setIndex] = useControllableState<number>({
    value: indexProp,
    defaultValue: defaultIndex,
    onChange: onIndexChange,
  });
  const index = Math.min(Math.max(0, requested), last);
  /** Goes up when the row comes to rest, so that a position which was turned down is scrolled back to. */
  const [rests, setRests] = useState(0);
  /** Set by the buttons. A change nobody asked for is not announced. */
  const [announce, setAnnounce] = useState(false);

  const slideNodes = (): HTMLElement[] =>
    Array.from(viewportRef.current?.children ?? []) as HTMLElement[];
  /** How far the row must scroll to bring a slide to the start. Negative is back, in either direction. */
  const distanceTo = useCallback((slide: HTMLElement): number => {
    const viewport = viewportRef.current;
    if (viewport === null) return 0;
    const box = viewport.getBoundingClientRect();
    const at = slide.getBoundingClientRect();
    return readDirection(viewport) === "rtl" ? at.right - box.right : at.left - box.left;
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (viewport === null || typeof ResizeObserver === "undefined") return;
    const measure = (): void => {
      const [first, second] = slideNodes();
      const slide = first?.getBoundingClientRect().width ?? 0;
      if (first === undefined || slide === 0) return;
      const pitch = second === undefined ? slide : Math.abs(distanceTo(second) - distanceTo(first));
      const between = pitch - slide;
      setMeasured(Math.max(1, Math.floor((viewport.clientWidth + between + 1) / pitch)));
      /* The slides have moved under the row. */
      setRests((now) => now + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [count, distanceTo, minSlideWidth, slidesPerView]);

  const placed = useRef(false);
  useEffect(() => {
    const slide = slideNodes()[index];
    if (slide === undefined) return;
    const distance = distanceTo(slide);
    if (Math.abs(distance) > 1) {
      const jump = reduced || !placed.current;
      viewportRef.current?.scrollBy?.({ left: distance, behavior: jump ? "instant" : "smooth" });
    }
    placed.current = true;
  }, [distanceTo, index, reduced, rests]);

  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(settle.current), []);
  const handleScroll = (): void => {
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const viewport = viewportRef.current;
      if (viewport === null) return;
      const distances = slideNodes().map((slide) => Math.abs(distanceTo(slide)));
      let nearest = 0;
      distances.forEach((distance, at) => {
        if (distance < (distances[nearest] ?? 0) - 1) nearest = at;
      });
      /* At the end of the row the last slides cannot come to the start. */
      const end = viewport.scrollWidth - viewport.clientWidth;
      if (end > 0 && Math.abs(viewport.scrollLeft) >= end - 1) nearest = last;
      nearest = Math.min(nearest, last);
      if (nearest !== index) setIndex(nearest);
      setRests((now) => now + 1);
    }, SETTLED);
  };

  const move = useCallback(
    (by: 1 | -1): void => {
      const target = index + by * Math.max(1, slidesPerMove);
      if (target > last) setIndex(index < last ? last : loop ? 0 : last);
      else if (target < 0) setIndex(index > 0 ? 0 : loop ? last : 0);
      else setIndex(target);
    },
    [index, last, loop, setIndex, slidesPerMove]
  );
  const step = (by: 1 | -1): void => {
    setAnnounce(true);
    move(by);
  };

  /* It stops for anyone who is looking at it closely: a pointer over it, focus in it, or a hidden page. */
  const [stopped, setStopped] = useState(false);
  const [held, setHeld] = useState(false);
  const plays = autoPlay !== undefined && autoPlay > 0 && last > 0;
  const playing = plays && !stopped && !held && !reduced && (loop || index < last);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      if (documentOf(rootRef.current).visibilityState === "hidden") return;
      setAnnounce(false);
      move(1);
    }, autoPlay);
    return () => clearInterval(timer);
  }, [autoPlay, move, playing]);

  const arrow = (by: 1 | -1) => {
    const back = by === -1;
    const ended = !loop && (back ? index === 0 : index === last);
    return (
      <button
        type="button"
        aria-label={t(back ? "carousel.previous" : "carousel.next")}
        aria-controls={viewportId}
        /* Not `disabled`: focus would be lost on the last press. */
        aria-disabled={ended || undefined}
        className={cx(
          "uir-carousel__arrow",
          back ? "uir-carousel__previous" : "uir-carousel__next",
          back ? classNames?.previous : classNames?.next
        )}
        onClick={() => {
          if (!ended) step(by);
        }}
      >
        {glyph("chevron-end")}
      </button>
    );
  };
  const hasArrows = arrows !== "none" && last > 0;

  return (
    <section
      aria-label={label}
      aria-roledescription={t("carousel.role")}
      {...rest}
      ref={composeRefs(rootRef, ref)}
      className={cx("uir-carousel", classNames?.root, className)}
      style={
        {
          "--uir-carousel-per-view": slidesPerView,
          "--uir-carousel-min-slide": cssLength(minSlideWidth),
          "--uir-carousel-gap": cssLength(gap),
          ...style,
        } as CSSProperties
      }
      data-arrows={arrows}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType !== "touch") setHeld(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setHeld(rootRef.current?.contains(activeElementOf(rootRef.current)) === true);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        setHeld(true);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget)) setHeld(false);
      }}
    >
      <div className={cx("uir-carousel__frame", classNames?.frame)}>
        {hasArrows ? arrow(-1) : null}
        <div
          ref={viewportRef}
          id={viewportId}
          role="group"
          aria-label={t("carousel.slides")}
          /* A box that scrolls has to be reachable with the keyboard. */
          tabIndex={last > 0 ? 0 : undefined}
          className={cx("uir-carousel__viewport", classNames?.viewport)}
          onScroll={handleScroll}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            const rtl = readDirection(event.currentTarget) === "rtl";
            if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) step(1);
            else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) step(-1);
            else return;
            event.preventDefault();
          }}
        >
          {slides.map((slide, at) => {
            const shown = at >= index && at < index + Math.ceil(Math.max(fits, slidesPerView));
            return (
              <div
                key={isValidElement(slide) ? slide.key : at}
                role="group"
                aria-roledescription={t("carousel.slideRole")}
                aria-label={t("carousel.position", { current: at + 1, total: count })}
                /* Set by hand, because React 18 and 19 spell `inert` differently. */
                ref={(node) => {
                  node?.toggleAttribute("inert", !shown);
                }}
                className={cx("uir-carousel__slide", classNames?.slide)}
                data-shown={shown ? "" : undefined}
              >
                {slide}
              </div>
            );
          })}
        </div>
        {hasArrows ? arrow(1) : null}
      </div>
      {last > 0 && (dots || plays) ? (
        <div className={cx("uir-carousel__controls", classNames?.controls)}>
          {plays && !reduced ? (
            <button
              type="button"
              aria-label={t(stopped ? "carousel.play" : "carousel.pause")}
              className={cx("uir-carousel__play", classNames?.play)}
              onClick={() => setStopped(!stopped)}
            >
              {glyph(stopped ? "play" : "pause")}
            </button>
          ) : null}
          {dots && indicator === "count" ? (
            <span className={cx("uir-carousel__count", classNames?.count)} aria-hidden="true">
              {t("carousel.position", { current: index + 1, total: last + 1 })}
            </span>
          ) : null}
          {dots && indicator !== "count" ? (
            <div
              className={cx("uir-carousel__dots", classNames?.dots)}
              data-indicator={indicator === "bars" ? "bars" : undefined}
            >
              {Array.from({ length: last + 1 }, (_, at) => (
                <button
                  key={at}
                  type="button"
                  aria-label={t("carousel.goTo", { position: at + 1 })}
                  aria-current={at === index ? "true" : undefined}
                  className={cx("uir-carousel__dot", classNames?.dot)}
                  onClick={() => {
                    setAnnounce(true);
                    if (at !== index) setIndex(at);
                  }}
                />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
      <span role="status" className="uir-visually-hidden">
        {announce ? t("carousel.position", { current: index + 1, total: count }) : null}
      </span>
    </section>
  );
});
