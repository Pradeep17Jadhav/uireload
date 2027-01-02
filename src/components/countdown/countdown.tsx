/** Countdown: the time left until a moment, or passed since one. */

import { forwardRef, Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useAnnounce } from "../../internal/use-announce";
import { useCountdown } from "../../hooks";
import {
  isRenderable,
  partProps,
  useDefaultProps,
  useLocale,
  useSafeId,
  useTranslator,
  numberFormat,
} from "../../internal";
import { ProgressRing } from "../progress-ring";
import type { CountdownProps, CountdownUnit } from "./countdown.types";
import { neededUnits, splitTime } from "./split-time";

const SINGULAR = { days: "day", hours: "hour", minutes: "minute", seconds: "second" } as const;

/** The name of a unit in a language, in the form this number needs, and the two together. */
function describe(
  locale: string | undefined,
  unit: CountdownUnit,
  display: "long" | "short" | "narrow",
  amount: number
): { name: string; whole: string } {
  const parts = numberFormat(locale, {
    style: "unit",
    unit: SINGULAR[unit],
    unitDisplay: display,
  }).formatToParts(amount);
  const names = parts.filter((part) => part.type === "unit").map((part) => part.value);
  return { name: names.join(" ").trim(), whole: parts.map((part) => part.value).join("") };
}

/**
 * The time left until something happens, counted down by the second.
 *
 * **Use when** a moment matters to what people do now: a sale that ends, a code that runs out, a quiz.
 *
 * **Use instead:** `Loader` or `ProgressRing` for how far a task is, plain text for a date far away.
 *
 * **Note:** it follows the clock of the device, so check on your server whether the time is really up. It
 * is not read out every second. Screen readers read it when asked, and are told when it ends.
 *
 * @example
 * ```tsx
 * import { Countdown } from "uireload/components/countdown";
 *
 * <Countdown
 *   variant="boxes"
 *   label="Offer ends in"
 *   to="2030-01-01T00:00:00Z"
 *   urgentBelow={3600}
 *   finishedContent="This offer has ended."
 * />;
 * ```
 */
