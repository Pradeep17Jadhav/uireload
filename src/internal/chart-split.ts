import type { CartesianChartProps } from "./chart-types";

const OWN = {
  label: 1,
  height: 1,
  empty: 1,
  dataTable: 1,
  locale: 1,
  messages: 1,
  legend: 1,
  hiddenSeries: 1,
  defaultHiddenSeries: 1,
  onHiddenSeriesChange: 1,
  min: 1,
  max: 1,
  formatValue: 1,
  formatLabel: 1,
  timeZone: 1,
  valueTitle: 1,
  labelTitle: 1,
  rightAxis: 1,
  references: 1,
  showGrid: 1,
  renderDetail: 1,
} satisfies Record<Exclude<keyof CartesianChartProps, "ref" | "animate">, 1>;

type Shared = Pick<CartesianChartProps, keyof typeof OWN>;

/** The props for the drawing that `LineChart` and `BarChart` share, and the rest, which go on the element. */
export function splitCartesian<Props extends Shared>(
  props: Props
): [Shared, Omit<Props, keyof typeof OWN>] {
  const shared: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(props)) (name in OWN ? shared : rest)[name] = value;
  return [shared as unknown as Shared, rest as Omit<Props, keyof typeof OWN>];
}
