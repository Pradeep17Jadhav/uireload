/**
 * Drawing helpers for the icon set. Dev-only: nothing here is published.
 *
 * Every glyph is drawn on a 24 unit grid with a 2 unit margin, at one stroke weight
 * (1.75). Helpers return SVG path data; the role wrappers (`S`, `K`, ...) say how each
 * piece behaves in the filled and outlined forms (see `GlyphRole` in
 * `src/icons/_create-icon.tsx`).
 */

export const n = (v) => {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? "0" : String(r);
};

/** A full circle. */
export const circle = (cx, cy, r) =>
  `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;

/** An ellipse. */
export const ellipse = (cx, cy, rx, ry) =>
  `M${n(cx - rx)} ${n(cy)}a${n(rx)} ${n(ry)} 0 1 0 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * rx)} 0Z`;

/** A rectangle, optionally rounded. */
export const rect = (x, y, w, h, r = 0) => {
  if (r <= 0) return `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
  const rr = Math.min(r, w / 2, h / 2);
  return (
    `M${n(x + rr)} ${n(y)}h${n(w - 2 * rr)}a${n(rr)} ${n(rr)} 0 0 1 ${n(rr)} ${n(rr)}` +
    `v${n(h - 2 * rr)}a${n(rr)} ${n(rr)} 0 0 1 ${n(-rr)} ${n(rr)}h${n(-(w - 2 * rr))}` +
    `a${n(rr)} ${n(rr)} 0 0 1 ${n(-rr)} ${n(-rr)}v${n(-(h - 2 * rr))}a${n(rr)} ${n(rr)} 0 0 1 ${n(rr)} ${n(-rr)}Z`
  );
};

/** An open polyline through points given as a flat list: x1, y1, x2, y2, ... */
export const line = (...pts) => {
  let d = `M${n(pts[0])} ${n(pts[1])}`;
  for (let i = 2; i < pts.length; i += 2) d += `L${n(pts[i])} ${n(pts[i + 1])}`;
  return d;
};

/** A closed polygon. */
export const poly = (...pts) => `${line(...pts)}Z`;

/** Several path strings as one. */
export const join = (...ds) => ds.join("");

/** A small dot, the set's one dot size. */
export const dot = (cx, cy, r = 1.1) => circle(cx, cy, r);

/** An arc from angle a0 to a1 (degrees, 0 = 3 o'clock, clockwise) on a circle. */
export const arc = (cx, cy, r, a0, a1) => {
  const rad = (a) => (a * Math.PI) / 180;
  const x0 = cx + r * Math.cos(rad(a0));
  const y0 = cy + r * Math.sin(rad(a0));
  const x1 = cx + r * Math.cos(rad(a1));
  const y1 = cy + r * Math.sin(rad(a1));
  let sweep = a1 - a0;
  const large = Math.abs(sweep) > 180 ? 1 : 0;
  const dir = sweep >= 0 ? 1 : 0;
  return `M${n(x0)} ${n(y0)}A${n(r)} ${n(r)} 0 ${large} ${dir} ${n(x1)} ${n(y1)}`;
};

/** Point on a circle, for building shapes around a centre. */
export const at = (cx, cy, r, a) => [
  cx + r * Math.cos((a * Math.PI) / 180),
  cy + r * Math.sin((a * Math.PI) / 180),
];

/** A regular polygon, with its first corner at angle `rot`. */
export const polygon = (sides, cx, cy, r, rot = -90) =>
  poly(...Array.from({ length: sides }, (_, i) => at(cx, cy, r, rot + (i * 360) / sides)).flat());

/** A star. */
export const star = (cx, cy, outer, inner, points, rot = -90) => {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    pts.push(...at(cx, cy, r, rot + (i * 180) / points));
  }
  return poly(...pts);
};

/** Arrow head (an open chevron) at x, y pointing along angle a (degrees). */
export const head = (x, y, a, len = 4.5) => {
  const [x1, y1] = at(x, y, len, a + 135);
  const [x2, y2] = at(x, y, len, a - 135);
  return line(x1, y1, x, y, x2, y2);
};

export const S = (d) => ["s", d];
export const K = (d) => ["k", d];
export const KF = (d) => ["kf", d];
export const L = (d) => ["l", d];
export const F = (d) => ["f", d];
export const O = (d) => ["o", d];
export const G = (d) => ["g", d];

/** One glyph. `aliases` are the familiar names it answers to, for the migration table. */
export const g = (name, parts, aliases = []) => ({ name, parts, aliases });
