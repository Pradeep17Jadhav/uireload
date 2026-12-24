/** Arrows, chevrons and the everyday actions. */
import {
  F,
  G,
  K,
  KF,
  L,
  O,
  S,
  arc,
  at,
  circle,
  dot,
  g,
  head,
  join,
  line,
  poly,
  rect,
} from "../lib.mjs";

/** An arc with a head at its end, travelling clockwise when a1 > a0. */
const arcArrow = (cx, cy, r, a0, a1, len = 4) => {
  const [x, y] = at(cx, cy, r, a1);
  const dir = a1 > a0 ? a1 + 90 : a1 - 90;
  return join(arc(cx, cy, r, a0, a1), head(x, y, dir, len));
};

export default [
  g("ChevronDown", [L(line(6, 9, 12, 15, 18, 9))], ["ExpandMore", "KeyboardArrowDown"]),
  g("ChevronUp", [L(line(6, 15, 12, 9, 18, 15))], ["ExpandLess", "KeyboardArrowUp"]),
  g(
    "ChevronLeft",
    [L(line(15, 6, 9, 12, 15, 18))],
    ["ChevronLeft", "KeyboardArrowLeft", "NavigateBefore"]
  ),
  g(
    "ChevronRight",
    [L(line(9, 6, 15, 12, 9, 18))],
    ["ChevronRight", "KeyboardArrowRight", "NavigateNext"]
  ),
  g(
    "ChevronsLeft",
    [L(line(18, 7, 13, 12, 18, 17)), L(line(11, 7, 6, 12, 11, 17))],
    ["KeyboardDoubleArrowLeft"]
  ),
  g(
    "ChevronsRight",
    [L(line(6, 7, 11, 12, 6, 17)), L(line(13, 7, 18, 12, 13, 17))],
    ["KeyboardDoubleArrowRight"]
  ),
  g(
    "ChevronsUpDown",
    [L(line(7, 9.5, 12, 4.5, 17, 9.5)), L(line(7, 14.5, 12, 19.5, 17, 14.5))],
    ["UnfoldMore"]
  ),
  g("ArrowRight", [L(line(4, 12, 20, 12)), L(head(20, 12, 0, 7))], ["ArrowForward", "East"]),
  g("ArrowLeft", [L(line(20, 12, 4, 12)), L(head(4, 12, 180, 7))], ["ArrowBack", "West"]),
  g("ArrowUp", [L(line(12, 20, 12, 4)), L(head(12, 4, -90, 7))], ["ArrowUpward", "North"]),
  g("ArrowDown", [L(line(12, 4, 12, 20)), L(head(12, 20, 90, 7))], ["ArrowDownward", "South"]),
  g(
    "ArrowLeftRight",
    [
      L(line(3, 12, 21, 12)),
      L(line(7.2, 7.8, 3, 12, 7.2, 16.2)),
      L(line(16.8, 7.8, 21, 12, 16.8, 16.2)),
    ],
    ["SettingsEthernet", "WidthFull"]
  ),
  g(
    "BlockArrowUp",
    [S(poly(12, 3.5, 19.5, 11.5, 15, 11.5, 15, 20.5, 9, 20.5, 9, 11.5, 4.5, 11.5))],
    []
  ),
  g(
    "BlockArrowDown",
    [S(poly(12, 20.5, 19.5, 12.5, 15, 12.5, 15, 3.5, 9, 3.5, 9, 12.5, 4.5, 12.5))],
    []
  ),
  g(
    "ArrowUpRight",
    [L(line(6, 18, 18, 6)), L(line(8, 6, 18, 6, 18, 16))],
    ["ArrowOutward", "NorthEast", "CallMade"]
  ),
  g(
    "ArrowDownLeft",
    [L(line(18, 6, 6, 18)), L(line(6, 8, 6, 18, 16, 18))],
    ["SouthWest", "CallReceived"]
  ),
  g("ArrowDownRight", [L(line(6, 6, 18, 18)), L(line(18, 8, 18, 18, 8, 18))], ["SouthEast"]),
  g("ArrowUpLeft", [L(line(18, 18, 6, 6)), L(line(6, 16, 6, 6, 16, 6))], ["NorthWest"]),
  g("FirstPage", [L(line(6, 6, 6, 18)), L(line(17, 6, 11, 12, 17, 18))], ["FirstPage"]),
  g("LastPage", [L(line(18, 6, 18, 18)), L(line(7, 6, 13, 12, 7, 18))], ["LastPage"]),
  g(
    "SwapHoriz",
    [
      L(line(4, 8.5, 19, 8.5)),
      L(head(19, 8.5, 0, 4)),
      L(line(20, 15.5, 5, 15.5)),
      L(head(5, 15.5, 180, 4)),
    ],
    ["SwapHoriz"]
  ),
  g(
    "SwapVert",
    [
      L(line(8.5, 20, 8.5, 5)),
      L(head(8.5, 5, -90, 4)),
      L(line(15.5, 4, 15.5, 19)),
      L(head(15.5, 19, 90, 4)),
    ],
    ["SwapVert", "ImportExport"]
  ),
  g(
    "CompareArrows",
    [
      L(line(3.5, 8.5, 15, 8.5)),
      L(line(11.5, 5, 15, 8.5, 11.5, 12)),
      L(line(20.5, 15.5, 9, 15.5)),
      L(line(12.5, 12, 9, 15.5, 12.5, 19)),
    ],
    ["CompareArrows"]
  ),
  g(
    "Split",
    [
      L(line(12, 21, 12, 12, 6, 5)),
      L(line(12, 12, 18, 5)),
      L(line(6, 9.5, 6, 5, 10.5, 5)),
      L(line(18, 9.5, 18, 5, 13.5, 5)),
    ],
    ["CallSplit"]
  ),
  g(
    "Merge",
    [
      L(line(6, 4, 6, 8, 12, 14, 12, 20)),
      L(line(18, 4, 18, 8, 12, 14)),
      L(line(8.5, 17.5, 12, 21, 15.5, 17.5)),
    ],
    ["CallMerge", "MergeType"]
  ),
  g(
    "Return",
    [L("M19 5v6a3 3 0 0 1-3 3H5"), L(line(9, 10, 5, 14, 9, 18))],
    ["KeyboardReturn", "SubdirectoryArrowLeft"]
  ),
  g("Undo", [L(line(9, 5, 4.5, 9.5, 9, 14)), L("M4.5 9.5H15a5 5 0 0 1 0 10h-4")], ["Undo"]),
  g("Redo", [L(line(15, 5, 19.5, 9.5, 15, 14)), L("M19.5 9.5H9a5 5 0 0 0 0 10h4")], ["Redo"]),
  g("Reply", [L(line(10, 5.5, 4, 11.5, 10, 17.5)), L("M4 11.5h9a7 7 0 0 1 7 7v1")], ["Reply"]),
  g(
    "ReplyAll",
    [
      L(line(12, 5.5, 6, 11.5, 12, 17.5)),
      L(line(8, 5.5, 2, 11.5, 8, 17.5)),
      L("M6 11.5h8a7 7 0 0 1 7 7v1"),
    ],
    ["ReplyAll"]
  ),
  g(
    "Forward",
    [L(line(14, 5.5, 20, 11.5, 14, 17.5)), L("M20 11.5h-9a7 7 0 0 0-7 7v1")],
    ["Forward", "Shortcut"]
  ),
  g("Refresh", [L(arcArrow(12, 12, 8, -20, 280))], ["Refresh", "Replay", "Cached"]),
  g(
    "Sync",
    [L(arcArrow(12, 12, 8, 195, 330)), L(arcArrow(12, 12, 8, 15, 150))],
    ["Autorenew", "Sync", "Loop"]
  ),
  g(
    "Repeat",
    [
      L("M4 12V9.5A2.5 2.5 0 0 1 6.5 7H19"),
      L(line(16, 4, 19, 7, 16, 10)),
      L("M20 12v2.5a2.5 2.5 0 0 1-2.5 2.5H5"),
      L(line(8, 14, 5, 17, 8, 20)),
    ],
    ["Repeat"]
  ),
  g(
    "History",
    [L(arcArrow(12, 12, 8.5, 130, -170, 3.5)), L(line(12, 7.5, 12, 12, 15, 14))],
    ["History", "Restore", "Update"]
  ),
  g("Add", [L(line(12, 5, 12, 19)), L(line(5, 12, 19, 12))], ["Add"]),
  g("Remove", [L(line(5, 12, 19, 12))], ["Remove", "HorizontalRule"]),
  g("Close", [L(line(6, 6, 18, 18)), L(line(18, 6, 6, 18))], ["Close", "Clear"]),
  g("Check", [L(line(4.5, 12.5, 9.5, 17.5, 19.5, 6.5))], ["Check", "Done"]),
  g(
    "CheckDouble",
    [L(line(2.5, 12.5, 7, 17, 16.5, 6.5)), L(line(12, 16, 13, 17, 22, 7))],
    ["DoneAll"]
  ),
  g(
    "AddCircle",
    [S(circle(12, 12, 9)), K(line(12, 8, 12, 16)), K(line(8, 12, 16, 12))],
    ["AddCircle", "AddCircleOutline", "ControlPoint"]
  ),
  g(
    "RemoveCircle",
    [S(circle(12, 12, 9)), K(line(8, 12, 16, 12))],
    ["RemoveCircle", "RemoveCircleOutline", "DoNotDisturbOn"]
  ),
  g(
    "CheckCircle",
    [S(circle(12, 12, 9)), K(line(8, 12.3, 11, 15.3, 16.2, 9.6))],
    ["CheckCircle", "CheckCircleOutline", "TaskAlt"]
  ),
  g(
    "Cancel",
    [S(circle(12, 12, 9)), K(line(9, 9, 15, 15)), K(line(15, 9, 9, 15))],
    ["Cancel", "HighlightOff"]
  ),
  g("Block", [L(circle(12, 12, 9)), L(line(5.7, 5.7, 18.3, 18.3))], ["Block", "DoNotDisturb"]),
  g(
    "Info",
    [S(circle(12, 12, 9)), K(line(12, 11, 12, 16.5)), KF(dot(12, 7.8))],
    ["Info", "InfoOutlined"]
  ),
  g(
    "Help",
    [
      S(circle(12, 12, 9)),
      K("M9.4 9.6a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.3-2.6 3.9"),
      KF(dot(12, 17.2)),
    ],
    ["Help", "HelpOutline", "Quiz"]
  ),
  g(
    "Error",
    [S(circle(12, 12, 9)), K(line(12, 7.5, 12, 12.8)), KF(dot(12, 16.3))],
    ["Error", "ErrorOutline"]
  ),
  g(
    "Warning",
    [S(poly(12, 3.6, 21.4, 19.8, 2.6, 19.8)), K(line(12, 9.6, 12, 13.8)), KF(dot(12, 16.9))],
    ["Warning", "WarningAmber", "ReportProblem"]
  ),
  g(
    "Report",
    [
      S(poly(8.3, 3, 15.7, 3, 21, 8.3, 21, 15.7, 15.7, 21, 8.3, 21, 3, 15.7, 3, 8.3)),
      K(line(12, 7.5, 12, 12.8)),
      KF(dot(12, 16.3)),
    ],
    ["Report", "GppMaybe"]
  ),
  g(
    "Menu",
    [L(line(4, 6.5, 20, 6.5)), L(line(4, 12, 20, 12)), L(line(4, 17.5, 20, 17.5))],
    ["Menu"]
  ),
  g(
    "MenuOpen",
    [
      L(line(4, 6.5, 15, 6.5)),
      L(line(4, 12, 12, 12)),
      L(line(4, 17.5, 15, 17.5)),
      L(line(20, 8.5, 16.5, 12, 20, 15.5)),
    ],
    ["MenuOpen"]
  ),
  g("MenuAlignEnd", [
    L(line(4, 6.5, 20, 6.5)),
    L(line(4, 12, 20, 12)),
    L(line(11, 17.5, 20, 17.5)),
  ]),
  g("MoreHoriz", [F(dot(5.5, 12, 1.7)), F(dot(12, 12, 1.7)), F(dot(18.5, 12, 1.7))], ["MoreHoriz"]),
  g("MoreVert", [F(dot(12, 5.5, 1.7)), F(dot(12, 12, 1.7)), F(dot(12, 18.5, 1.7))], ["MoreVert"]),
  g(
    "DragHandle",
    [
      F(dot(9, 6, 1.4)),
      F(dot(15, 6, 1.4)),
      F(dot(9, 12, 1.4)),
      F(dot(15, 12, 1.4)),
      F(dot(9, 18, 1.4)),
      F(dot(15, 18, 1.4)),
    ],
    ["DragIndicator", "DragHandle"]
  ),
  g("Search", [L(circle(10.5, 10.5, 6.5)), L(line(15.3, 15.3, 20, 20))], ["Search"]),
  g(
    "ZoomIn",
    [
      L(circle(10.5, 10.5, 6.5)),
      L(line(15.3, 15.3, 20, 20)),
      L(line(10.5, 7.8, 10.5, 13.2)),
      L(line(7.8, 10.5, 13.2, 10.5)),
    ],
    ["ZoomIn"]
  ),
  g(
    "ZoomOut",
    [L(circle(10.5, 10.5, 6.5)), L(line(15.3, 15.3, 20, 20)), L(line(7.8, 10.5, 13.2, 10.5))],
    ["ZoomOut"]
  ),
  g(
    "Download",
    [
      L(line(12, 4, 12, 15)),
      L(line(7.5, 10.5, 12, 15, 16.5, 10.5)),
      L("M4 15.5v2.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.5"),
    ],
    ["Download", "FileDownload", "GetApp"]
  ),
  g(
    "Upload",
    [
      L(line(12, 15, 12, 4)),
      L(line(7.5, 8.5, 12, 4, 16.5, 8.5)),
      L("M4 15.5v2.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2.5"),
    ],
    ["Upload", "FileUpload", "Publish"]
  ),
  g(
    "ExternalLink",
    [
      L(line(14, 4, 20, 4, 20, 10)),
      L(line(20, 4, 11, 13)),
      L("M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"),
    ],
    ["OpenInNew", "Launch"]
  ),
  g(
    "Logout",
    [
      L("M10 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H10"),
      L(line(10, 12, 20, 12)),
      L(line(16, 8, 20, 12, 16, 16)),
    ],
    ["Logout", "ExitToApp"]
  ),
  g(
    "Login",
    [
      L("M14 4h3.5A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5H14"),
      L(line(4, 12, 14, 12)),
      L(line(10, 8, 14, 12, 10, 16)),
    ],
    ["Login"]
  ),
  g(
    "Share",
    [
      S(circle(17.5, 5.5, 2.6)),
      S(circle(6.5, 12, 2.6)),
      S(circle(17.5, 18.5, 2.6)),
      L(line(8.8, 10.7, 15.2, 6.8)),
      L(line(8.8, 13.3, 15.2, 17.2)),
    ],
    ["Share"]
  ),
  g(
    "Link",
    [
      L("M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"),
      L("M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"),
    ],
    ["Link", "InsertLink"]
  ),
  g(
    "LinkOff",
    [
      L("M14.6 9.4a4.5 4.5 0 0 1 1.8 1.1M19.4 11l-1.5 1.5M12.2 5.8l.8-.8a4.5 4.5 0 0 1 6.4 6"),
      L("M9.4 14.6a4.5 4.5 0 0 1-1.8-1.1M4.6 13l1.5-1.5M11.8 18.2l-.8.8a4.5 4.5 0 0 1-6.4-6"),
      L(line(4, 4, 20, 20)),
    ],
    ["LinkOff"]
  ),
  g(
    "Copy",
    [
      S(rect(8.5, 8.5, 11.5, 11.5, 2)),
      L("M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"),
    ],
    ["ContentCopy", "FileCopy"]
  ),
  g(
    "Paste",
    [
      S(rect(5, 5, 14, 16, 2.2)),
      G(rect(8.5, 3, 7, 4.6, 1.4)),
      S(rect(9, 3, 6, 3.6, 1)),
      O(line(9, 11, 15, 11)),
    ],
    ["ContentPaste", "Assignment"]
  ),
  g(
    "Cut",
    [
      S(circle(6.5, 17.5, 2.7)),
      S(circle(17.5, 17.5, 2.7)),
      L(line(8.6, 15.6, 17.5, 4)),
      L(line(15.4, 15.6, 6.5, 4)),
    ],
    ["ContentCut"]
  ),
  g(
    "Edit",
    [
      S(poly(4, 20, 4.8, 16, 15.6, 5.2, 18.8, 8.4, 8, 19.2)),
      K(line(13.3, 7.5, 16.5, 10.7)),
      L(line(16.8, 4, 20, 7.2)),
    ],
    ["Edit", "Create", "ModeEdit"]
  ),
  g(
    "EditNote",
    [
      L(line(4, 7, 14, 7)),
      L(line(4, 11.5, 11, 11.5)),
      L(line(4, 16, 8, 16)),
      S(poly(11, 20, 11.5, 17.5, 18, 11, 20, 13, 13.5, 19.5)),
    ],
    ["EditNote"]
  ),
  g(
    "Delete",
    [
      L(line(4, 6.5, 20, 6.5)),
      L("M9 6.5V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v1.5"),
      S("M6 6.5h12l-1 12.2a2 2 0 0 1-2 1.8H9a2 2 0 0 1-2-1.8Z"),
      K(line(10, 10.5, 10, 16.5)),
      K(line(14, 10.5, 14, 16.5)),
    ],
    ["Delete", "DeleteOutline", "DeleteForever"]
  ),
  g(
    "Save",
    [
      S("M5 4h11l4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1Z"),
      K(rect(8, 4, 7, 4.5)),
      K(rect(7.5, 13, 9, 7)),
    ],
    ["Save"]
  ),
  g(
    "Print",
    [
      L("M7 9V4h10v5"),
      S("M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"),
      G(rect(6.5, 13, 11, 8.5)),
      S(rect(7, 13.5, 10, 7)),
      O(line(7, 13.5, 17, 13.5)),
    ],
    ["Print"]
  ),
  g("Filter", [S(poly(3.5, 4.5, 20.5, 4.5, 14, 12.5, 14, 19, 10, 21, 10, 12.5))], ["FilterAlt"]),
  g(
    "FilterList",
    [L(line(4, 7, 20, 7)), L(line(7, 12, 17, 12)), L(line(10, 17, 14, 17))],
    ["FilterList", "Sort"]
  ),
  g(
    "Tune",
    [
      L(line(4, 7, 7, 7)),
      L(line(11, 7, 20, 7)),
      L(line(4, 12, 13, 12)),
      L(line(17, 12, 20, 12)),
      L(line(4, 17, 6, 17)),
      L(line(10, 17, 20, 17)),
      S(circle(9, 7, 2)),
      S(circle(15, 12, 2)),
      S(circle(8, 17, 2)),
    ],
    ["Tune"]
  ),
  g(
    "SortAsc",
    [
      L(line(7, 19, 7, 5)),
      L(line(3.5, 8.5, 7, 5, 10.5, 8.5)),
      L(line(13, 7, 20, 7)),
      L(line(13, 12, 18, 12)),
      L(line(13, 17, 16, 17)),
    ],
    []
  ),
  g(
    "SortDesc",
    [
      L(line(7, 5, 7, 19)),
      L(line(3.5, 15.5, 7, 19, 10.5, 15.5)),
      L(line(13, 7, 20, 7)),
      L(line(13, 12, 18, 12)),
      L(line(13, 17, 16, 17)),
    ],
    ["SortByAlpha"]
  ),
  g(
    "Fullscreen",
    [
      L(line(4, 9, 4, 4, 9, 4)),
      L(line(15, 4, 20, 4, 20, 9)),
      L(line(20, 15, 20, 20, 15, 20)),
      L(line(9, 20, 4, 20, 4, 15)),
    ],
    ["Fullscreen", "CropFree"]
  ),
  g(
    "FullscreenExit",
    [
      L(line(4, 9, 9, 9, 9, 4)),
      L(line(15, 4, 15, 9, 20, 9)),
      L(line(20, 15, 15, 15, 15, 20)),
      L(line(9, 20, 9, 15, 4, 15)),
    ],
    ["FullscreenExit"]
  ),
  g(
    "OpenFull",
    [
      L(line(14, 4, 20, 4, 20, 10)),
      L(line(20, 4, 14, 10)),
      L(line(10, 20, 4, 20, 4, 14)),
      L(line(4, 20, 10, 14)),
    ],
    ["OpenInFull"]
  ),
  g(
    "CloseFull",
    [
      L(line(14, 4, 14, 10, 20, 10)),
      L(line(20, 4, 14, 10)),
      L(line(4, 14, 10, 14, 10, 20)),
      L(line(4, 20, 10, 14)),
    ],
    ["CloseFullscreen"]
  ),
  g(
    "Select",
    [
      L(
        "M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"
      ),
      L(line(11, 4, 13, 4)),
      L(line(11, 20, 13, 20)),
      L(line(4, 11, 4, 13)),
      L(line(20, 11, 20, 13)),
    ],
    ["SelectAll", "HighlightAlt"]
  ),
  g("Cursor", [S(poly(5, 3.5, 18.5, 12.5, 12.3, 13.7, 9.5, 19.6))], ["NearMe", "Mouse"]),
  g("Pointer", [S(poly(5.5, 4, 19, 10, 13, 12.5, 10.5, 19))], ["Navigation"]),
  g(
    "Power",
    [L(line(12, 3.5, 12, 11.5)), L(arc(12, 12.5, 8, -55, 235))],
    ["PowerSettingsNew", "Power"]
  ),
];