export const Countdown = forwardRef<HTMLDivElement, CountdownProps>(
  function Countdown(inProps, ref) {
    const {
      to,
      seconds = 0,
      direction = "down",
      paused = false,
      units: unitsProp,
      variant = "clock",
      unitNames = "long",
      separator,
      label,
      labelPosition = "top",
      animated = true,
      urgentBelow,
      urgentTone = "danger",
      finishedContent,
      onFinish,
      locale: localeProp,
      tone = "neutral",
      size = "md",
      messages,
      classNames,
      slotProps,
      className,
      style,
      ...rest
    } = useDefaultProps("Countdown", inProps);
    const locale = useLocale(localeProp);
    const t = useTranslator(messages, localeProp);
    const announce = useAnnounce();
    const id = useSafeId("uir-countdown");

    const { time, finished } = useCountdown({
      to,
      seconds,
      direction,
      running: !paused,
      onFinish: () => {
        announce(typeof finishedContent === "string" ? finishedContent : t("countdown.finished"));
        onFinish?.();
      },
    });
    /* The server does not know the time of the device. A length of time it does know. */
    const known = time ?? (to === undefined ? (direction === "down" ? seconds : 0) * 1000 : null);
    const left =
      known === null
        ? 0
        : direction === "down"
          ? Math.ceil(known / 1000)
          : Math.floor(known / 1000);

    /** What it started with, for the ring. */
    const [whole, setWhole] = useState<number | null>(to === undefined ? seconds : null);
    /* A unit that was there stays, so that the row does not get shorter while it is looked at. */
    const most = useRef(0);
    const target = to === undefined ? null : new Date(to).getTime();
    useEffect(() => {
      const start = target === null ? seconds : Math.ceil((target - Date.now()) / 1000);
      most.current = 0;
      setWhole(Math.max(0, start));
    }, [seconds, target]);
    if (direction === "up" || left > most.current) most.current = left;
    const units = unitsProp ?? neededUnits(Math.max(most.current, left));
    const parts = splitTime(left, units);

    const digits = useMemo(
      () => numberFormat(locale, { minimumIntegerDigits: 2, useGrouping: false }),
      [locale]
    );
    const plain = useMemo(() => numberFormat(locale), [locale]);

    const done = finished && isRenderable(finishedContent);
    const urgent =
      direction === "down" && urgentBelow !== undefined && known !== null && left <= urgentBelow;

    const number = (text: string): ReactNode =>
      known === null
        ? /* Holds the room, and is right for no time at all. */
          [...text].map((_, index) => <span key={index}>–</span>)
        : animated
          ? [...text].map((digit, index) => (
              <span className="uir-countdown__digit" key={`${index}-${digit}`}>
                {digit}
              </span>
            ))
          : text;
    const text = (amount: number, index: number): string =>
      variant === "words" || (variant !== "boxes" && index === 0)
        ? plain.format(amount)
        : digits.format(amount);

    const between = separator ?? (variant === "boxes" || variant === "words" ? null : ":");
    const drawn = parts.map(({ unit, amount }, index) => (
      <Fragment key={unit}>
        {index > 0 && isRenderable(between) ? (
          <span {...partProps("separator", "uir-countdown__separator", classNames, slotProps)}>
            {between}
          </span>
        ) : null}
        <span {...partProps("unit", "uir-countdown__unit", classNames, slotProps)} data-unit={unit}>
          <span {...partProps("number", "uir-countdown__number", classNames, slotProps)}>
            {number(text(amount, index))}
          </span>
          {variant === "words" || variant === "boxes" ? (
            <span {...partProps("name", "uir-countdown__name", classNames, slotProps)}>
              {describe(locale, unit, unitNames, amount).name}
            </span>
          ) : null}
        </span>
      </Fragment>
    ));

    const spoken = parts
      .filter(({ amount }, index) => amount > 0 || index === parts.length - 1)
      .map(({ unit, amount }) => describe(locale, unit, "long", amount).whole)
      .join(" ");
    const hasLabel = isRenderable(label);
    const look = urgent ? urgentTone : tone;

    let shown: ReactNode = drawn;
    if (variant === "ring") {
      shown = (
        <ProgressRing
          className="uir-countdown__ring"
          value={whole === null || whole === 0 ? 0 : Math.min(left, whole)}
          max={whole === null || whole === 0 ? 1 : whole}
          tone={look}
          size={size}
        >
          <span className="uir-countdown__clock">{drawn}</span>
        </ProgressRing>
      );
    }

    return (
      <div
        {...rest}
        {...partProps("root", "uir-countdown", classNames, slotProps, className)}
        ref={ref}
        style={{ ...slotProps?.root?.style, ...style }}
        data-variant={variant}
        data-size={size}
        data-tone={look}
        data-label-position={labelPosition}
        data-urgent={urgent && !finished ? "" : undefined}
        data-finished={finished ? "" : undefined}
        data-paused={paused ? "" : undefined}
      >
        {hasLabel ? (
          <span
            {...partProps("label", "uir-countdown__label", classNames, slotProps)}
            id={`${id}-label`}
          >
            {label}
          </span>
        ) : null}
        {done ? (
          <span className="uir-countdown__finished">{finishedContent}</span>
        ) : (
          <>
            {/* The numbers in pieces read badly, so they are said once and as a sentence. */}
            <span
              {...partProps("time", "uir-countdown__time", classNames, slotProps)}
              aria-hidden="true"
            >
              {shown}
            </span>
            <span
              className="uir-visually-hidden"
              role="timer"
              {...(hasLabel
                ? { "aria-labelledby": `${id}-label` }
                : {
                    "aria-label": t(direction === "down" ? "countdown.left" : "countdown.passed"),
                  })}
            >
              {known === null ? null : spoken}
            </span>
          </>
        )}
      </div>
    );
  }
);
