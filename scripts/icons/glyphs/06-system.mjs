/** Status, settings, time, weather and the rest of the interface vocabulary. */
import { F, G, K, KF, L, O, S, arc, at, circle, dot, g, line, poly, rect, star } from "../lib.mjs";

/** A cog: n teeth around a body. */
const cog = (() => {
  const cx = 12,
    cy = 12,
    ro = 9,
    ri = 7,
    teeth = 8;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = (i * 360) / teeth - 90;
    const half = 360 / teeth / 2;
    pts.push(...at(cx, cy, ri, a - half * 0.95));
    pts.push(...at(cx, cy, ro, a - half * 0.45));
    pts.push(...at(cx, cy, ro, a + half * 0.45));
    pts.push(...at(cx, cy, ri, a + half * 0.95));
  }
  return poly(...pts);
})();

const clockFace = circle(12, 12, 9);
const calendar = rect(3, 5, 18, 16, 2.2);
const lock = rect(4.5, 10, 15, 11, 2.2);
const sunRays = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
  const [x1, y1] = at(12, 12, 7, a);
  const [x2, y2] = at(12, 12, 9.5, a);
  return L(line(x1, y1, x2, y2));
});

export default [
  g("Settings", [S(cog), K(circle(12, 12, 3))], ["Settings", "SettingsSuggest"]),
  g(
    "Lock",
    [S(lock), L("M8 10V7.5a4 4 0 0 1 8 0V10"), K(line(12, 14, 12, 17))],
    ["Lock", "LockOutline", "Https"]
  ),
  g(
    "LockOpen",
    [S(lock), L("M8 10V7.5a4 4 0 0 1 7.7-1.5"), K(line(12, 14, 12, 17))],
    ["LockOpen", "NoEncryption"]
  ),
  g(
    "LockClock",
    [
      S("M13 21H6.7a2.2 2.2 0 0 1-2.2-2.2v-6.6A2.2 2.2 0 0 1 6.7 10h8.6"),
      L("M7.5 10V7.5a4 4 0 0 1 8 0V10"),
      G(circle(17.5, 17, 4.9)),
      L(circle(17.5, 17, 4.1)),
      L(line(17.5, 15, 17.5, 17, 19, 18)),
    ],
    ["LockClock"]
  ),
  g(
    "Key",
    [
      S(circle(8, 15.5, 4.5)),
      K(circle(8, 15.5, 1.5)),
      L(line(11.2, 12.3, 20, 3.5)),
      L(line(16.5, 7, 19, 9.5)),
      L(line(18.5, 5, 20.5, 7)),
    ],
    ["Key", "VpnKey"]
  ),
  g(
    "Password",
    [S(rect(2.5, 7, 19, 10, 2.5)), KF(dot(7, 12, 1.2)), KF(dot(12, 12, 1.2)), KF(dot(17, 12, 1.2))],
    ["Password", "Pin"]
  ),
  g("Star", [S(star(12, 12.6, 9.4, 4.2, 5))], ["Star", "StarBorder", "StarOutline", "Grade"]),
  g(
    "StarHalf",
    [L(star(12, 12.6, 9.4, 4.2, 5)), F("M12 3.2v14.1l-5.5 4.9 1.7-7.2-5.6-4.7 7.3-.6Z")],
    ["StarHalf"]
  ),
  g(
    "Favorite",
    [S("M12 20.2 4.4 12.8A4.9 4.9 0 0 1 12 6.3a4.9 4.9 0 0 1 7.6 6.5Z")],
    ["Favorite", "FavoriteBorder"]
  ),
  g(
    "ThumbUp",
    [
      S("M8 10.5 11.5 3a2.3 2.3 0 0 1 2.3 2.3V9h4.7a2 2 0 0 1 2 2.3l-1.2 7.4a2 2 0 0 1-2 1.8H8Z"),
      S(rect(3, 10.5, 3.5, 10, 1)),
    ],
    ["ThumbUp", "ThumbUpAlt"]
  ),
  g(
    "ThumbDown",
    [
      S(
        "M16 13.5 12.5 21a2.3 2.3 0 0 1-2.3-2.3V15H5.5a2 2 0 0 1-2-2.3l1.2-7.4a2 2 0 0 1 2-1.8H16Z"
      ),
      S(rect(17.5, 3.5, 3.5, 10, 1)),
    ],
    ["ThumbDown", "ThumbDownAlt"]
  ),
  g(
    "Flag",
    [
      S("M5 15V4.5c3.5-1.8 6.5 1.8 10 0l3.5-1v10.5l-3.5 1c-3.5 1.8-6.5-1.8-10 0Z"),
      L(line(5, 4.5, 5, 21)),
    ],
    ["Flag", "OutlinedFlag", "Tour"]
  ),
  g(
    "PushPin",
    [S("M9 3.5h6l-1 6 3.5 3.5v1.5h-11V13L10 9.5Z"), L(line(12, 14.5, 12, 21))],
    ["PushPin"]
  ),
  g(
    "Visibility",
    [
      S("M2.5 12C4.6 7.6 8 5.5 12 5.5s7.4 2.1 9.5 6.5c-2.1 4.4-5.5 6.5-9.5 6.5S4.6 16.4 2.5 12Z"),
      K(circle(12, 12, 3.2)),
    ],
    ["Visibility", "RemoveRedEye"]
  ),
  g(
    "VisibilityOff",
    [
      S("M2.5 12C4.6 7.6 8 5.5 12 5.5s7.4 2.1 9.5 6.5c-2.1 4.4-5.5 6.5-9.5 6.5S4.6 16.4 2.5 12Z"),
      K(circle(12, 12, 3.2)),
      G(line(4.9, 2.1, 21.9, 19.1)),
      L(line(3.5, 3.5, 20.5, 20.5)),
    ],
    ["VisibilityOff"]
  ),
  g(
    "Clock",
    [S(clockFace), K(line(12, 7, 12, 12, 15.5, 14))],
    ["AccessTime", "Schedule", "AccessTimeFilled"]
  ),
  g(
    "Alarm",
    [
      S(circle(12, 13, 8)),
      K(line(12, 9, 12, 13, 14.5, 15)),
      L(line(3, 5.5, 6, 3)),
      L(line(21, 5.5, 18, 3)),
    ],
    ["Alarm", "AlarmOn"]
  ),
  g(
    "Timer",
    [
      S(circle(12, 13.5, 7.8)),
      K(line(12, 13.5, 12, 9.5)),
      L(line(9.5, 2.5, 14.5, 2.5)),
      L(line(18, 6.5, 19.5, 5)),
    ],
    ["Timer", "AvTimer"]
  ),
  g(
    "Hourglass",
    [
      L(line(5.5, 3, 18.5, 3)),
      L(line(5.5, 21, 18.5, 21)),
      S("M7 3h10v3.5L12 12 7 6.5Z"),
      S("M7 21v-3.5L12 12l5 5.5V21Z"),
      O("M12 12 7 17.5M12 12l5 5.5"),
    ],
    ["HourglassEmpty", "HourglassTop", "HourglassBottom"]
  ),
  g(
    "MoreTime",
    [
      L(arc(12, 12, 8.5, 210, 500)),
      L(line(12, 7.5, 12, 12, 15, 14)),
      L(line(3.5, 3, 3.5, 7)),
      L(line(1.5, 5, 5.5, 5)),
    ],
    ["MoreTime"]
  ),
  g(
    "CalendarToday",
    [S(calendar), K(line(3, 10, 21, 10)), L(line(8, 3, 8, 7)), L(line(16, 3, 16, 7))],
    ["CalendarToday", "Today", "DateRange"]
  ),
  g(
    "CalendarMonth",
    [
      S(calendar),
      K(line(3, 10, 21, 10)),
      L(line(8, 3, 8, 7)),
      L(line(16, 3, 16, 7)),
      KF(dot(8, 13.5, 1)),
      KF(dot(12, 13.5, 1)),
      KF(dot(16, 13.5, 1)),
      KF(dot(8, 17, 1)),
      KF(dot(12, 17, 1)),
      KF(dot(16, 17, 1)),
    ],
    ["CalendarMonth", "CalendarViewMonth"]
  ),
  g(
    "Event",
    [
      S(calendar),
      K(line(3, 10, 21, 10)),
      L(line(8, 3, 8, 7)),
      L(line(16, 3, 16, 7)),
      KF(rect(13.5, 13.5, 3.5, 3.5, 0.8)),
    ],
    ["Event", "EventNote", "EventAvailable"]
  ),
  g(
    "EventRepeat",
    [
      S("M12 21H5.2A2.2 2.2 0 0 1 3 18.8V7.2A2.2 2.2 0 0 1 5.2 5h13.6A2.2 2.2 0 0 1 21 7.2V11"),
      O(line(3, 10, 21, 10)),
      K(line(3, 10, 13, 10)),
      L(line(8, 3, 8, 7)),
      L(line(16, 3, 16, 7)),
      L("M21 15.5a3.8 3.8 0 0 0-6.8-1.5M14 18.5a3.8 3.8 0 0 0 6.8 1.5"),
      L(line(14, 12, 14, 14.3, 16.3, 14.3)),
      L(line(21, 22, 21, 19.7, 18.7, 19.7)),
    ],
    ["EventRepeat"]
  ),
  g("Sun", [S(circle(12, 12, 4)), ...sunRays], ["LightMode", "WbSunny", "Brightness7"]),
  g(
    "Moon",
    [S("M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z")],
    ["DarkMode", "Bedtime", "NightsStay"]
  ),
  g(
    "Contrast",
    [L(circle(12, 12, 9)), F("M12 3a9 9 0 0 1 0 18Z")],
    ["Contrast", "BrightnessMedium", "Tonality"]
  ),
  g(
    "Bolt",
    [S(poly(13.5, 2.5, 5, 13.5, 11.5, 13.5, 10.5, 21.5, 19, 10.5, 12.5, 10.5))],
    ["Bolt", "FlashOn", "ElectricBolt"]
  ),
  g(
    "OfflineBolt",
    [S(circle(12, 12, 9)), KF(poly(13, 5.8, 8, 12.8, 11.6, 12.8, 11, 18.2, 16, 11.2, 12.4, 11.2))],
    ["OfflineBolt"]
  ),
  g(
    "BatteryFull",
    [S(rect(3, 7, 16, 10, 2)), L(line(21.2, 10.5, 21.2, 13.5))],
    ["BatteryFull", "BatteryStd"]
  ),
  g(
    "BatteryLow",
    [L(rect(3, 7, 16, 10, 2)), F(rect(5.5, 9.5, 3.5, 5, 0.6)), L(line(21.2, 10.5, 21.2, 13.5))],
    ["BatteryAlert", "Battery20"]
  ),
  g(
    "BatteryCharging",
    [
      S(rect(3, 7, 16, 10, 2)),
      KF(poly(12, 8.5, 8, 12.5, 10.8, 12.5, 10, 15.5, 14, 11.5, 11.2, 11.5)),
      L(line(21.2, 10.5, 21.2, 13.5)),
    ],
    ["BatteryChargingFull"]
  ),
  g("Loader", [L(arc(12, 12, 8.5, -90, 180))], ["DataUsage"]),
  g(
    "AISparkle",
    [
      S(
        "M10 3.5c.6 3.9 2.6 5.9 6.5 6.5-3.9.6-5.9 2.6-6.5 6.5-.6-3.9-2.6-5.9-6.5-6.5 3.9-.6 5.9-2.6 6.5-6.5Z"
      ),
      S("M18 14c.3 1.9 1.1 2.7 3 3-1.9.3-2.7 1.1-3 3-.3-1.9-1.1-2.7-3-3 1.9-.3 2.7-1.1 3-3Z"),
      F(dot(18.5, 4.5, 1.2)),
    ],
    ["AutoAwesome", "AutoFixHigh"]
  ),
  g(
    "Sparkle",
    [S("M12 3c.9 5.6 3.4 8.1 9 9-5.6.9-8.1 3.4-9 9-.9-5.6-3.4-8.1-9-9 5.6-.9 8.1-3.4 9-9Z")],
    ["Flare"]
  ),
  g(
    "Bug",
    [
      S("M7 10.5a5 5 0 0 1 10 0V15a5 5 0 0 1-10 0Z"),
      K(line(12, 11, 12, 19.5)),
      L("M9 6.5 7.5 4.5M15 6.5l1.5-2"),
      L(line(7, 12, 3.5, 11)),
      L(line(17, 12, 20.5, 11)),
      L(line(7, 16, 3.5, 17.5)),
      L(line(17, 16, 20.5, 17.5)),
    ],
    ["BugReport"]
  ),
  g(
    "Virus",
    [
      S(circle(12, 12, 5.5)),
      ...[0, 60, 120, 180, 240, 300].flatMap((a) => {
        const [x1, y1] = at(12, 12, 5.5, a);
        const [x2, y2] = at(12, 12, 8.5, a);
        return [L(line(x1, y1, x2, y2)), F(dot(x2, y2, 1.3))];
      }),
      KF(dot(10.5, 10.5, 1)),
      KF(dot(13.8, 13, 0.8)),
    ],
    ["Coronavirus"]
  ),
  g("Copyright", [S(circle(12, 12, 9)), K("M14.8 9.6a3.6 3.6 0 1 0 0 4.8")], ["Copyright"]),
  g(
    "Emoji",
    [S(circle(12, 12, 9)), K("M8.5 14a4 4 0 0 0 7 0"), KF(dot(9, 9.8, 1.1)), KF(dot(15, 9.8, 1.1))],
    ["EmojiEmotions", "Mood", "SentimentSatisfied"]
  ),
  g(
    "Target",
    [L(circle(12, 12, 9)), L(circle(12, 12, 5)), F(dot(12, 12, 1.6))],
    ["TrackChanges", "GpsFixed", "Adjust"]
  ),
  g(
    "TargetArrow",
    [
      L("M20.6 10.4A8.8 8.8 0 1 1 13.6 3.4"),
      L("M16.2 12.6A4.3 4.3 0 1 1 11.4 7.8"),
      L(line(12, 12, 20.5, 3.5)),
      L(line(16.8, 3.5, 20.5, 3.5, 20.5, 7.2)),
    ],
    ["AdsClick"]
  ),
  g(
    "CenterFocus",
    [
      L(line(4, 8.5, 4, 4, 8.5, 4)),
      L(line(15.5, 4, 20, 4, 20, 8.5)),
      L(line(20, 15.5, 20, 20, 15.5, 20)),
      L(line(8.5, 20, 4, 20, 4, 15.5)),
      S(circle(12, 12, 3)),
    ],
    ["CenterFocusStrong", "CenterFocusWeak", "FilterCenterFocus"]
  ),
  g(
    "Crop",
    [L("M6.5 2.5V15a2.5 2.5 0 0 0 2.5 2.5h12.5"), L("M2.5 6.5H15a2.5 2.5 0 0 1 2.5 2.5v12.5")],
    ["Crop"]
  ),
  g("RadioChecked", [L(circle(12, 12, 9)), F(dot(12, 12, 4.5))], ["RadioButtonChecked"]),
  g("RadioUnchecked", [L(circle(12, 12, 9))], ["RadioButtonUnchecked"]),
  g("Circle", [S(circle(12, 12, 8.5))], ["Circle", "Lens", "FiberManualRecord"]),
  g("Square", [S(rect(4, 4, 16, 16, 2.5))], ["Square", "CropSquare", "CheckBoxOutlineBlank"]),
  g(
    "CheckBox",
    [S(rect(3.5, 3.5, 17, 17, 2.8)), K(line(7.5, 12.3, 10.6, 15.4, 16.5, 9))],
    ["CheckBox"]
  ),
  g(
    "IndeterminateCheckBox",
    [S(rect(3.5, 3.5, 17, 17, 2.8)), K(line(8, 12, 16, 12))],
    ["IndeterminateCheckBox"]
  ),
  g(
    "AddBox",
    [S(rect(3.5, 3.5, 17, 17, 2.8)), K(line(12, 8, 12, 16)), K(line(8, 12, 16, 12))],
    ["AddBox", "LibraryAdd"]
  ),
  g("ToggleOn", [S(rect(2, 6, 20, 12, 6)), KF(circle(16, 12, 3.3))], ["ToggleOn"]),
  g("ToggleOff", [L(rect(2, 6, 20, 12, 6)), F(circle(8, 12, 3.3))], ["ToggleOff"]),
  g(
    "Attachment",
    [
      L(
        "M20 11.5 12.2 19.3a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7L9.8 16.9a1.7 1.7 0 0 1-2.4-2.4l7.4-7.4"
      ),
    ],
    ["AttachFile", "Attachment"]
  ),
  g(
    "Ticket",
    [
      S(
        "M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5V14a2 2 0 0 0 0-4Z"
      ),
      K("M14.5 6v2M14.5 11v2M14.5 16v2"),
    ],
    ["ConfirmationNumber", "LocalActivity"]
  ),
  g(
    "FactCheck",
    [
      S(rect(3, 4, 18, 16, 2.2)),
      K(line(6.5, 9.5, 8, 11, 10.5, 8.5)),
      K(line(6.5, 14.5, 8, 16, 10.5, 13.5)),
      K(line(13, 10, 17.5, 10)),
      K(line(13, 15, 17.5, 15)),
    ],
    ["FactCheck", "Inventory"]
  ),
  g(
    "Spellcheck",
    [
      L(line(3, 14, 6.5, 4, 10, 14)),
      L(line(4.3, 10.5, 8.7, 10.5)),
      L(line(11, 16, 14, 19, 21, 12)),
    ],
    ["Spellcheck"]
  ),
  g(
    "TextFormat",
    [L(line(6, 16, 12, 4, 18, 16)), L(line(8, 12, 16, 12)), L(line(4, 20, 20, 20))],
    ["TextFormat", "FontDownload"]
  ),
  g(
    "SupervisorAccount",
    [
      S(circle(9, 8, 3.5)),
      S("M2.5 20v-.8a6.5 6 0 0 1 13 0v.8Z"),
      L(circle(17, 9, 2.5)),
      L("M17 14a4.5 4.5 0 0 1 4.5 4.5v1"),
    ],
    ["SupervisorAccount", "ManageAccounts"]
  ),
  g(
    "Lan",
    [
      S(rect(9.5, 3, 5, 5, 1)),
      S(rect(3, 16, 5, 5, 1)),
      S(rect(16, 16, 5, 5, 1)),
      L("M12 8v4M5.5 16v-4h13v4"),
    ],
    ["Lan", "DeviceHub"]
  ),
  g(
    "Blur",
    [
      S(dot(12, 12, 2.4)),
      F(dot(6.5, 12, 1.6)),
      F(dot(17.5, 12, 1.6)),
      F(dot(12, 6.5, 1.6)),
      F(dot(12, 17.5, 1.6)),
      F(dot(6.5, 6.5, 1.1)),
      F(dot(17.5, 6.5, 1.1)),
      F(dot(6.5, 17.5, 1.1)),
      F(dot(17.5, 17.5, 1.1)),
    ],
    ["BlurOn"]
  ),
];
