/** The drawing behind `LineChart` and `BarChart`: values on one axis, labels on the other. */

import { useMemo, useRef, type ReactNode } from "react";
import type { Tone } from "../foundations";
import {
  ChartFrame,
  ChartLegend,
  inkOf,
  numberWriter,
  textRoom,
  useActive,
  useHiddenSeries,
  usePlotSize,
  type AxisLabel,
  type ChartClasses,
  type Ink,
  type TooltipContent,
} from "./chart-frame";
import { formatNumber } from "./intl";
import {
  dateWriter,
  fitScale,
  labelsThatFit,
  nearestIndex,
  thinRun,
  type Scale,
  isKnown,
} from "./chart-scale";
import { ChartTable } from "./chart-table";
import type { CartesianChartProps, ChartNumberPlace, ChartSeries } from "./chart-types";
import { cx } from "./classnames";
import { linePath, runsOf, type Place } from "./line-path";
import { useLocale, useTranslator } from "./translate";

export interface CartesianSeries extends ChartSeries {
  type: "line" | "area" | "bar";
  curve?: "smooth" | "straight" | "step" | undefined;
  dashed?: boolean | undefined;
  /** The colour of bars below 0. */
  negativeTone?: Tone | undefined;
}

interface CartesianProps extends Omit<CartesianChartProps, "ref"> {
  labels: readonly (string | number | Date)[];
  series: readonly CartesianSeries[];
  /** `category` gives each label a slot of its own, `value` places numbers and dates by what they are. */
  placing: "category" | "value";
  isHorizontal?: boolean;
  isStacked?: boolean;
  /** Whether the scale has 0 on it. */
  zero: boolean;
  dots?: "none" | "last" | "all";
  gap?: number;
  maxBarSize?: number;
  classNames: ChartClasses;
}

interface Bar {
  key: string;
  index: number;
  ink: Ink;
  /** The share of the length of the label axis, and of the value axis. */
  at: number;
  size: number;
  from: number;
  to: number;
  /** Whether nothing is stacked on it, so that its end is round. */
  isEnd: boolean;
  isNegative: boolean;
}

/** An area between two lines, or between a line and the bottom. */
function areaPath(
  top: readonly Place[],
  bottom: readonly Place[] | number,
  curve: "smooth" | "straight" | "step"
): string {
  const line = linePath(top, curve);
  if (typeof bottom === "number") {
    return `${line}V${bottom}H${top[0]?.x ?? 0}Z`;
  }
  return `${line}${linePath([...bottom].reverse(), curve).replace("M", "L")}Z`;
}

