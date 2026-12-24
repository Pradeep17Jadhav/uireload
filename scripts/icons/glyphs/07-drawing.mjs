/** Chart drawing tools and trading. */
import { F, K, L, S, circle, dot, ellipse, g, line, poly, polygon, rect } from "../lib.mjs";

/** The open ring a chart draws at each anchor point. Lines stop at its edge. */
const handle = (x, y) => L(circle(x, y, 2.2));

export default [
  g("TrendLine", [L(line(6.6, 17.4, 17.4, 6.6)), handle(5, 19), handle(19, 5)], []),
  g(
    "Ray",
    [
      L(line(6.1, 17.9, 9.4, 14.6)),
      L(line(12.6, 11.4, 20.5, 3.5)),
      L(line(15.5, 3.5, 20.5, 3.5, 20.5, 8.5)),
      handle(4.5, 19.5),
      handle(11, 13),
    ],
    []
  ),
  g(
    "ExtendedLine",
    [
      L(line(3, 21, 6.7, 17.3)),
      L(line(9.9, 14.1, 14.1, 9.9)),
      L(line(17.3, 6.7, 21, 3)),
      L(line(3, 16.8, 3, 21, 7.2, 21)),
      L(line(16.8, 3, 21, 3, 21, 7.2)),
      handle(8.3, 15.7),
      handle(15.7, 8.3),
    ],
    []
  ),
  g("HorizontalLine", [L(line(3, 12, 9.8, 12)), L(line(14.2, 12, 21, 12)), handle(12, 12)], []),
  g("VerticalLine", [L(line(12, 3, 12, 9.8)), L(line(12, 14.2, 12, 21)), handle(12, 12)], []),
  g(
    "CrossLine",
    [
      L(line(3, 12, 9.8, 12)),
      L(line(14.2, 12, 21, 12)),
      L(line(12, 3, 12, 9.8)),
      L(line(12, 14.2, 12, 21)),
      handle(12, 12),
    ],
    []
  ),
  g(
    "ParallelChannel",
    [
      L(line(6.9, 9.8, 14.6, 5.2)),
      L(line(8, 20.2, 13.1, 17.1)),
      L(line(16.9, 14.9, 21, 12.4)),
      L("M6.5 15.6l1.7-1M11.2 12.8l1.7-1M15.9 10l1.7-1"),
      handle(5, 11),
      handle(16.5, 4.1),
      handle(15, 16),
    ],
    []
  ),
  g(
    "ShapeRectangle",
    [
      L(line(7.2, 6, 19, 6, 19, 15.8)),
      L(line(16.8, 18, 5, 18, 5, 8.2)),
      handle(5, 6),
      handle(19, 18),
    ],
    ["CropDin"]
  ),
  /* Plain shapes for a shape picker, without the drag handles of the drawing tools above. */
  g("DiagonalLine", [L(line(4.5, 19.5, 19.5, 4.5))], []),
  g("RoundedRectangle", [S(rect(3, 5.5, 18, 13, 4))], []),
  g("Ellipse", [S(ellipse(12, 12, 9, 6))], []),
  g("Triangle", [S(poly(12, 4, 21, 19.6, 3, 19.6))], ["ChangeHistory"]),
  g(
    "Heart",
    [S("M12 20C6.4 16 3 12.9 3 8.8a4.7 4.7 0 0 1 9-2a4.7 4.7 0 0 1 9 2C21 12.9 17.6 16 12 20Z")],
    []
  ),
  g("Zigzag", [L(line(3, 15.5, 7.5, 8.5, 12, 15.5, 16.5, 8.5, 21, 15.5))], []),
  g("Hexagon", [S(polygon(6, 12, 12, 9.25, 0))], ["Hexagon"]),
  g("Pentagon", [S(polygon(5, 12, 12.9, 9.4))], ["Pentagon"]),
  g("Semicircle", [S("M3 16.5a9 9 0 0 1 18 0Z")], []),
  g(
    "Cube",
    [S(polygon(6, 12, 12, 9)), K(line(4.21, 7.5, 12, 12, 19.79, 7.5)), K(line(12, 12, 12, 21))],
    []
  ),
  g("Cylinder", [S("M5 6a7 2.8 0 0 1 14 0v12a7 2.8 0 0 1-14 0Z"), K("M5 6a7 2.8 0 0 0 14 0")], []),
  g(
    "Polyline",
    [
      L(line(5.6, 15.2, 7.4, 11.4)),
      L(line(10.1, 10.8, 12.9, 13.4)),
      L(line(15.8, 13.1, 18.4, 8.8)),
      handle(4.7, 17.2),
      handle(8.4, 9.4),
      handle(14.6, 14.9),
      handle(19.5, 6.9),
    ],
    ["Polyline"]
  ),
  g(
    "Pen",
    [S(poly(4, 20, 5, 16, 16, 5, 19, 8, 8, 19)), K(line(14, 7, 17, 10))],
    ["Draw", "Gesture"]
  ),
  g(
    "Brush",
    [S("M14.5 4.5 19.5 9.5 12 17l-5-5Z"), S("M7 13.5c-2.5 0-3.5 1.8-3.5 4v2.5H6c2.2 0 4-1 4-3.5Z")],
    ["Brush", "FormatPaint"]
  ),
  g(
    "FibRetracement",
    [
      L(line(3, 4.5, 16.3, 4.5)),
      L(line(3, 9.5, 21, 9.5)),
      L(line(3, 14.5, 21, 14.5)),
      L(line(7.7, 19.5, 21, 19.5)),
      handle(18.5, 4.5),
      handle(5.5, 19.5),
    ],
    []
  ),
  /* A profit zone and a loss zone around the entry, with the arrow in the profit zone. */
  g(
    "LongPosition",
    [
      S(rect(4, 3, 16, 18, 2)),
      K(line(4, 15, 20, 15)),
      K(line(12, 11.8, 12, 6.4)),
      K(line(9.4, 9, 12, 6.4, 14.6, 9)),
    ],
    []
  ),
  g(
    "ShortPosition",
    [
      S(rect(4, 3, 16, 18, 2)),
      K(line(4, 9, 20, 9)),
      K(line(12, 12.2, 12, 17.6)),
      K(line(9.4, 15, 12, 17.6, 14.6, 15)),
    ],
    []
  ),
  g(
    "ChartFrame",
    [S(rect(3, 4, 18, 16, 2.2)), K(line(6.5, 14.5, 10, 10.5, 13, 13, 17.5, 8.5))],
    []
  ),
  g(
    "EditLine",
    [S(poly(6, 16.5, 6.8, 12.9, 15.6, 4.1, 18.4, 6.9, 9.6, 15.7)), L(line(3.5, 20.5, 20.5, 20.5))],
    ["BorderColor"]
  ),
  g(
    "Ruler",
    [
      S(poly(3, 16.5, 16.5, 3, 21, 7.5, 7.5, 21)),
      K(line(7, 12.5, 9, 14.5)),
      K(line(10, 9.5, 11.5, 11)),
      K(line(13, 6.5, 15, 8.5)),
    ],
    ["Straighten", "SquareFoot"]
  ),
  g(
    "Eraser",
    [
      S("M4.5 14.5 13 6a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8L12 19H9Z"),
      K(line(8.5, 10.5, 13.5, 15.5)),
      L(line(12, 19.5, 20, 19.5)),
    ],
    ["AutoFixOff", "CleaningServices"]
  ),
  g(
    "Magnet",
    [
      S("M5 4h4v7.5a3 3 0 0 0 6 0V4h4v7.5a7 7 0 0 1-14 0Z"),
      K(line(5, 8, 9, 8)),
      K(line(15, 8, 19, 8)),
    ],
    []
  ),
  g(
    "Crosshair",
    [
      L(circle(12, 12, 7)),
      L(line(12, 2.5, 12, 7)),
      L(line(12, 17, 12, 21.5)),
      L(line(2.5, 12, 7, 12)),
      L(line(17, 12, 21.5, 12)),
      F(dot(12, 12, 1.1)),
    ],
    ["GpsNotFixed", "FilterTiltShift"]
  ),
  g(
    "Grid",
    [
      L(rect(3.5, 3.5, 17, 17, 2)),
      L(line(3.5, 9.2, 20.5, 9.2)),
      L(line(3.5, 14.8, 20.5, 14.8)),
      L(line(9.2, 3.5, 9.2, 20.5)),
      L(line(14.8, 3.5, 14.8, 20.5)),
    ],
    ["Grid3x3", "GridOn"]
  ),
  g(
    "ChartAxes",
    [L(line(4, 3.5, 4, 20, 20.5, 20)), L(line(7.5, 15.5, 11, 11, 14, 13, 19.5, 6.5))],
    []
  ),
  g(
    "Journal",
    [
      S(rect(5, 2.5, 14, 19, 2.2)),
      K(line(9, 2.5, 9, 21.5)),
      K(line(11.5, 7.5, 16, 7.5)),
      K(line(11.5, 11, 16, 11)),
      L(line(3, 7, 5, 7)),
      L(line(3, 12, 5, 12)),
      L(line(3, 17, 5, 17)),
    ],
    []
  ),
  g(
    "Replay",
    [
      L("M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4 9.3"),
      L(line(4, 4.5, 4, 9.3, 8.8, 9.3)),
      F(poly(10.5, 9, 15, 12, 10.5, 15)),
    ],
    ["ReplayCircle"]
  ),
  g(
    "Watchlist",
    [
      L(line(3.5, 6, 13.5, 6)),
      L(line(3.5, 11.5, 13.5, 11.5)),
      L(line(3.5, 17, 9.5, 17)),
      S("M17.5 9.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4Z"),
    ],
    ["PlaylistAddCheck"]
  ),
  g(
    "MultiChart",
    [
      S(rect(3, 3.5, 8, 8, 1.6)),
      S(rect(13, 3.5, 8, 8, 1.6)),
      S(rect(3, 13.5, 18, 7, 1.6)),
      K(line(5.5, 9, 7, 7.5, 8.5, 8.5)),
      K(line(15.5, 9, 17, 6.5, 18.5, 8)),
      K(line(5.5, 18, 9, 16, 12.5, 17.5, 18.5, 15.5)),
    ],
    []
  ),
  g(
    "Indicator",
    [L(line(3.5, 20.5, 20.5, 20.5)), L("M3.5 15.5c3.5 0 4-8 8-8s5 6 9 6")],
    ["SsidChart"]
  ),
  g("Functions", [L("M17.5 5H7l6 7-6 7h10.5")], ["Functions"]),
];
