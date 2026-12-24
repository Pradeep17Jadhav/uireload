/**
 * Logos of other companies.
 *
 * Each is our own drawing, from plain geometry, of a mark that its owner publishes. No file and no path data
 * comes from an icon set or from the company. Only a logo that can be matched that way is here: see
 * `docs/brand-logos.md` for the list, the rule and whose they are.
 *
 * One solid form each, in one colour. A part that lies inside another and runs the other way round is a hole.
 */

import { F, at, circle, g, join, n, poly, rect } from "../lib.mjs";

/** A disc that runs clockwise, to have holes cut in it. `circle` runs the other way, and cuts one. */
const disc = (cx, cy, r) =>
  `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 1 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 1 ${n(-2 * r)} 0Z`;

const xy = ([x, y]) => `${n(x)} ${n(y)}`;

/** A curved bar with round ends, as a hole. */
const curvedHole = (cx, cy, r, width, from, to) => {
  const half = width / 2;
  const cap = `A${n(half)} ${n(half)} 0 0 0 `;
  return (
    `M${xy(at(cx, cy, r + half, to))}` +
    `A${n(r + half)} ${n(r + half)} 0 0 0 ${xy(at(cx, cy, r + half, from))}` +
    `${cap}${xy(at(cx, cy, r - half, from))}` +
    `A${n(r - half)} ${n(r - half)} 0 0 1 ${xy(at(cx, cy, r - half, to))}` +
    `${cap}${xy(at(cx, cy, r + half, to))}Z`
  );
};

/** A quarter of the Slack mark, a bar and a drop, turned by quarters around the centre. */
const slackQuarter = (turns) => {
  const p = (x, y) => {
    let [a, b] = [x - 12, y - 12];
    for (let i = 0; i < turns; i += 1) [a, b] = [-b, a];
    return `${n(a + 12)} ${n(b + 12)}`;
  };
  const r = 2.1;
  return (
    `M${p(4.1, 7.25)}L${p(9.35, 7.25)}A${r} ${r} 0 0 1 ${p(9.35, 11.45)}L${p(4.1, 11.45)}` +
    `A${r} ${r} 0 0 1 ${p(4.1, 7.25)}Z` +
    `M${p(9.35, 6.2)}A${r} ${r} 0 1 1 ${p(11.45, 4.1)}L${p(11.45, 6.2)}Z`
  );
};

const cell = 20 / 7;
const MISTRAL = [".#...#.", ".##.##.", ".#####.", ".#.#.#.", "###.###"];

const [gTop, gTopIn] = [at(12, 12, 10, -43), at(12, 12, 6, -43)];

export default [
  g("Android", [
    F(
      join(
        "M2 17.6a10 10 0 0 1 20 0Z",
        circle(7.4, 14, 0.95),
        circle(16.6, 14, 0.95),
        poly(5.1, 5.6, 5.95, 5.1, 8, 8.65, 7.15, 9.15),
        poly(18.9, 5.6, 16.85, 9.15, 16, 8.65, 18.05, 5.1)
      )
    ),
  ]),
  g("Binance", [
    F(
      join(
        ...[4.25, 12, 19.75].map((x) => poly(x, 9.75, x + 2.25, 12, x, 14.25, x - 2.25, 12)),
        poly(12, 2, 18.2, 8.2, 15.95, 10.45, 12, 6.5, 8.05, 10.45, 5.8, 8.2),
        poly(12, 22, 5.8, 15.8, 8.05, 13.55, 12, 17.5, 15.95, 13.55, 18.2, 15.8)
      )
    ),
  ]),
  g("Facebook", [
    F(
      "M13.5 21.89V15h2.4l.45-2.9H13.5v-1.9a1.5 1.5 0 0 1 1.5-1.5h1.5V6.2h-2a4 4 0 0 0-4 4v1.9H8V15h2.5v6.89A10 10 0 1 1 13.5 21.89Z"
    ),
  ]),
  g("Figma", [
    F(
      join(
        "M11.65 2v6H8.6a3 3 0 0 1 0-6Z",
        "M12.35 2h3.05a3 3 0 0 1 0 6h-3.05Z",
        "M11.65 9v6H8.6a3 3 0 0 1 0-6Z",
        disc(15.4, 12, 3),
        "M8.6 16h3.05v3a3.03 3.03 0 1 1-3.05-3Z"
      )
    ),
  ]),
  g("Google", [F(`M${xy(gTop)}A10 10 0 1 0 21.84 10.2H12v4h5.58A6 6 0 1 1 ${xy(gTopIn)}Z`)]),
  g("Mastercard", [
    F(
      join(
        "M12 7.2A6.15 6.15 0 1 0 12 16.8A6.15 6.15 0 0 1 12 7.2Z",
        "M12 7.2A6.15 6.15 0 1 1 12 16.8A6.15 6.15 0 0 0 12 7.2Z"
      )
    ),
  ]),
  // Windows has the same four squares, in one blue.
  g(
    "Microsoft",
    [F(join(...[2, 12.45].flatMap((x) => [2, 12.45].map((y) => rect(x, y, 9.55, 9.55)))))],
    ["Windows"]
  ),
  g("Mistral", [
    F(
      join(
        ...MISTRAL.flatMap((row, y) =>
          [...row.matchAll(/#+/g)].map(({ 0: run, index }) =>
            rect(2 + index * cell, 4.86 + y * cell, run.length * cell, cell)
          )
        )
      )
    ),
  ]),
  g("Netflix", [
    F(
      join(
        "M6 2h4.2v19.5q-2.1 .1-4.2 .5Z",
        "M13.8 2H18v20q-2.1-.4-4.2-.5Z",
        poly(6, 2, 10.2, 2, 18, 22, 13.8, 21.5)
      )
    ),
  ]),
  g("Npm", [
    F(
      join(
        rect(2, 2, 20, 20),
        poly(6.3, 6.4, 6.3, 18, 12, 18, 12, 9.3, 14.85, 9.3, 14.85, 18, 17.7, 18, 17.7, 6.4)
      )
    ),
  ]),
  g("Slack", [F(join(...[0, 1, 2, 3].map(slackQuarter)))]),
  g("Spotify", [
    F(
      join(
        disc(12, 12, 10),
        curvedHole(10.2, 24.2, 16.2, 1.9, -108, -63),
        curvedHole(10.4, 25.4, 14.2, 1.6, -109, -62),
        curvedHole(10.5, 26, 11.8, 1.35, -109, -62)
      )
    ),
  ]),
  g("TradingView", [
    F(
      join(
        poly(2, 6.5, 10, 6.5, 10, 17.5, 6, 17.5, 6, 10.5, 2, 10.5),
        disc(13.1, 8.4, 1.9),
        poly(17.4, 6.5, 22, 6.5, 17.4, 17.5, 12.8, 17.5)
      )
    ),
  ]),
  g(
    "XLogo",
    [
      F(
        join(
          poly(2, 3, 8.3, 3, 22, 21, 15.7, 21),
          poly(5.2, 4.7, 16.3, 19.3, 18.8, 19.3, 7.7, 4.7),
          poly(18.7, 3, 21.1, 3, 14.3, 10.89, 13.18, 9.41),
          poly(9.84, 13.3, 10.96, 14.78, 5.6, 21, 3.2, 21)
        )
      ),
    ],
    ["Twitter"]
  ),
  g("YouTube", [F(join(rect(2, 5, 20, 14, 4), poly(9.9, 9, 9.9, 15, 15.1, 12)))]),
];