export function CartesianChart(props: CartesianProps) {
  const {
    labels,
    series,
    label,
    placing,
    isHorizontal = false,
    isStacked = false,
    zero,
    dots = "none",
    gap = 0.3,
    maxBarSize = 40,
    height = 280,
    min,
    max,
    formatValue,
    formatLabel,
    timeZone,
    valueTitle,
    labelTitle,
    rightAxis,
    references,
    showGrid = true,
    renderDetail,
    legend = series.length > 1 ? "top" : "none",
    empty,
    dataTable,
    locale: localeProp,
    messages,
    classNames,
  } = props;
  const locale = useLocale(localeProp);
  const t = useTranslator(messages, locale);
  const plot = useRef<HTMLDivElement | null>(null);
  const size = usePlotSize(plot);
  const [hidden, toggle] = useHiddenSeries(props);
  const length = isHorizontal ? size.height : size.width;
  const depth = isHorizontal ? size.width : size.height;
  const tickCount = Math.min(6, Math.max(2, Math.round(depth / (isHorizontal ? 90 : 52))));

  /* ---- Where everything goes --------------------------------------------- */

  const model = useMemo(() => {
    const drawn = series
      .map((item, index) => ({ ...item, key: item.id ?? item.label, ink: inkOf(item, index) }))
      .filter(({ key }) => !hidden.has(key));
    const count = labels.length;

    /* From what to what each value goes. Stacked, it begins where the ones before it ended. */
    const sums = new Map<string, number[]>();
    const spans = drawn.map((item) => {
      if (!isStacked || item.type === "line") return null;
      const side = `${item.axis ?? "left"}-${item.type}`;
      return Array.from({ length: count }, (_, index): [number, number] => {
        const value = item.values[index];
        const amount = isKnown(value) ? value : 0;
        const key = `${side}-${item.type === "bar" && amount < 0 ? "below" : "above"}`;
        const sum = sums.get(key) ?? new Array<number>(count).fill(0);
        sums.set(key, sum);
        const from = sum[index] ?? 0;
        sum[index] = from + amount;
        return [from, from + amount];
      });
    });

    const scaleOf = (side: "left" | "right"): Scale => {
      const isRight = side === "right";
      const own = drawn.filter((item) => (item.axis ?? "left") === side);
      function* reach(): Generator<number> {
        for (const [order, item] of drawn.entries()) {
          if ((item.axis ?? "left") !== side) continue;
          const span = spans[order];
          if (span) for (const pair of span) yield* pair;
          else for (const value of item.values) if (isKnown(value)) yield value;
        }
        for (const line of references ?? []) if ((line.axis ?? "left") === side) yield line.value;
      }
      return fitScale(reach(), {
        min: isRight ? rightAxis?.min : min,
        max: isRight ? rightAxis?.max : max,
        count: tickCount,
        zero: isRight ? own.some((item) => item.type !== "line") : zero,
      });
    };
    const left = scaleOf("left");
    const right = series.some((item) => item.axis === "right") ? scaleOf("right") : null;
    const scale = (item: { axis?: "left" | "right" | undefined }): Scale =>
      item.axis === "right" && right !== null ? right : left;

    /* Where each label is along its axis. */
    const asNumbers = labels.map((entry) => (entry instanceof Date ? entry.getTime() : entry));
    const isPlaced =
      placing === "value" && asNumbers.every((entry) => typeof entry === "number") && count > 1;
    const numbers = isPlaced ? asNumbers : [];
    const first = numbers[0] ?? 0;
    const reach = (numbers.at(-1) ?? 0) - first || 1;
    const centres = Array.from({ length: count }, (_, index) =>
      placing === "category"
        ? ((index + 0.5) / count) * 100
        : isPlaced
          ? (((numbers[index] ?? 0) - first) / reach) * 100
          : count < 2
            ? 50
            : (index / (count - 1)) * 100
    );

    /* Bars. Side by side they share their slot, and stacked each has the whole width. */
    const barred = drawn.filter((item) => item.type === "bar");
    const lanes = isStacked ? 1 : barred.length;
    const slot = 100 / Math.max(count, 1);
    const band = Math.min(slot * (1 - gap), ((maxBarSize * lanes) / length) * 100);
    const lane = band / Math.max(lanes, 1);
    const seam = lanes > 1 ? Math.min(lane * 0.15, (2 / length) * 100) : 0;
    const stackSeam = (1.5 / depth) * 100;
    const bars: Bar[] = [];
    let place = 0;
    for (const [order, item] of drawn.entries()) {
      if (item.type !== "bar") continue;
      const axis = scale(item);
      const span = spans[order];
      for (let index = 0; index < count; index += 1) {
        const value = item.values[index];
        if (!isKnown(value) || value === 0) continue;
        const [from, to] = span?.[index] ?? [0, value];
        const isEnd =
          !isStacked ||
          !drawn.some((other, at) => {
            const next = other.values[index];
            return (
              at > order &&
              other.type === "bar" &&
              (other.axis ?? "left") === (item.axis ?? "left") &&
              isKnown(next) &&
              next !== 0 &&
              next < 0 === value < 0
            );
          });
        const start = axis.at(from) + (from === 0 ? 0 : value < 0 ? -stackSeam : stackSeam);
        const end = axis.at(to);
        bars.push({
          key: `${item.key}-${index}`,
          index,
          ink:
            value < 0 && item.negativeTone !== undefined
              ? { "data-tone": item.negativeTone }
              : item.ink,
          at: (centres[index] ?? 0) - band / 2 + lane * (isStacked ? 0 : place) + seam / 2,
          size: Math.max(lane - seam, 0.02),
          from: value < 0 ? Math.max(start, end) : Math.min(start, end),
          to: end,
          isEnd,
          isNegative: value < 0,
        });
      }
      place += 1;
    }

    /* Lines and areas. */
    const lines = drawn.flatMap((item, order) => {
      if (item.type === "bar") return [];
      const axis = scale(item);
      const span = spans[order];
      const curve = item.curve ?? "smooth";
      const places = Array.from({ length: count }, (_, index): Place | null => {
        const value = item.values[index];
        /* Stacked, a missing value is a 0: the ones above it need something to stand on. */
        if (span) return { x: centres[index] ?? 0, y: 100 - axis.at(span[index]?.[1] ?? 0) };
        return isKnown(value) ? { x: centres[index] ?? 0, y: 100 - axis.at(value) } : null;
      });
      const runs = runsOf(places).map((run) => thinRun(run));
      const base = 100 - axis.at(Math.min(Math.max(0, axis.min), axis.max));
      const last = places.reduce((found, entry, index) => (entry === null ? found : index), -1);
      return [
        {
          key: item.key,
          ink: item.ink,
          isArea: item.type === "area",
          isDashed: item.dashed === true,
          places,
          paths: runs.map((run) => linePath(run, curve)),
          areas:
            item.type !== "area"
              ? []
              : span
                ? [
                    areaPath(
                      thinRun(places as Place[]),
                      thinRun(
                        span.map(([from], index) => ({
                          x: centres[index] ?? 0,
                          y: 100 - axis.at(from),
                        }))
                      ),
                      curve
                    ),
                  ]
                : runs.map((run) => areaPath(run, base, curve)),
          /* A value between two gaps has no line, so it is always a dot. */
          dots: places.flatMap((entry, index) =>
            entry !== null &&
            (dots === "all" ||
              (dots === "last" && index === last) ||
              (places[index - 1] == null && places[index + 1] == null))
              ? [entry]
              : []
          ),
        },
      ];
    });

    const hasValues = series.some((item) => item.values.some(isKnown)) && count > 0;
    return { drawn, left, right, scale, centres, numbers, isPlaced, slot, bars, lines, hasValues };
  }, [
    series,
    labels,
    hidden,
    references,
    placing,
    isStacked,
    zero,
    dots,
    gap,
    maxBarSize,
    min,
    max,
    rightAxis?.min,
    rightAxis?.max,
    tickCount,
    length,
    depth,
  ]);
  const { left, right, centres, numbers, isPlaced } = model;
  const count = labels.length;

  /* ---- Words -------------------------------------------------------------- */

  const writeLeft = useMemo(
    () => numberWriter(locale, Math.max(Math.abs(left.min), Math.abs(left.max))),
    [locale, left.min, left.max]
  );
  const writeRight = useMemo(
    () => numberWriter(locale, Math.max(Math.abs(right?.min ?? 0), Math.abs(right?.max ?? 0))),
    [locale, right?.min, right?.max]
  );
  const write = (value: number, place: ChartNumberPlace, side?: "left" | "right"): string =>
    side === "right"
      ? (rightAxis?.formatValue?.(value, place) ?? writeRight(value, place))
      : (formatValue?.(value, place) ?? writeLeft(value, place));

  const dates = useMemo(() => {
    const times = labels.flatMap((entry) => (entry instanceof Date ? [entry.getTime()] : []));
    if (times.length === 0) return null;
    let closest = Number.POSITIVE_INFINITY;
    for (let index = 1; index < times.length; index += 1) {
      closest = Math.min(closest, Math.abs((times[index] ?? 0) - (times[index - 1] ?? 0)));
    }
    return dateWriter(locale, timeZone, Math.abs((times.at(-1) ?? 0) - (times[0] ?? 0)), closest);
  }, [labels, locale, timeZone]);
  const writeLabel = (entry: string | number | Date, place: ChartNumberPlace): string =>
    formatLabel?.(entry, place) ??
    (entry instanceof Date
      ? (dates?.[place](entry) ?? "")
      : typeof entry === "number"
        ? formatNumber(entry, locale, { useGrouping: false, maximumFractionDigits: 2 })
        : entry);

  /* The labels that fit. Those in slots may wrap, if their longest word has room in one. */
  const isNumeric = isPlaced && typeof labels[0] === "number";
  const names: { list: AxisLabel[]; slot: number | undefined } = (() => {
    if (isNumeric) {
      const scale = fitScale(numbers, {
        min: numbers[0],
        max: numbers.at(-1),
        count: Math.max(2, Math.floor(size.width / 90)),
      });
      return {
        list: scale.ticks.map((tick) => ({ at: scale.at(tick), text: writeLabel(tick, "axis") })),
        slot: undefined,
      };
    }
    const pick = (indexes: readonly number[]): AxisLabel[] =>
      indexes.map((index) => ({
        at: centres[index] ?? 0,
        text: writeLabel(labels[index] ?? "", "axis"),
      }));
    if (isHorizontal) {
      return { list: pick(labelsThatFit(centres, (20 / size.height) * 100)), slot: undefined };
    }
    /* A sample is enough to tell how long they are. */
    const every = Math.max(1, Math.floor(count / 50));
    const sample = labels
      .filter((_, index) => index % every === 0)
      .map((entry) => writeLabel(entry, "axis"));
    const room = (textRoom(sample) / size.width) * 100;
    if (placing === "category" && count > 1 && room > model.slot) {
      const word = (textRoom(sample.flatMap((text) => text.split(/\s+/))) / size.width) * 100;
      if (word <= model.slot)
        return { list: pick(labels.map((_, index) => index)), slot: model.slot };
    }
    return { list: pick(labelsThatFit(centres, room)), slot: undefined };
  })();

  const summary = !model.hasValues
    ? t("sparkline.empty")
    : model.drawn
        .map((item) => {
          const known = item.values.filter(isKnown);
          const first = known[0];
          const last = known.at(-1);
          /* More than a few summaries are not listened to. */
          if (first === undefined || last === undefined || model.drawn.length > 3)
            return item.label;
          let low = first;
          let high = first;
          for (const value of known) {
            if (value < low) low = value;
            if (value > high) high = value;
          }
          return `${item.label} ${t("sparkline.summary", {
            first: write(first, "value", item.axis),
            last: write(last, "value", item.axis),
            lowest: write(low, "value", item.axis),
            highest: write(high, "value", item.axis),
          })}`;
        })
        .join("; ");

  /* ---- Pointing ----------------------------------------------------------- */

  const active = useActive(count, {
    nearest: (x, y) => (count === 0 ? null : nearestIndex(centres, isHorizontal ? y : x)),
    ...(isHorizontal ? { back: "ArrowUp", forth: "ArrowDown", first: 0 } : undefined),
  });
  const { at } = active;
  const tooltip: TooltipContent | null =
    at === null || !model.hasValues
      ? null
      : {
          x: isHorizontal ? 50 : (centres[at] ?? 0),
          y: isHorizontal ? (centres[at] ?? 0) : undefined,
          title: writeLabel(labels[at] ?? "", "value"),
          rows: model.drawn.map((item) => {
            const value = item.values[at];
            return {
              key: item.key,
              label: item.label,
              ink:
                item.type === "bar" &&
                isKnown(value) &&
                value < 0 &&
                item.negativeTone !== undefined
                  ? { "data-tone": item.negativeTone }
                  : item.ink,
              value: isKnown(value) ? write(value, "value", item.axis) : t("calendarHeatmap.none"),
            };
          }),
          detail: renderDetail?.(at),
        };

  /* ---- Marks -------------------------------------------------------------- */

  /** A line across the values, or along them. */
  const across = (value: number, axis: Scale): Record<"x1" | "x2" | "y1" | "y2", string> => {
    const place = axis.at(value);
    return isHorizontal
      ? { x1: `${place}%`, x2: `${place}%`, y1: "0", y2: "100%" }
      : { x1: "0", x2: "100%", y1: `${100 - place}%`, y2: `${100 - place}%` };
  };

  /* Drawn once for the values, and not again for each move of the pointer. */
  const marks = useMemo<ReactNode>(
    () => (
      <>
        {showGrid ? (
          <g className={cx("uir-chart__grid", classNames?.["grid"])}>
            {left.ticks.map((tick) => (
              <line key={tick} {...across(tick, left)} data-zero={tick === 0 ? "" : undefined} />
            ))}
          </g>
        ) : null}
        {model.bars.length === 0 ? null : (
          <g className="uir-chart__bars">
            {model.bars.map((bar) => {
              const start = Math.min(bar.from, bar.to);
              const long = Math.max(Math.abs(bar.to - bar.from), 0.4);
              return (
                <rect
                  key={bar.key}
                  {...bar.ink}
                  className={cx("uir-chart__bar", classNames?.["bar"])}
                  data-end={
                    !bar.isEnd
                      ? undefined
                      : isHorizontal
                        ? bar.isNegative
                          ? "left"
                          : "right"
                        : bar.isNegative
                          ? "bottom"
                          : "top"
                  }
                  {...(isHorizontal
                    ? { x: `${start}%`, width: `${long}%`, y: `${bar.at}%`, height: `${bar.size}%` }
                    : {
                        x: `${bar.at}%`,
                        width: `${bar.size}%`,
                        y: `${100 - start - long}%`,
                        height: `${long}%`,
                      })}
                />
              );
            })}
          </g>
        )}
        {(references ?? []).map((line, index) => (
          <line
            key={index}
            {...across(line.value, model.scale(line))}
            className={cx("uir-chart__reference", classNames?.["reference"])}
            data-tone={line.tone}
          />
        ))}
        {model.lines.length === 0 ? null : (
          <svg
            className="uir-chart__lines"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            width="100%"
            height="100%"
          >
            {model.lines.map((line) => (
              <g key={line.key} {...line.ink}>
                {line.areas.map((path, index) => (
                  <path
                    key={`area-${index}`}
                    className={cx("uir-chart__area", classNames?.["area"])}
                    data-stacked={isStacked ? "" : undefined}
                    d={path}
                  />
                ))}
                {line.paths.map((path, index) => (
                  <path
                    key={index}
                    className={cx("uir-chart__line", classNames?.["line"])}
                    data-dashed={line.isDashed ? "" : undefined}
                    vectorEffect="non-scaling-stroke"
                    d={path}
                  />
                ))}
              </g>
            ))}
          </svg>
        )}
        {model.lines.map((line) =>
          line.dots.length === 0 ? null : (
            <g key={line.key} {...line.ink}>
              {line.dots.map((place, index) => (
                <circle
                  key={index}
                  className={cx("uir-chart__dot", classNames?.["dot"])}
                  cx={`${place.x}%`}
                  cy={`${place.y}%`}
                />
              ))}
            </g>
          )
        )}
      </>
    ),
    // `across` follows `isHorizontal`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [model, left, references, showGrid, isHorizontal, isStacked, classNames]
  );

  const pointer = ((): ReactNode => {
    if (at === null || tooltip === null) return null;
    const centre = centres[at] ?? 0;
    if (model.bars.length > 0 || isHorizontal) {
      return (
        <rect
          className={cx("uir-chart__band", classNames?.["crosshair"])}
          {...(isHorizontal
            ? { x: "0", width: "100%", y: `${centre - model.slot / 2}%`, height: `${model.slot}%` }
            : {
                x: `${centre - model.slot / 2}%`,
                width: `${model.slot}%`,
                y: "0",
                height: "100%",
              })}
        />
      );
    }
    return (
      <line
        className={cx("uir-chart__crosshair", classNames?.["crosshair"])}
        x1={`${centre}%`}
        x2={`${centre}%`}
        y1="0"
        y2="100%"
      />
    );
  })();

  const none = t("calendarHeatmap.none");
  /* Written once for the values, and not again for each move of the pointer. */
  const numbersTable = useMemo(
    () =>
      dataTable && model.hasValues ? (
        <ChartTable
          show={dataTable}
          label={label}
          head={[labelTitle ?? "", ...series.map((item) => item.label)]}
          rows={labels.map((entry, index) => [
            writeLabel(entry, "value"),
            ...series.map((item) => {
              const value = item.values[index];
              return isKnown(value)
                ? write(value, "value", isHorizontal ? undefined : item.axis)
                : none;
            }),
          ])}
          classNames={classNames}
        />
      ) : null,
    // `write` and `writeLabel` follow the formats and the model.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      dataTable,
      label,
      labels,
      series,
      labelTitle,
      isHorizontal,
      formatValue,
      formatLabel,
      rightAxis,
      model,
      locale,
      timeZone,
      none,
      classNames,
    ]
  );

  const values = (scale: Scale, side: "left" | "right"): AxisLabel[] =>
    scale.ticks.map((tick) => ({
      at: isHorizontal ? scale.at(tick) : 100 - scale.at(tick),
      text: write(tick, "axis", side),
    }));
  const bar =
    legend === "none" ? null : (
      <ChartLegend
        entries={series.map((item, index) => ({
          key: item.id ?? item.label,
          label: item.label,
          ink: inkOf(item, index),
          shape: item.type === "line" ? "line" : "box",
        }))}
        label={label}
        hidden={hidden}
        onToggle={toggle}
        classNames={classNames}
      />
    );

  return (
    <>
      {legend === "top" ? bar : null}
      <ChartFrame
        name={`${label}: ${summary}`}
        role={t("chart.role")}
        height={height}
        plot={plot}
        size={size}
        left={
          isHorizontal
            ? { labels: names.list, title: labelTitle }
            : { labels: values(left, "left"), title: valueTitle }
        }
        right={
          right === null || isHorizontal
            ? undefined
            : { labels: values(right, "right"), title: rightAxis?.title }
        }
        bottom={
          isHorizontal
            ? { labels: values(left, "left"), title: valueTitle }
            : { labels: names.list, slot: names.slot, title: labelTitle }
        }
        tooltip={tooltip}
        empty={model.hasValues ? undefined : (empty ?? t("sparkline.empty"))}
        handlers={active.handlers}
        classNames={classNames}
        overlay={(references ?? []).map((line, index) =>
          line.label === undefined ? null : (
            <span
              key={index}
              className="uir-chart__reference-label"
              data-horizontal={isHorizontal ? "" : undefined}
              data-low={model.scale(line).at(line.value) > 85 ? "" : undefined}
              style={
                isHorizontal
                  ? { insetInlineStart: `${model.scale(line).at(line.value)}%` }
                  : { insetBlockStart: `${100 - model.scale(line).at(line.value)}%` }
              }
            >
              {line.label}
            </span>
          )
        )}
      >
        {model.bars.length > 0 || isHorizontal ? pointer : null}
        {marks}
        {model.bars.length > 0 || isHorizontal ? null : pointer}
        {at === null
          ? null
          : model.lines.map((line) => {
              const place = line.places[at];
              return place == null ? null : (
                <g key={line.key} {...line.ink}>
                  <circle
                    className={cx("uir-chart__dot", classNames?.["dot"])}
                    data-active=""
                    cx={`${place.x}%`}
                    cy={`${place.y}%`}
                  />
                </g>
              );
            })}
      </ChartFrame>
      {legend === "bottom" ? bar : null}
      {numbersTable}
    </>
  );
}
