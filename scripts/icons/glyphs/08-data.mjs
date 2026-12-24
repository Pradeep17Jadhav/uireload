/** Tables, panels, more charts, and the household and money things a finance app names. */
import { F, G, K, KF, L, S, arc, at, circle, dot, g, line, poly, polygon, rect } from "../lib.mjs";

const panel = rect(3, 4, 18, 16, 2.2);
const axes = line(3.5, 3.5, 3.5, 20.5, 20.5, 20.5);

/** The rest of a table, open towards the column that is pinned. */
const restAfter = "M12.5 4H19a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6.5";
const restBefore = "M11.5 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6.5";

const radarWeb = polygon(5, 12, 12.6, 9.6);
const radarShape = [
  [0, 6.2],
  [1, 3.4],
  [2, 5.6],
  [3, 3.2],
  [4, 5.2],
].flatMap(([corner, reach]) => at(12, 12.6, reach, -90 + corner * 72));

export default [
  /* ---- Tables ---- */
  g(
    "FilterOff",
    [
      S(poly(3.5, 4.5, 20.5, 4.5, 14, 12.5, 14, 19, 10, 21, 10, 12.5)),
      G(line(4.9, 2.1, 21.9, 19.1)),
      L(line(3.5, 3.5, 20.5, 20.5)),
    ],
    ["FilterAltOff", "FilterListOff"]
  ),
  g(
    "RowHeight",
    [
      L(line(5.5, 4.5, 5.5, 19.5)),
      L(line(3, 7, 5.5, 4.5, 8, 7)),
      L(line(3, 17, 5.5, 19.5, 8, 17)),
      L(line(12, 6, 21, 6)),
      L(line(12, 12, 21, 12)),
      L(line(12, 18, 21, 18)),
    ],
    ["Height", "FormatLineSpacing", "DensityMedium", "DensitySmall", "DensityLarge"]
  ),
  g(
    "RowGroup",
    [
      S(rect(3, 4, 18, 5, 1.6)),
      L(line(5.5, 9, 5.5, 18.5, 9, 18.5)),
      L(line(5.5, 13.5, 9, 13.5)),
      L(line(12, 13.5, 21, 13.5)),
      L(line(12, 18.5, 21, 18.5)),
    ],
    ["Workspaces"]
  ),
  g(
    "RowAdd",
    [S(rect(3, 4, 18, 7, 1.6)), L(line(12, 14.5, 12, 20.5)), L(line(9, 17.5, 15, 17.5))],
    ["PlaylistAdd"]
  ),
  g("ColumnAdd", [
    S(rect(3, 3, 7, 18, 1.6)),
    L(line(16.5, 9, 16.5, 15)),
    L(line(13.5, 12, 19.5, 12)),
  ]),
  g("ColumnPinStart", [S(rect(3, 4, 6, 16, 1.6)), L(restAfter), L(line(12.5, 12, 21, 12))]),
  g("ColumnPinEnd", [S(rect(15, 4, 6, 16, 1.6)), L(restBefore), L(line(3, 12, 11.5, 12))]),
  g("ListTree", [
    L(line(9, 5, 21, 5)),
    L(line(13, 12, 21, 12)),
    L(line(13, 19, 21, 19)),
    L("M5 7.5V17a2 2 0 0 0 2 2h2"),
    L(line(5, 12, 9, 12)),
    F(dot(5, 5, 1.6)),
  ]),
  g(
    "Diff",
    [
      S(rect(4.5, 3, 15, 18, 2.2)),
      K(line(12, 6.5, 12, 11.5)),
      K(line(9.5, 9, 14.5, 9)),
      K(line(9.5, 16, 14.5, 16)),
    ],
    ["Difference", "Compare"]
  ),
  g(
    "Stamp",
    [
      S(
        "M12 3a3.6 3.6 0 0 1 2.7 6c-.8.9-1 2-.9 3.5H18a2 2 0 0 1 2 2V16H4v-1.5a2 2 0 0 1 2-2h4.2c.1-1.5-.1-2.6-.9-3.5A3.6 3.6 0 0 1 12 3Z"
      ),
      L(line(4.5, 20.5, 19.5, 20.5)),
    ],
    ["Approval"]
  ),

  /* ---- Panels and playback ---- */
  g(
    "SidebarOpen",
    [S(panel), K(line(9, 4, 9, 20)), K(line(13.5, 9, 16.5, 12, 13.5, 15))],
    ["ViewSidebar"]
  ),
  g("SidebarClose", [S(panel), K(line(9, 4, 9, 20)), K(line(16.5, 9, 13.5, 12, 16.5, 15))]),
  g("Columns", [S(rect(3, 4, 7.6, 16, 1.6)), S(rect(13.4, 4, 7.6, 16, 1.6))], ["VerticalSplit"]),
  g(
    "PlayCircle",
    [S(circle(12, 12, 9)), KF(poly(10, 8.4, 15.8, 12, 10, 15.6))],
    ["PlayCircle", "PlayCircleOutline", "SmartDisplay"]
  ),
  g("StepForward", [L(line(5.5, 5, 5.5, 19)), S(poly(9.5, 5, 19.5, 12, 9.5, 19))]),
  g("StepBack", [L(line(18.5, 5, 18.5, 19)), S(poly(14.5, 5, 4.5, 12, 14.5, 19))]),

  /* ---- Charts ---- */
  g(
    "ScatterChart",
    [
      L(axes),
      F(dot(8, 15.5, 1.5)),
      F(dot(10.5, 9.5, 1.5)),
      F(dot(14.5, 13, 1.5)),
      F(dot(18.5, 6.5, 1.5)),
    ],
    ["ScatterPlot", "BubbleChart"]
  ),
  g(
    "HeatmapChart",
    [
      S(rect(3, 3, 18, 18, 2.2)),
      K(line(9, 3, 9, 21)),
      K(line(15, 3, 15, 21)),
      K(line(3, 9, 21, 9)),
      K(line(3, 15, 21, 15)),
      KF(dot(12, 6, 1.2)),
      KF(dot(18, 12, 1.2)),
      KF(dot(6, 18, 1.2)),
    ],
    ["CalendarViewWeek", "Grid4x4"]
  ),
  g(
    "Gauge",
    [S(`${arc(12, 13.5, 9, 145, 395)}Z`), K(line(12, 13.5, 15.6, 9.4)), KF(dot(12, 13.5, 1.5))],
    ["Speed", "NetworkCheck"]
  ),
  g("RadarChart", [S(radarWeb), K(poly(...radarShape))], ["Radar"]),
  g(
    "WaterfallChart",
    [
      S(rect(3, 13.5, 4.2, 7, 1)),
      S(rect(9.9, 8.5, 4.2, 7, 1)),
      S(rect(16.8, 3.5, 4.2, 7, 1)),
      L(line(7.2, 13.5, 9.9, 13.5)),
      L(line(14.1, 8.5, 16.8, 8.5)),
    ],
    ["WaterfallChart"]
  ),
  g(
    "FunnelChart",
    [
      S(poly(3, 3.5, 21, 3.5, 18.6, 8.5, 5.4, 8.5)),
      S(poly(6.6, 11, 17.4, 11, 15.4, 15.2, 8.6, 15.2)),
      S(poly(9.8, 17.7, 14.2, 17.7, 13, 20.5, 11, 20.5)),
    ],
    []
  ),

  /* ---- Money and places ---- */
  g(
    "Scales",
    [
      L(line(12, 3.5, 12, 20.5)),
      L(line(7.5, 20.5, 16.5, 20.5)),
      L(line(5.5, 6.5, 18.5, 6.5)),
      L(line(2.6, 14, 5.5, 6.5, 8.4, 14)),
      L(line(15.6, 14, 18.5, 6.5, 21.4, 14)),
      S("M2.5 14h6a3 3 0 0 1-6 0Z"),
      S("M15.5 14h6a3 3 0 0 1-6 0Z"),
    ],
    ["Balance"]
  ),
  g("HandCoin", [
    S(circle(13, 7.2, 4.4)),
    K(line(13, 5.4, 13, 9)),
    L("M2.5 14h3l4 1.5h3.5a1.5 1.5 0 0 1 0 3H9.5"),
    L("M13 18.5h3.2l4.5-3.3a1.4 1.4 0 0 0-1.6-2.3l-3.5 2.6"),
    L("M2.5 20.5h3.5l4.5.7"),
  ]),
  g(
    "Newspaper",
    [
      S("M5 4h11a1 1 0 0 1 1 1v13a2 2 0 0 0 2 2H5.5a2 2 0 0 1-2-2V5.5A1.5 1.5 0 0 1 5 4Z"),
      S("M17 9h2.5A1.5 1.5 0 0 1 21 10.5V18a2 2 0 0 1-4 0Z"),
      K(line(6.8, 8, 13.7, 8)),
      K(line(6.8, 12, 13.7, 12)),
      K(line(6.8, 16, 11, 16)),
    ],
    ["Newspaper"]
  ),
  g(
    "Rocket",
    [
      S("M12 2.5c3.6 2.6 5 6 5 9.5l-1.5 5h-7L7 12c0-3.5 1.4-6.9 5-9.5Z"),
      K(circle(12, 9.6, 1.9)),
      L(line(7.2, 12.6, 4, 15.8, 4, 19.5, 8.3, 16.5)),
      L(line(16.8, 12.6, 20, 15.8, 20, 19.5, 15.7, 16.5)),
      L(line(12, 19.5, 12, 21.5)),
    ],
    ["RocketLaunch", "Rocket"]
  ),
  g(
    "Cottage",
    [
      S("M5 10.5 12 4.5l7 6v10H5Z"),
      L(line(2.5, 12.6, 12, 4.5, 21.5, 12.6)),
      L(line(17, 8.5, 17, 4)),
      K(circle(12, 11, 1.5)),
      K("M9.8 20.5v-4.3h4.4v4.3"),
    ],
    ["Cottage", "House", "Villa"]
  ),
  g(
    "Bread",
    [
      S(
        "M6.3 4.5h11.4a3.3 3.3 0 0 1 1.8 6V18a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-7.5a3.3 3.3 0 0 1 1.8-6Z"
      ),
      K(line(9, 9.5, 9, 12)),
      K(line(12, 9.5, 12, 12)),
      K(line(15, 9.5, 15, 12)),
    ],
    ["FreeBreakfast", "BreakfastDining", "BakeryDining"]
  ),
  g(
    "TheaterMasks",
    [
      S("M3 4.5c3.3 1.2 7.7 1.2 11 0v6.3a5.5 5.5 0 0 1-11 0Z"),
      KF(dot(6.5, 8.6, 0.9)),
      KF(dot(10.5, 8.6, 0.9)),
      K("M6.3 11.3a2.5 2.5 0 0 0 4.4 0"),
      L("M17 9.4c1.3.1 2.7-.1 4-.5v6a5.5 5.5 0 0 1-9.9 3.3"),
      F(dot(17.5, 13, 0.9)),
      L("M14.5 17.3a2.3 2.3 0 0 1 3.6-.4"),
    ],
    ["TheaterComedy"]
  ),
];
