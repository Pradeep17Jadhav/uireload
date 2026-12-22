/** Chart drawing tools and trading. */
import { F, K, L, S, circle, dot, ellipse, g, head, line, poly, polygon, rect } from "../lib.mjs";

const handle = (x, y) => F(dot(x, y, 1.9));

export default [
  g("TrendLine", [L(line(5, 18, 18, 5)), handle(5, 18), handle(18, 5)], []),
  g("Ray", [L(line(4.5, 18.5, 21, 4)), handle(4.5, 18.5), handle(11.2, 12.6)], []),
  g("ExtendedLine", [L(line(2.5, 19.5, 21.5, 4.5)), handle(8, 15.2), handle(16, 8.8)], []),
  g("HorizontalLine", [L(line(3, 12, 21, 12)), handle(12, 12)], []),
  g("VerticalLine", [L(line(12, 3, 12, 21)), handle(12, 12)], []),
  g("CrossLine", [L(line(3, 12, 21, 12)), L(line(12, 3, 12, 21)), handle(12, 12)], []),
  g(
    "ParallelChannel",
    [
      L(line(3, 11, 15, 4)),
      L(line(9, 20, 21, 13)),
      L("M6 15.5l1.5-.9M10 13.2l1.5-.9M14 10.9l1.5-.9M18 8.6l.5-.3"),
    ],
    []
  ),
  g("ShapeRectangle", [L(rect(5, 6, 14, 12, 0.5)), handle(5, 6), handle(19, 18)], ["CropDin"]),
  /* Plain shapes for a shape picker: outline only, no drag handles. */
  g("ShapeLine", [L(line(4.5, 19.5, 19.5, 4.5))], []),
  g("ShapeArrow", [L(line(4.5, 19.5, 19.5, 4.5)), L(head(19.5, 4.5, -45, 7))], []),
  g("ShapeRoundedRectangle", [L(rect(3, 5.5, 18, 13, 4))], []),
  g("ShapeEllipse", [L(ellipse(12, 12, 9, 6))], []),
  g("ShapeTriangle", [L(poly(12, 4, 21, 19.6, 3, 19.6))], ["ChangeHistory"]),
  g(
    "ShapeHeart",
    [L("M12 20C6.4 16 3 12.9 3 8.8a4.7 4.7 0 0 1 9-2a4.7 4.7 0 0 1 9 2C21 12.9 17.6 16 12 20Z")],
    []
  ),
  g("ShapeZigzag", [L(line(3, 15.5, 7.5, 8.5, 12, 15.5, 16.5, 8.5, 21, 15.5))], []),
  g("ShapeHexagon", [L(polygon(6, 12, 12, 9.25, 0))], ["Hexagon"]),
  g("ShapePentagon", [L(polygon(5, 12, 12.9, 9.4))], ["Pentagon"]),
  g("ShapeSemicircle", [L("M3 16.5a9 9 0 0 1 18 0Z")], []),
  g(
    "ShapeCube",
    [L(polygon(6, 12, 12, 9)), L(line(4.21, 7.5, 12, 12, 19.79, 7.5)), L(line(12, 12, 12, 21))],
    []
  ),
  g("ShapeCylinder", [L(ellipse(12, 6, 7, 2.8)), L("M5 6v12a7 2.8 0 0 0 14 0V6")], []),
  g(
    "Polyline",
    [L(line(4, 16, 8, 11, 12, 14, 16, 7, 20, 11)), handle(4, 16), handle(12, 14), handle(20, 11)],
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
      L(line(4, 6, 16, 6)),
      L(line(8, 12, 20, 12)),
      L(line(4, 18, 16, 18)),
      handle(19, 6),
      handle(5, 12),
      handle(19, 18),
    ],
    []
  ),
  g("LongPosition", [S(circle(12, 12, 9)), K(line(8, 14, 12, 9, 16, 14))], []),
  g("ShortPosition", [S(circle(12, 12, 9)), K(line(8, 10, 12, 15, 16, 10))], []),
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
