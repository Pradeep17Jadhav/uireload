/** Tour: shows people around, one part of the page after the other. */

import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { useSurfaceDocument } from "../../internal/surface";
import {
  activeElementOf,
  documentOf,
  focusedElement,
  isElement,
  isFocusable,
  rootOf,
} from "../../internal/dom";
import { useAnnounce } from "../../internal/use-announce";
import {
  composeRefs,
  computeOverlayPosition,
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
  useRepositionOnChange,
  useSafeId,
  useTranslator,
  useWhileOpen,
  type Direction,
} from "../../internal";
import { Button } from "../button";
import { Text } from "../text";
import type { TourProps, TourSkipReason, TourStep } from "./tour.types";

/** How often, and how many times, a target that is not on the page yet is looked for. */
const LOOK_EVERY = 100;
const LOOK_TIMES = 50;

function findTarget(target: TourStep["target"], card: Element): Element | null {
  /* Around the card first, which is the shadow root of an app that is in one. */
  if (typeof target === "string")
    return rootOf(card).querySelector(target) ?? documentOf(card).querySelector(target);
  if (typeof target === "function") return target() ?? null;
  if (target !== null && target !== undefined && "current" in target) return target.current;
  return target ?? null;
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Place {
  /** The lit part. A point in the middle when there is no target. */
  light: Box;
  card: {
    x: number;
    y: number;
    side: "top" | "bottom" | "start" | "end" | "center";
    arrow: number;
  };
}

const same = (a: Place | null, b: Place): boolean =>
  a !== null && JSON.stringify(a) === JSON.stringify(b);

/**
 * A guided tour: it lights up one part of the page after another and says what it is for.
 *
 * **Use when** people see a page for the first time, or something on it is new.
 *
 * **Use instead:** `Popover` or `Tooltip` for one hint, `Stepper` for the steps of a task, `EmptyState` for
 * what to do first on an empty page.
 *
 * **Note:** three to five steps are enough. Remember that someone has seen it, for example with
 * `useStoredState`, and offer a way to see it again.
 *
 * @example
 * ```tsx
 * import { useRef, useState } from "react";
 * import { Button } from "uireload/components/button";
 * import { Tour } from "uireload/components/tour";
 *
 * function Page() {
 *   const [open, setOpen] = useState(true);
 *   const create = useRef<HTMLButtonElement>(null);
 *   return (
 *     <>
 *       <Button ref={create}>New project</Button>
 *       <Tour
 *         open={open}
 *         onOpenChange={setOpen}
 *         steps={[
 *           { title: "Welcome", content: "Let us show you around." },
 *           { target: create, title: "Start here", content: "Your projects live in one place." },
 *         ]}
 *       />
 *     </>
 *   );
 * }
 * ```
 */
export const Tour = forwardRef<HTMLDivElement, TourProps>(function Tour(inProps, ref) {
  const {
    steps,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    step: stepProp,
    defaultStep = 0,
    onStepChange,
    onFinish,
    onSkip,
    skippable = true,
    closeOnMaskPress = false,
    mask: maskProp = true,
    interactive: interactiveProp = false,
    placement: placementProp = "bottom",
    spotlightPadding = 8,
    indicator = "dots",
    arrow = true,
    variant = "plain",
    arrowKeys = true,
    tone = "primary",
    size = "md",
    messages,
    classNames,
    slotProps,
    className,
    style,
    onKeyDown,
    ...rest
  } = useDefaultProps("Tour", inProps);
  const t = useTranslator(messages);
  const announce = useAnnounce();
  const id = useSafeId("uir-tour");

  const [wanted, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const open = wanted && steps.length > 0;
  const [stepValue, setStep] = useControllableState<number>({
    value: stepProp,
    defaultValue: defaultStep,
    onChange: onStepChange,
  });
  /* The one it closes on stays until it is gone, although the next opening starts over. */
  const index = useWhileOpen(open, Math.min(Math.max(0, stepValue), Math.max(0, steps.length - 1)));
  const step = useWhileOpen<TourStep | undefined>(open, steps[index]);
  const isLast = index === steps.length - 1;
  const mask = step?.mask ?? maskProp;
  const interactive = step?.interactive ?? interactiveProp;
  const placement = step?.placement ?? placementProp;
  const padding = step?.spotlightPadding ?? spotlightPadding;

  const [card, attachCard] = useNodeRef<HTMLDivElement>();
  const cardRef = useMemo(() => composeRefs(attachCard, ref), [attachCard, ref]);
  const root = useRef<HTMLDivElement | null>(null);
  const body = useRef<HTMLDivElement | null>(null);
  const target = useRef<Element | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  /** The card and the light glide from step to step, and stick to their target while the page scrolls. */
  const [gliding, setGliding] = useState(false);
  const [direction, setDirection] = useState<Direction | undefined>(undefined);
  const { present, closing } = usePresence(open, [root]);

  /* ---- Where the card is -------------------------------------------------- */

  const measure = useCallback((): void => {
    const surface = card.current;
    if (surface === null) return;
    const view = surface.ownerDocument.defaultView ?? window;
    const [width, height] = [view.innerWidth, view.innerHeight];
    const node = target.current?.isConnected === true ? target.current : null;
    const cardSize = { surfaceWidth: surface.offsetWidth, surfaceHeight: surface.offsetHeight };
    let next: Place;
    if (node === null) {
      next = {
        light: { x: width / 2, y: height / 2, width: 0, height: 0 },
        card: {
          x: Math.max(0, (width - cardSize.surfaceWidth) / 2),
          y: Math.max(0, (height - cardSize.surfaceHeight) / 2),
          side: "center",
          arrow: 50,
        },
      };
    } else {
      const rect = node.getBoundingClientRect();
      const light = {
        x: rect.left - padding,
        y: rect.top - padding,
        width: rect.width + padding * 2,
        height: rect.height + padding * 2,
      };
      if (placement === "center") {
        next = {
          light,
          card: {
            x: Math.max(0, (width - cardSize.surfaceWidth) / 2),
            y: Math.max(0, (height - cardSize.surfaceHeight) / 2),
            side: "center",
            arrow: 50,
          },
        };
      } else {
        const found = computeOverlayPosition({
          anchorRect: {
            left: light.x,
            top: light.y,
            right: light.x + light.width,
            bottom: light.y + light.height,
            width: light.width,
            height: light.height,
          },
          ...cardSize,
          viewportWidth: width,
          viewportHeight: height,
          placement,
          offset: 12,
          viewportPadding: 12,
          align: "center",
          direction: readDirection(node),
        });
        next = {
          light,
          card: {
            x: found.left,
            y: found.top,
            side: found.placement,
            arrow: found.arrowStartPercent,
          },
        };
      }
      setDirection(root.current === null ? undefined : portalDirection(node, root.current));
    }
    setPlace((now) => (same(now, next) ? now : next));
  }, [card, padding, placement]);

  const targetOf = useRef(step?.target);
  targetOf.current = step?.target;
  const onEnter = useRef(step?.onEnter);
  onEnter.current = step?.onEnter;

  /* A step begins: find its target, bring it into view and go there. */
  useIsomorphicLayoutEffect(() => {
    const surface = card.current;
    if (!open || surface === null) return;
    onEnter.current?.();
    let looked = 0;
    let timer: ReturnType<typeof setInterval> | undefined;
    const look = (): boolean => {
      const node = findTarget(targetOf.current, surface);
      target.current = node;
      if (node !== null) {
        const rect = node.getBoundingClientRect();
        const view = node.ownerDocument.defaultView ?? window;
        const inView =
          rect.top >= 0 &&
          rect.left >= 0 &&
          rect.bottom <= view.innerHeight &&
          rect.right <= view.innerWidth;
        /* At once and not smoothly, or the card would run after a target that is still on its way. */
        if (!inView) node.scrollIntoView?.({ block: "center", inline: "nearest" });
      }
      setGliding(true);
      measure();
      return node !== null || targetOf.current === undefined;
    };
    if (!look()) {
      timer = setInterval(() => {
        looked += 1;
        if (look() || looked >= LOOK_TIMES) clearInterval(timer);
      }, LOOK_EVERY);
    }
    return () => clearInterval(timer);
  }, [card, index, open]);
  useIsomorphicLayoutEffect(measure, [measure]);

  useRepositionOnChange([card, target], open, () => {
    const node = target.current;
    const before = place?.light;
    if (node !== null && before !== undefined) {
      const rect = node.getBoundingClientRect();
      const moved =
        Math.abs(rect.left - padding - before.x) > 1 || Math.abs(rect.top - padding - before.y) > 1;
      if (moved) setGliding(false);
    }
    measure();
  });

  /* ---- Focus and speech ---------------------------------------------------- */

  const next = useRef<HTMLButtonElement | null>(null);
  const opener = useRef<Element | null>(null);
  const surfaceDocument = useSurfaceDocument();
  const surfaceDocumentRef = useRef(surfaceDocument);
  surfaceDocumentRef.current = surfaceDocument;
  useIsomorphicLayoutEffect(() => {
    if (open) opener.current = focusedElement(surfaceDocumentRef.current());
  }, [open]);
  useEffect(() => {
    if (!open) return;
    return () => {
      const before = opener.current;
      if (isFocusable(before) && before.isConnected) before.focus({ preventScroll: true });
    };
  }, [open]);
  useFocusTrap({
    active: open && !interactive,
    containerRef: card,
    initialFocus: next,
    restoreFocus: false,
  });
  useDismiss({
    active: open,
    containerRef: card,
    modal: !interactive,
    escape: skippable,
    outsidePress: false,
    onDismiss: () => leave("escape"),
  });

  const progress = t("tour.progress", { step: index + 1, total: steps.length });
  const first = useRef(true);
  useEffect(() => {
    const surface = card.current;
    if (!open || surface === null) {
      first.current = true;
      return;
    }
    /* A button that was pressed may not be there on the next step. */
    if (!surface.contains(activeElementOf(surface))) {
      (next.current ?? surface).focus({ preventScroll: true });
    }
    /* The first step is read with the dialog. */
    if (first.current) first.current = false;
    else announce(`${progress}. ${body.current?.textContent ?? ""}`);
  }, [announce, card, index, open, progress]);

  /* ---- Going on ------------------------------------------------------------- */

  const go = (to: number): void => {
    if (to >= 0 && to < steps.length) setStep(to);
  };
  const end = (): void => {
    setOpen(false);
    /* It starts over when it is opened again. */
    setStep(0);
  };
  function leave(reason: TourSkipReason): void {
    onSkip?.(reason, index);
    end();
  }
  const forward = (): void => {
    if (!isLast) {
      go(index + 1);
      return;
    }
    onFinish?.();
    end();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    onKeyDown?.(event);
    if (!arrowKeys || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    /* In a field they move the caret. */
    const field = "input, textarea, select, [contenteditable]";
    if (isElement(event.target) && event.target.closest(field) !== null) return;
    event.preventDefault();
    const ahead = readDirection(event.currentTarget) === "rtl" ? "ArrowLeft" : "ArrowRight";
    if (event.key === ahead) {
      if (!isLast) go(index + 1);
    } else {
      go(index - 1);
    }
  };

  if (!present || step === undefined) return null;

  const light = place?.light;
  const hasTarget = light !== undefined && light.width > 0;
  /* A hole in what catches presses, so that the target can be used. */
  const hole =
    interactive && hasTarget
      ? `path(evenodd, "M0 0H99999V99999H0ZM${light.x} ${light.y}h${light.width}v${light.height}h${-light.width}Z")`
      : undefined;
  const hasContent = isRenderable(step.content);

  return (
    <Portal>
      <div
        {...partProps("root", "uir-tour", classNames, slotProps)}
        ref={root}
        dir={direction}
        data-tone={tone}
        data-gliding={gliding ? "" : undefined}
        data-closing={closing ? "" : undefined}
        data-unplaced={place === null ? "" : undefined}
      >
        {mask || !interactive ? (
          <div
            {...partProps("mask", "uir-tour__mask", classNames, slotProps)}
            style={{ ...slotProps?.mask?.style, clipPath: hole }}
            aria-hidden="true"
            onClick={() => {
              if (closeOnMaskPress && skippable) leave("mask-press");
            }}
          />
        ) : null}
        {light === undefined ? null : (
          <div
            {...partProps("spotlight", "uir-tour__spotlight", classNames, slotProps)}
            style={{
              ...slotProps?.spotlight?.style,
              translate: `${light.x}px ${light.y}px`,
              width: light.width,
              height: light.height,
            }}
            data-mask={mask ? "" : undefined}
            data-empty={hasTarget ? undefined : ""}
            aria-hidden="true"
          />
        )}
        <div
          {...rest}
          {...partProps("card", "uir-tour__card", classNames, slotProps, className)}
          ref={cardRef}
          style={{
            ...slotProps?.card?.style,
            ...style,
            translate: place === null ? undefined : `${place.card.x}px ${place.card.y}px`,
          }}
          role="dialog"
          aria-modal={interactive ? undefined : true}
          aria-labelledby={`${id}-title`}
          aria-describedby={hasContent ? `${id}-content` : undefined}
          tabIndex={-1}
          data-size={size}
          data-variant={variant}
          data-placement={place?.card.side}
          onKeyDown={handleKeyDown}
        >
          {arrow && hasTarget && place !== null && place.card.side !== "center" ? (
            <span
              {...partProps("arrow", "uir-tour__arrow", classNames, slotProps)}
              style={
                {
                  ...slotProps?.arrow?.style,
                  "--_at": `${place.card.arrow}%`,
                } as CSSProperties
              }
              aria-hidden="true"
            />
          ) : null}
          {isRenderable(step.media) ? (
            <div {...partProps("media", "uir-tour__media", classNames, slotProps)}>
              {step.media}
            </div>
          ) : null}
          {/* Keyed, so that each step comes in anew while the card around it glides. */}
          <div
            {...partProps("body", "uir-tour__body", classNames, slotProps)}
            ref={body}
            key={index}
          >
            <Text
              {...partProps("title", "uir-tour__title", classNames, slotProps)}
              as="h2"
              variant="h5"
              id={`${id}-title`}
            >
              {step.title}
            </Text>
            {hasContent ? (
              <div
                {...partProps("content", "uir-tour__content", classNames, slotProps)}
                id={`${id}-content`}
              >
                {step.content}
              </div>
            ) : null}
          </div>
          <div {...partProps("footer", "uir-tour__footer", classNames, slotProps)}>
            {steps.length > 1 && indicator !== "none" ? (
              <div
                {...partProps("indicator", "uir-tour__indicator", classNames, slotProps)}
                data-kind={indicator}
              >
                <span className={indicator === "text" ? undefined : "uir-visually-hidden"}>
                  {progress}
                </span>
                {indicator === "dots"
                  ? steps.map((_, at) => (
                      <span
                        className="uir-tour__dot"
                        data-current={at === index ? "" : undefined}
                        key={at}
                        aria-hidden="true"
                      />
                    ))
                  : null}
                {indicator === "bar" ? (
                  <span className="uir-tour__bar" aria-hidden="true">
                    <span style={{ scale: `${(index + 1) / steps.length} 1` }} />
                  </span>
                ) : null}
              </div>
            ) : null}
            <div {...partProps("actions", "uir-tour__actions", classNames, slotProps)}>
              {step.actions}
              {skippable && !isLast ? (
                <Button
                  {...partProps("skip", "uir-tour__skip", classNames, slotProps)}
                  variant="ghost"
                  tone="neutral"
                  size="sm"
                  onClick={() => leave("skip")}
                >
                  {t("tour.skip")}
                </Button>
              ) : null}
              {index > 0 ? (
                <Button
                  {...partProps("back", "uir-tour__back", classNames, slotProps)}
                  variant="outline"
                  tone="neutral"
                  size="sm"
                  onClick={() => go(index - 1)}
                >
                  {t("tour.back")}
                </Button>
              ) : null}
              <Button
                {...partProps("next", "uir-tour__next", classNames, slotProps)}
                ref={next}
                variant="solid"
                tone={tone}
                size="sm"
                onClick={forward}
              >
                {step.nextLabel ?? t(isLast ? "tour.finish" : "tour.next")}
              </Button>
            </div>
          </div>
          {skippable ? (
            <button
              {...partProps("close", "uir-tour__close", classNames, slotProps)}
              type="button"
              aria-label={t("common.close")}
              onClick={() => leave("close")}
            >
              {glyph("close")}
            </button>
          ) : null}
        </div>
      </div>
    </Portal>
  );
});
