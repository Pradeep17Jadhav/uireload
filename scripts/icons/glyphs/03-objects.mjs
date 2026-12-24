/** Files, documents, media, devices and interface objects. */
import { F, G, K, KF, L, O, S, circle, dot, ellipse, g, line, poly, rect } from "../lib.mjs";

const page = "M6 2.8h8l5 5V19a2.2 2.2 0 0 1-2.2 2.2H6A2.2 2.2 0 0 1 3.8 19V5A2.2 2.2 0 0 1 6 2.8Z";
const fold = "M13.5 3v3.8a1.2 1.2 0 0 0 1.2 1.2h4";
const folder = "M3 7a2 2 0 0 1 2-2h4.2l2 2.2H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z";

export default [
  g("File", [S(page), K(fold)], ["InsertDriveFile"]),
  g(
    "FileText",
    [S(page), K(fold), K(line(7.5, 12, 15, 12)), K(line(7.5, 15.5, 13, 15.5))],
    ["TextSnippet", "Description"]
  ),
  g(
    "FileUpload",
    [S(page), K(fold), K(line(11.5, 18, 11.5, 11.5)), K(line(9, 14, 11.5, 11.5, 14, 14))],
    ["UploadFile"]
  ),
  g(
    "FileDownload",
    [S(page), K(fold), K(line(11.5, 11, 11.5, 17.5)), K(line(9, 15, 11.5, 17.5, 14, 15))],
    ["SimCardDownload"]
  ),
  g(
    "Article",
    [
      S(rect(4, 3, 16, 18, 2.2)),
      K(line(8, 8, 16, 8)),
      K(line(8, 12, 16, 12)),
      K(line(8, 16, 13, 16)),
    ],
    ["Article", "Feed"]
  ),
  g(
    "Note",
    [
      S("M6 3.5h12a2 2 0 0 1 2 2V15l-5.5 5.5H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z"),
      K("M14.5 20.3V16a1 1 0 0 1 1-1h4.3"),
      K(line(8, 8.5, 16, 8.5)),
      K(line(8, 12, 13, 12)),
    ],
    ["StickyNote2", "Notes"]
  ),
  g(
    "Receipt",
    [
      S(
        "M5 3l2 1.4L9 3l2 1.4L13 3l2 1.4L17 3l2 1.4V21l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L7 21l-2-1.4Z"
      ),
      K(line(8.5, 9, 15.5, 9)),
      K(line(8.5, 12.5, 15.5, 12.5)),
      K(line(8.5, 16, 12.5, 16)),
    ],
    ["Receipt"]
  ),
  g(
    "ReceiptLong",
    [
      S("M7 2.5h11a2 2 0 0 1 2 2v14.5a2.5 2.5 0 0 1-2.5 2.5H6.5A2.5 2.5 0 0 1 4 19v-2h3Z"),
      O("M4 17h11v2a2.5 2.5 0 0 0 2.5 2.5"),
      K(line(10, 7, 16.5, 7)),
      K(line(10, 10.5, 16.5, 10.5)),
      K(line(10, 14, 14, 14)),
    ],
    ["ReceiptLong"]
  ),
  g("Folder", [S(folder)], ["Folder", "FolderOpen"]),
  g("FolderAdd", [S(folder), K(line(12, 10, 12, 16)), K(line(9, 13, 15, 13))], ["CreateNewFolder"]),
  g(
    "Archive",
    [
      S(rect(3, 4, 18, 5, 1.5)),
      S("M4.5 9h15v9a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2Z"),
      G(line(3, 9.5, 21, 9.5)),
      K(line(10, 13, 14, 13)),
    ],
    ["Archive", "Inventory2"]
  ),
  g("Bookmark", [S("M6 3.5h12v17l-6-4.2-6 4.2Z")], ["Bookmark", "BookmarkBorder"]),
  g(
    "BookmarkAdd",
    [
      S("M5 3.5h9.5v17l-4.75-3.6L5 20.5Z"),
      L(line(19, 3.5, 19, 9.5)),
      L(line(16.5, 6.5, 21.5, 6.5)),
    ],
    ["BookmarkAdd"]
  ),
  g(
    "Book",
    [
      S("M5 4.5A2 2 0 0 1 7 2.5h12v15H7a2 2 0 0 0-2 2Z"),
      L("M5 19.5a2 2 0 0 0 2 2h12v-4"),
      K(line(9, 7, 15, 7)),
    ],
    ["Book", "LocalLibrary"]
  ),
  g(
    "BookOpen",
    [
      S("M12 6.5C10 5 7 4.5 3 4.5v14c4 0 7 .5 9 2"),
      S("M12 6.5c2-1.5 5-2 9-2v14c-4 0-7 .5-9 2"),
      G(line(12, 6.5, 12, 20.5)),
    ],
    ["ImportContacts", "ChromeReaderMode", "MenuBook", "AutoStories"]
  ),
  g(
    "Image",
    [
      S(rect(3, 4, 18, 16, 2.2)),
      KF(circle(8.5, 9.5, 1.8)),
      K(line(3.5, 18, 9.5, 12.5, 13.5, 16, 16, 13.5, 20.5, 18)),
    ],
    ["Image", "Photo", "InsertPhoto", "Wallpaper"]
  ),
  g(
    "Camera",
    [
      S(
        "M4 7h3l1.8-2.5h6.4L17 7h3a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18V8.5A1.5 1.5 0 0 1 4 7Z"
      ),
      K(circle(12, 13, 3.6)),
    ],
    ["PhotoCamera", "CameraAlt"]
  ),
  g(
    "Video",
    [S(rect(2.5, 6, 13, 12, 2)), S(poly(15.5, 10.5, 21.5, 7, 21.5, 17, 15.5, 13.5))],
    ["Videocam", "VideoCall"]
  ),
  g(
    "Movie",
    [
      S(rect(3, 4, 18, 16, 2)),
      K(line(7.5, 4, 7.5, 20)),
      K(line(16.5, 4, 16.5, 20)),
      K(line(3, 9.5, 7.5, 9.5)),
      K(line(3, 14.5, 7.5, 14.5)),
      K(line(16.5, 9.5, 21, 9.5)),
      K(line(16.5, 14.5, 21, 14.5)),
    ],
    ["Movie", "LocalMovies", "Theaters"]
  ),
  g(
    "Music",
    [S(circle(7, 17.5, 3)), S(circle(17, 15.5, 3)), L("M10 17.5V5.5l10-2v12")],
    ["MusicNote", "LibraryMusic", "Audiotrack"]
  ),
  g("Album", [S(circle(12, 12, 9)), K(circle(12, 12, 2.5))], ["Album"]),
  g("Play", [S(poly(7, 4.5, 19, 12, 7, 19.5))], ["PlayArrow"]),
  g("Pause", [S(rect(6, 5, 4, 14, 1)), S(rect(14, 5, 4, 14, 1))], ["Pause", "PauseCircle"]),
  g("Stop", [S(rect(5.5, 5.5, 13, 13, 2))], ["Stop", "StopCircle"]),
  g("SkipNext", [S(poly(5, 5, 15, 12, 5, 19)), L(line(18.5, 5, 18.5, 19))], ["SkipNext"]),
  g("SkipPrevious", [S(poly(19, 5, 9, 12, 19, 19)), L(line(5.5, 5, 5.5, 19))], ["SkipPrevious"]),
  g(
    "FastForward",
    [S(poly(3, 6, 11.5, 12, 3, 18)), S(poly(12, 6, 20.5, 12, 12, 18))],
    ["FastForward"]
  ),
  g(
    "FastRewind",
    [S(poly(21, 6, 12.5, 12, 21, 18)), S(poly(12, 6, 3.5, 12, 12, 18))],
    ["FastRewind"]
  ),
  g(
    "Volume",
    [
      S(poly(3.5, 9, 7.5, 9, 12.5, 4.5, 12.5, 19.5, 7.5, 15, 3.5, 15)),
      L("M16 9a4.2 4.2 0 0 1 0 6"),
      L("M18.8 6.2a8.2 8.2 0 0 1 0 11.6"),
    ],
    ["VolumeUp"]
  ),
  g(
    "VolumeDown",
    [
      S(poly(3.5, 9, 7.5, 9, 12.5, 4.5, 12.5, 19.5, 7.5, 15, 3.5, 15)),
      L("M16 9a4.2 4.2 0 0 1 0 6"),
    ],
    ["VolumeDown"]
  ),
  g(
    "Mute",
    [
      S(poly(3.5, 9, 7.5, 9, 12.5, 4.5, 12.5, 19.5, 7.5, 15, 3.5, 15)),
      L(line(16, 9.5, 21, 14.5)),
      L(line(21, 9.5, 16, 14.5)),
    ],
    ["VolumeOff", "VolumeMute"]
  ),
  g(
    "Tv",
    [S(rect(2.5, 5.5, 19, 13, 2)), L(line(8, 2.5, 12, 5.5, 16, 2.5)), L(line(7, 21, 17, 21))],
    ["LiveTv", "Tv"]
  ),
  g(
    "Subscriptions",
    [
      L(line(6, 3.5, 18, 3.5)),
      L(line(4.5, 6.5, 19.5, 6.5)),
      S(rect(3, 9.5, 18, 11, 2)),
      K(poly(10.5, 12.5, 14.5, 15, 10.5, 17.5)),
    ],
    ["Subscriptions", "VideoLibrary"]
  ),
  g(
    "Computer",
    [S(rect(3, 4, 18, 12, 2)), L(line(12, 16, 12, 20)), L(line(8, 20, 16, 20))],
    ["Computer", "DesktopWindows", "Monitor"]
  ),
  // The UIReload logo: a U whose right arm is an i, with an upward triangle for its dot.
  g(
    "UIReloadLogo",
    [
      S(rect(2.4, 2.4, 19.2, 19.2, 5.4)),
      KF("M6.1 6.5h3v5.75a2.5 2.5 0 0 0 5 0V11.2h3v1.05a5.5 5.5 0 0 1-11 0Z"),
      KF(poly(15.6, 5.2, 18.4, 9.7, 12.8, 9.7)),
    ],
    ["UIReload"]
  ),
  g(
    "Chrome",
    [
      S(circle(12, 12, 9)),
      K(circle(12, 12, 4)),
      K(line(12, 8, 20.06, 8)),
      K(line(15.46, 14, 11.43, 20.98)),
      K(line(8.54, 14, 4.5, 7.02)),
    ],
    ["Chrome", "BrowserChrome"]
  ),
  // A cat looking out of the disc: its body runs off the lower edge, and its tail curls to the left.
  g(
    "GitHub",
    [
      S(circle(12, 12, 9)),
      KF(
        "M7.6 6.7c1.1 0 2.1.5 2.9 1.1a9 9 0 0 1 3 0c.8-.6 1.8-1.1 2.9-1.1.4 1 .4 2 .1 2.9.6.7.9 1.5.9 2.4 0 2.6-1.6 3.9-3.8 4.2.4.5.6 1.1.6 1.9v2.3h-4.4v-2.3c0-.8.2-1.4.6-1.9-2.2-.3-3.8-1.6-3.8-4.2 0-.9.3-1.7.9-2.4-.3-.9-.3-1.9.1-2.9Z"
      ),
      K("M7.2 16c1.1.1 1.2 1.9 2.8 1.9"),
    ],
    ["GitHub"]
  ),
  g(
    "LinkedIn",
    [
      S(rect(3, 3, 18, 18, 2.6)),
      KF(dot(7.6, 7.8, 1.2)),
      K(line(7.6, 11.2, 7.6, 16.6)),
      K(line(11.4, 11.2, 11.4, 16.6)),
      K("M11.4 13.8a2.6 2.6 0 0 1 5.2 0v2.8"),
    ],
    ["LinkedIn"]
  ),
  g(
    "Instagram",
    [S(rect(3, 3, 18, 18, 5)), K(circle(12, 12, 4)), KF(dot(16.9, 7.1))],
    ["Instagram"]
  ),
  g(
    "Telegram",
    [
      S(circle(12, 12, 9)),
      KF(poly(6.2, 11.9, 17.2, 7.4, 15.3, 16.8, 11.7, 14.2, 10, 16, 9.6, 13.2)),
    ],
    ["Telegram"]
  ),
  // Lines only: an open bracket around a bar, so there is nothing to fill.
  g(
    "LeetCode",
    [
      L("M13.6 3 5.6 11.2a3 3 0 0 0 0 4.2l3.9 4a3.6 3.6 0 0 0 5.1 0l2.2-2.2"),
      L("M9.2 7.5h2.8a3.6 3.6 0 0 1 2.6 1.1l2.2 2.2"),
      L(line(11, 14, 20, 14)),
    ],
    ["LeetCode"]
  ),
  g("Laptop", [S(rect(4.5, 5, 15, 10.5, 1.8)), L(line(2, 19, 22, 19))], ["Laptop", "LaptopMac"]),
  g(
    "Devices",
    [
      S(rect(2.5, 4.5, 14, 10, 1.6)),
      L(line(2.5, 18, 13, 18)),
      G(rect(14.5, 8.5, 7.5, 12.5, 2)),
      S(rect(15, 9, 6.5, 11.5, 1.6)),
    ],
    ["Devices", "DevicesOther"]
  ),
  g(
    "Keyboard",
    [
      S(rect(2.5, 6, 19, 12, 2)),
      KF(dot(6.5, 10, 0.9)),
      KF(dot(10, 10, 0.9)),
      KF(dot(14, 10, 0.9)),
      KF(dot(17.5, 10, 0.9)),
      K(line(8, 14.2, 16, 14.2)),
    ],
    ["Keyboard"]
  ),
  g("Mouse", [S(rect(6, 3, 12, 18, 6)), K(line(12, 7, 12, 10))], []),
  g(
    "Usb",
    [
      L(line(12, 3, 12, 19)),
      L(line(9.5, 5.5, 12, 3, 14.5, 5.5)),
      L("M12 14.5 7 11.5V9.5M12 12.5l5-2.5V8"),
      S(circle(12, 19.5, 1.8)),
      S(rect(5.8, 7.2, 2.4, 2.4, 0.4)),
      S(circle(17, 7, 1.2)),
    ],
    ["Usb"]
  ),
  g(
    "SdCard",
    [
      S("M9 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7Z"),
      K(line(10, 6.5, 10, 9)),
      K(line(13, 6.5, 13, 9)),
      K(line(16, 6.5, 16, 9)),
    ],
    ["SdCard", "SdStorage"]
  ),
  g(
    "Database",
    [
      S(ellipse(12, 6, 8, 3)),
      S("M4 6v12c0 1.66 3.58 3 8 3s8-1.34 8-3V6"),
      K("M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"),
      K("M4 6c0 1.66 3.58 3 8 3s8-1.34 8-3"),
    ],
    ["Storage"]
  ),
  g(
    "Dns",
    [
      S(rect(3, 4, 18, 7, 2)),
      S(rect(3, 13, 18, 7, 2)),
      KF(dot(7, 7.5)),
      KF(dot(7, 16.5)),
      K(line(11, 7.5, 17, 7.5)),
      K(line(11, 16.5, 17, 16.5)),
    ],
    ["Dns"]
  ),
  g(
    "Cloud",
    [S("M7 19a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.9 9a4.5 4.5 0 0 1-.4 10Z")],
    ["Cloud", "CloudQueue", "FilterDrama"]
  ),
  g(
    "CloudUpload",
    [
      S("M7 19a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.9 9a4.5 4.5 0 0 1-.4 10Z"),
      K(line(12, 16.5, 12, 11)),
      K(line(9.5, 13.3, 12, 10.8, 14.5, 13.3)),
    ],
    ["CloudUpload", "Backup"]
  ),
  g(
    "CloudDownload",
    [
      S("M7 19a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.9 9a4.5 4.5 0 0 1-.4 10Z"),
      K(line(12, 10.5, 12, 16)),
      K(line(9.5, 13.7, 12, 16.2, 14.5, 13.7)),
    ],
    ["CloudDownload"]
  ),
  g(
    "CloudDone",
    [
      S("M7 19a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.9 9a4.5 4.5 0 0 1-.4 10Z"),
      K(line(9, 13.5, 11.2, 15.7, 15, 11.8)),
    ],
    ["CloudDone"]
  ),
  g(
    "CloudOff",
    [
      S("M7 19a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.9 9a4.5 4.5 0 0 1-.4 10Z"),
      G(line(4.9, 2.1, 21.9, 19.1)),
      L(line(3.5, 3.5, 20.5, 20.5)),
    ],
    ["CloudOff"]
  ),
  g(
    "Table",
    [
      S(rect(3, 4, 18, 16, 2)),
      K(line(3, 9.5, 21, 9.5)),
      K(line(3, 14.8, 21, 14.8)),
      K(line(9.5, 9.5, 9.5, 20)),
    ],
    ["TableChart", "TableView", "TableRows"]
  ),
  g(
    "ViewColumn",
    [S(rect(3, 4, 18, 16, 2)), K(line(9, 4, 9, 20)), K(line(15, 4, 15, 20))],
    ["ViewColumn", "ViewWeek"]
  ),
  g(
    "GridView",
    [
      S(rect(3.5, 3.5, 7, 7, 1.6)),
      S(rect(13.5, 3.5, 7, 7, 1.6)),
      S(rect(3.5, 13.5, 7, 7, 1.6)),
      S(rect(13.5, 13.5, 7, 7, 1.6)),
    ],
    ["GridView", "Window"]
  ),
  g(
    "Dashboard",
    [
      S(rect(3.5, 3.5, 7, 9, 1.6)),
      S(rect(13.5, 3.5, 7, 5, 1.6)),
      S(rect(3.5, 15.5, 7, 5, 1.6)),
      S(rect(13.5, 11.5, 7, 9, 1.6)),
    ],
    ["Dashboard", "SpaceDashboard", "DashboardCustomize"]
  ),
  // The skeleton of a page: a header over a sidebar and the content.
  g(
    "Layout",
    [S(rect(3, 4, 18, 16, 2.2)), K(line(3, 9.3, 21, 9.3)), K(line(9.3, 9.3, 9.3, 20))],
    ["Web", "ViewQuilt"]
  ),
  g(
    "Apps",
    [
      S(rect(4, 4, 4, 4, 1)),
      S(rect(10, 4, 4, 4, 1)),
      S(rect(16, 4, 4, 4, 1)),
      S(rect(4, 10, 4, 4, 1)),
      S(rect(10, 10, 4, 4, 1)),
      S(rect(16, 10, 4, 4, 1)),
      S(rect(4, 16, 4, 4, 1)),
      S(rect(10, 16, 4, 4, 1)),
      S(rect(16, 16, 4, 4, 1)),
    ],
    ["Apps"]
  ),
  g(
    "ViewList",
    [
      S(rect(3.5, 4.5, 4, 4, 1)),
      S(rect(3.5, 10, 4, 4, 1)),
      S(rect(3.5, 15.5, 4, 4, 1)),
      L(line(11, 6.5, 20.5, 6.5)),
      L(line(11, 12, 20.5, 12)),
      L(line(11, 17.5, 20.5, 17.5)),
    ],
    ["ViewList", "List", "FormatListBulleted"]
  ),
  g(
    "Checklist",
    [
      L(line(3.5, 7, 5.5, 9, 9, 5.5)),
      L(line(3.5, 15, 5.5, 17, 9, 13.5)),
      L(line(12, 7.5, 20.5, 7.5)),
      L(line(12, 15.5, 20.5, 15.5)),
    ],
    ["Checklist", "Rule"]
  ),
  g(
    "FormatListNumbered",
    [
      L("M4 4.5h1.2V9M4 9h2.4M3.8 13.5a1.2 1.2 0 0 1 2.4 0c0 1.2-2.4 2.3-2.4 3.5h2.4"),
      L(line(10, 6.5, 20.5, 6.5)),
      L(line(10, 12, 20.5, 12)),
      L(line(10, 17.5, 20.5, 17.5)),
    ],
    ["FormatListNumbered"]
  ),
  g(
    "FormatQuote",
    [
      S(rect(4, 6.5, 6, 6, 1.5)),
      L("M10 11c0 3.5-1.5 5.5-4.5 6.5"),
      S(rect(13, 6.5, 6, 6, 1.5)),
      L("M19 11c0 3.5-1.5 5.5-4.5 6.5"),
    ],
    ["FormatQuote"]
  ),
  g(
    "FormatAlignLeft",
    [L(line(4, 6, 20, 6)), L(line(4, 10, 14, 10)), L(line(4, 14, 20, 14)), L(line(4, 18, 14, 18))],
    ["FormatAlignLeft"]
  ),
  g(
    "FormatAlignCenter",
    [L(line(4, 6, 20, 6)), L(line(7, 10, 17, 10)), L(line(4, 14, 20, 14)), L(line(7, 18, 17, 18))],
    ["FormatAlignCenter"]
  ),
  g(
    "FormatAlignRight",
    [
      L(line(4, 6, 20, 6)),
      L(line(10, 10, 20, 10)),
      L(line(4, 14, 20, 14)),
      L(line(10, 18, 20, 18)),
    ],
    ["FormatAlignRight"]
  ),
  g(
    "TextFields",
    [L(line(3, 6, 13, 6)), L(line(8, 6, 8, 19)), L(line(13, 11, 21, 11)), L(line(17, 11, 17, 19))],
    ["TextFields", "Title"]
  ),
  g(
    "FormatBold",
    [L("M7 4.5h6a3.75 3.75 0 0 1 0 7.5H7ZM7 12h7a3.75 3.75 0 0 1 0 7.5H7Z")],
    ["FormatBold"]
  ),
  g(
    "FormatItalic",
    [L(line(10, 4.5, 18, 4.5)), L(line(6, 19.5, 14, 19.5)), L(line(14, 4.5, 10, 19.5))],
    ["FormatItalic"]
  ),
  g(
    "FormatUnderlined",
    [L("M7 4v7a5 5 0 0 0 10 0V4"), L(line(5, 20, 19, 20))],
    ["FormatUnderlined"]
  ),
  g(
    "Code",
    [L(line(8, 7, 3, 12, 8, 17)), L(line(16, 7, 21, 12, 16, 17)), L(line(14, 4.5, 10, 19.5))],
    ["Code", "Html"]
  ),
  g(
    "CodeOff",
    [L(line(8, 7, 3, 12, 8, 17)), L(line(16, 7, 21, 12, 16, 17)), L(line(3.5, 3.5, 20.5, 20.5))],
    ["CodeOff"]
  ),
  g(
    "DataObject",
    [
      L("M8 4H7a2 2 0 0 0-2 2v3.5A2.5 2.5 0 0 1 2.5 12 2.5 2.5 0 0 1 5 14.5V18a2 2 0 0 0 2 2h1"),
      L(
        "M16 4h1a2 2 0 0 1 2 2v3.5a2.5 2.5 0 0 0 2.5 2.5 2.5 2.5 0 0 0-2.5 2.5V18a2 2 0 0 1-2 2h-1"
      ),
    ],
    ["DataObject"]
  ),
  g(
    "DataArray",
    [L(line(8, 4, 5, 4, 5, 20, 8, 20)), L(line(16, 4, 19, 4, 19, 20, 16, 20))],
    ["DataArray"]
  ),
  g(
    "Terminal",
    [S(rect(2.5, 4, 19, 16, 2)), K(line(6.5, 9, 9.5, 12, 6.5, 15)), K(line(12, 15, 17, 15))],
    ["Terminal"]
  ),
  g(
    "Webhook",
    [
      S(circle(12, 6, 2.6)),
      S(circle(6, 17, 2.6)),
      S(circle(18, 17, 2.6)),
      L(line(10.8, 8.3, 7.3, 14.7)),
      L(line(13.2, 8.3, 16.7, 14.7)),
      L(line(8.6, 17, 15.4, 17)),
    ],
    ["Webhook", "Hub"]
  ),
  g(
    "Schema",
    [
      S(rect(9, 3, 6, 5, 1.2)),
      S(rect(3, 16, 6, 5, 1.2)),
      S(rect(15, 16, 6, 5, 1.2)),
      L("M12 8v4M6 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2"),
    ],
    ["Schema", "AccountTree"]
  ),
  g(
    "Layers",
    [
      S(poly(12, 3, 21.5, 8, 12, 13, 2.5, 8)),
      L(line(2.5, 12, 12, 17, 21.5, 12)),
      L(line(2.5, 16, 12, 21, 21.5, 16)),
    ],
    ["Layers"]
  ),
  g(
    "QrCode",
    [
      S(rect(3.5, 3.5, 7, 7, 1.2)),
      S(rect(13.5, 3.5, 7, 7, 1.2)),
      S(rect(3.5, 13.5, 7, 7, 1.2)),
      K(rect(6.25, 6.25, 1.5, 1.5)),
      K(rect(16.25, 6.25, 1.5, 1.5)),
      K(rect(6.25, 16.25, 1.5, 1.5)),
      F(rect(13.5, 13.5, 3, 3)),
      F(rect(17.5, 17.5, 3, 3)),
      F(rect(17.5, 13.5, 3, 2)),
      F(rect(13.5, 17.5, 2, 3)),
    ],
    ["QrCode", "QrCode2"]
  ),
  g(
    "Barcode",
    [
      L(line(4, 5, 4, 19)),
      L(line(7, 5, 7, 19)),
      L(line(11, 5, 11, 19)),
      L(line(14, 5, 14, 19)),
      L(line(17, 5, 17, 19)),
      L(line(20, 5, 20, 19)),
    ],
    ["QrCodeScanner"]
  ),
  g(
    "Fingerprint",
    [
      L("M5 10a7.5 7.5 0 0 1 14 0"),
      L("M7.5 19c-.8-2-1.2-4-1.2-6a5.7 5.7 0 0 1 11.4 0"),
      L("M12 13c0 3 .7 5.5 2 8"),
      L("M9.3 20.5c-.6-2-.9-4.3-.9-7.5a3.6 3.6 0 0 1 7.2 0c0 1.2.1 2.4.4 3.5"),
      L("M18 17.5c-.2-1.3-.3-2.8-.3-4.5"),
    ],
    ["Fingerprint"]
  ),
];
