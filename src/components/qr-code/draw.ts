/** The squares of a code as the path of an SVG, in units of one square. */

import type { QRCodeShape } from "./qr-code.types";

type Cells = readonly (readonly boolean[])[];

export interface DrawOptions {
  shape: QRCodeShape;
  /** Leaves out the squares under a logo: how many, from the middle. */
  hole: number;
}

const inCorner = (x: number, y: number, size: number): boolean =>
  (y < 7 && (x < 7 || x >= size - 7)) || (y >= size - 7 && x < 7);

/** Everything but the three corners. */
export function drawCells(cells: Cells, { shape, hole }: DrawOptions): string {
  const size = cells.length;
  const from = (size - hole) / 2;
  const isDark = (x: number, y: number): boolean => {
    if (cells[y]?.[x] !== true || inCorner(x, y, size)) return false;
    return !(hole > 0 && x + 1 > from && x < from + hole && y + 1 > from && y < from + hole);
  };
  const path: string[] = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (!isDark(x, y)) continue;
      if (shape === "dots") {
        path.push(`M${x + 0.08} ${y + 0.5}a.42 .42 0 1 0 .84 0a.42 .42 0 1 0 -.84 0Z`);
      } else if (shape === "square") {
        /* A whole run at once, or hairlines show between the squares. */
        let end = x + 1;
        while (isDark(end, y)) end += 1;
        path.push(`M${x} ${y}H${end}V${y + 1}H${x}Z`);
        x = end;
      } else {
        const [up, right, down, left] = [
          isDark(x, y - 1),
          isDark(x + 1, y),
          isDark(x, y + 1),
          isDark(x - 1, y),
        ];
        /* Only a corner with nothing on either side of it is round. */
        const r = (round: boolean): number => (round ? 0.5 : 0);
        const [a, b, c, d] = [
          r(!up && !left),
          r(!up && !right),
          r(!down && !right),
          r(!down && !left),
        ];
        path.push(
          `M${x + a} ${y}H${x + 1 - b}${b > 0 ? `a.5 .5 0 0 1 .5 .5` : ""}V${y + 1 - c}` +
            `${c > 0 ? `a.5 .5 0 0 1 -.5 .5` : ""}H${x + d}${d > 0 ? `a.5 .5 0 0 1 -.5 -.5` : ""}` +
            `V${y + a}${a > 0 ? `a.5 .5 0 0 1 .5 -.5` : ""}Z`
        );
      }
    }
  }
  return path.join("");
}

/** A square with round corners, drawn clockwise, or the other way round to cut it out. */
function box(x: number, y: number, size: number, radius: number, cut: boolean): string {
  const inner = size - radius * 2;
  const arc = (dx: number, dy: number): string =>
    radius === 0 ? "" : `a${radius} ${radius} 0 0 ${cut ? 0 : 1} ${dx} ${dy}`;
  return cut
    ? `M${x + radius} ${y}${arc(-radius, radius)}v${inner}${arc(radius, radius)}h${inner}` +
        `${arc(radius, -radius)}v${-inner}${arc(-radius, -radius)}Z`
    : `M${x + radius} ${y}h${inner}${arc(radius, radius)}v${inner}${arc(-radius, radius)}h${-inner}` +
        `${arc(-radius, -radius)}v${-inner}${arc(radius, -radius)}Z`;
}

/** The three corners a scanner looks for. */
export function drawCorners(size: number, shape: QRCodeShape): string {
  const [outer, middle, inner] =
    shape === "square" ? [0, 0, 0] : shape === "rounded" ? [2.1, 1.3, 0.9] : [3.5, 2.5, 1.5];
  return [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ]
    .map(
      ([x = 0, y = 0]) =>
        box(x, y, 7, outer, false) +
        box(x + 1, y + 1, 5, middle, true) +
        box(x + 2, y + 2, 3, inner, false)
    )
    .join("");
}
