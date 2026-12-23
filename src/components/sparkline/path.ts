/** The lines of a sparkline, on a field of 100 by 100. No React here. */

export interface Place {
  x: number;
  y: number;
}

const round = (value: number): number => Math.round(value * 100) / 100;

/** The points in runs, cut where a value is missing. */
export function runsOf(places: readonly (Place | null)[]): Place[][] {
  const runs: Place[][] = [];
  let run: Place[] = [];
  for (const place of places) {
    if (place !== null) run.push(place);
    else if (run.length > 0) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length > 0) runs.push(run);
  return runs;
}

/**
 * How steep a smooth line is at each point: never past its neighbours, so the line has no hill or dip that
 * is not in the values.
 */
function slopes(run: readonly Place[]): number[] {
  const between = run.slice(1).map((place, index) => {
    const before = run[index] ?? place;
    return (place.y - before.y) / (place.x - before.x || 1);
  });
  return run.map((_, index) => {
    const before = between[index - 1];
    const after = between[index];
    if (before === undefined) return after ?? 0;
    if (after === undefined) return before;
    if (before * after <= 0) return 0;
    return (2 * before * after) / (before + after);
  });
}

/** One run as an SVG path. */
export function linePath(run: readonly Place[], curve: "smooth" | "straight" | "step"): string {
  const first = run[0];
  if (first === undefined) return "";
  let path = `M${round(first.x)} ${round(first.y)}`;
  /* A single value has no length, so it is drawn as a short line. */
  if (run.length === 1) return `${path}h0.01`;
  const steep = curve === "smooth" ? slopes(run) : [];
  for (let index = 1; index < run.length; index += 1) {
    const from = run[index - 1];
    const to = run[index];
    if (from === undefined || to === undefined) break;
    if (curve === "straight") path += `L${round(to.x)} ${round(to.y)}`;
    else if (curve === "step") {
      path += `H${round((from.x + to.x) / 2)}V${round(to.y)}H${round(to.x)}`;
    } else {
      const third = (to.x - from.x) / 3;
      const one = from.y + third * (steep[index - 1] ?? 0);
      const two = to.y - third * (steep[index] ?? 0);
      path += `C${round(from.x + third)} ${round(one)} ${round(to.x - third)} ${round(two)} ${round(to.x)} ${round(to.y)}`;
    }
  }
  return path;
}
