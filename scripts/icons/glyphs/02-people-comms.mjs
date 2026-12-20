/** People, accounts and communication. */
import { F, G, K, KF, L, S, circle, dot, g, line, poly, rect } from "../lib.mjs";

const head = (cx, cy, r) => circle(cx, cy, r);
/** Shoulders: a rounded dome from x0 to x1 with its base at y. */
const shoulders = (x0, x1, y, top) => {
  const w = x1 - x0;
  return `M${x0} ${y}v-1a${w / 2} ${y - top} 0 0 1 ${w} 0v1Z`;
};

export default [
  g("Person", [S(head(12, 8, 4)), S(shoulders(4.5, 19.5, 20.5, 14))], ["Person", "PersonOutline"]),
  g(
    "PersonAdd",
    [
      S(head(10, 8, 4)),
      S(shoulders(2.5, 17.5, 20.5, 14)),
      L(line(19, 8, 19, 14)),
      L(line(16, 11, 22, 11)),
    ],
    ["PersonAdd", "PersonAddAlt"]
  ),
  g(
    "PersonRemove",
    [S(head(10, 8, 4)), S(shoulders(2.5, 17.5, 20.5, 14)), L(line(16, 11, 22, 11))],
    ["PersonRemove"]
  ),
  g(
    "Users",
    [
      S(head(9, 8, 3.6)),
      S(shoulders(2.5, 15.5, 20.5, 14.5)),
      L("M15.6 4.5a3.6 3.6 0 0 1 0 7"),
      L("M18 14.4a6.4 6 0 0 1 3.5 5.1v1"),
    ],
    ["PeopleAlt", "People", "Group"]
  ),
  g(
    "Groups",
    [
      S(head(12, 7.5, 3)),
      S(shoulders(6.5, 17.5, 19.5, 13.5)),
      S(head(5, 10, 2.2)),
      S(head(19, 10, 2.2)),
      L("M2 19.5v-.5a3.8 3.8 0 0 1 2.4-3.5"),
      L("M22 19.5v-.5a3.8 3.8 0 0 0-2.4-3.5"),
    ],
    ["Groups"]
  ),
  g(
    "Family",
    [
      S(head(7, 6, 2.4)),
      S(head(17, 6, 2.4)),
      S(head(12, 12.5, 1.8)),
      S(rect(4.5, 10, 5, 7.5, 2.5)),
      S(rect(14.5, 10, 5, 7.5, 2.5)),
      L(line(6, 17, 6, 21)),
      L(line(8, 17, 8, 21)),
      L(line(16, 17, 16, 21)),
      L(line(18, 17, 18, 21)),
      L(line(11, 16.5, 11, 20)),
      L(line(13, 16.5, 13, 20)),
    ],
    ["FamilyRestroom"]
  ),
  g(
    "Baby",
    [
      S(circle(12, 12.5, 8)),
      K("M9 15.5a3.5 3.5 0 0 0 6 0"),
      KF(dot(9, 11.5, 1)),
      KF(dot(15, 11.5, 1)),
      L("M12 4.5c-1.5-1.6.5-3 1.8-2"),
    ],
    ["ChildCare", "ChildFriendly"]
  ),
  g(
    "Elderly",
    [
      S(head(11, 4.8, 2)),
      L("M9.5 21l1.5-6 2.5 2v4M11 15l-.8-4.5a1.6 1.6 0 0 1 3-1L15 12l3 1"),
      L("M8 11.5l-2 3.5"),
      L(line(18, 13, 18, 21)),
    ],
    ["Elderly"]
  ),
  g(
    "Walk",
    [S(head(13, 4.5, 2)), L("M8 21l3-7 2.5 2.5V21M11 14l.8-5 3.2 3 3 .8M11.8 9 8 10.5 6.5 14")],
    ["DirectionsWalk"]
  ),
  g(
    "Hiking",
    [
      S(head(12, 4.5, 2)),
      L("M7.5 21l2.7-6.5 2.3 2.5V21M10.2 14.5l1.3-5.5 2.5 3 2.5.5M11.5 9l-3 1.5"),
      L(line(17.5, 10, 17.5, 21)),
    ],
    ["Hiking"]
  ),
  g(
    "Meditation",
    [
      S(head(12, 5, 2.2)),
      L("M5 13.5c2.3 0 3.6-1.5 4.3-3.5h5.4c.7 2 2 3.5 4.3 3.5"),
      S("M9.3 10h5.4l.8 5H8.5Z"),
      L("M4 19c3-2.8 6-3.3 8-3.3s5 .5 8 3.3"),
    ],
    ["SelfImprovement"]
  ),
  g(
    "AccountCircle",
    [S(circle(12, 12, 9)), K(circle(12, 9.8, 3)), K("M6.4 18.6a6.5 5 0 0 1 11.2 0")],
    ["AccountCircle"]
  ),
  g(
    "IdCard",
    [
      S(rect(3, 5, 18, 14, 2.2)),
      K(circle(8.5, 11, 2)),
      K("M5.5 16.5a3 2.5 0 0 1 6 0"),
      K(line(14, 10, 18, 10)),
      K(line(14, 13.5, 17, 13.5)),
    ],
    ["Badge", "ContactPage", "PermIdentity"]
  ),
  g(
    "Contacts",
    [
      S(rect(4, 3, 16, 18, 2.2)),
      K(circle(12, 10, 2.6)),
      K("M8 16.5a4 3.2 0 0 1 8 0"),
      L(line(2.5, 7, 4, 7)),
      L(line(2.5, 12, 4, 12)),
      L(line(2.5, 17, 4, 17)),
    ],
    ["Contacts", "RecentActors"]
  ),
  g(
    "SupportAgent",
    [
      L("M4.5 13v-2a7.5 7.5 0 0 1 15 0v2"),
      S(rect(3, 12, 3.5, 5, 1.5)),
      S(rect(17.5, 12, 3.5, 5, 1.5)),
      L("M19 17a4 4 0 0 1-4 4h-2"),
      S(circle(12, 11, 3.5)),
    ],
    ["SupportAgent", "HeadsetMic"]
  ),
  g(
    "Mail",
    [S(rect(3, 5, 18, 14, 2.2)), K(line(4, 7, 12, 13, 20, 7))],
    ["Mail", "Email", "MailOutline"]
  ),
  g(
    "Drafts",
    [
      S("M3 10l9-6.5L21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"),
      K(line(3.5, 10.3, 12, 16, 20.5, 10.3)),
    ],
    ["Drafts", "MarkEmailRead"]
  ),
  g(
    "Inbox",
    [S(rect(3, 4, 18, 16, 2.2)), K("M3.5 13.5h4.5l1.3 2.5h5.4l1.3-2.5h4.5")],
    ["Inbox", "MoveToInbox"]
  ),
  g(
    "Send",
    [S(poly(3.5, 4, 21, 12, 3.5, 20, 6, 12)), K(line(6, 12, 13, 12))],
    ["Send", "Telegram"]
  ),
  g(
    "At",
    [L(circle(12, 12, 3.8)), L("M15.8 9v4.3a2.6 2.6 0 0 0 5.2 0V12a9 9 0 1 0-3.6 7.2")],
    ["AlternateEmail"]
  ),
  g(
    "Chat",
    [
      S("M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-4.5 3.5V17H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"),
      K(line(7.5, 9, 16.5, 9)),
      K(line(7.5, 12.5, 13, 12.5)),
    ],
    ["Chat", "Message", "Sms"]
  ),
  g(
    "ChatBubble",
    [
      S(
        "M12 3.5c4.97 0 9 3.36 9 7.5s-4.03 7.5-9 7.5c-1 0-2-.13-2.9-.38L4 20l1.3-4.2C4 14.5 3 12.8 3 11c0-4.14 4.03-7.5 9-7.5Z"
      ),
    ],
    ["ChatBubble", "ChatBubbleOutline", "ModeComment"]
  ),
  g(
    "Comment",
    [
      S("M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6l-4 3.5V17H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"),
      KF(dot(8, 10.5)),
      KF(dot(12, 10.5)),
      KF(dot(16, 10.5)),
    ],
    ["Comment", "Forum"]
  ),
  g(
    "Announcement",
    [
      S("M4 9.5h3.5L16 5v14l-8.5-4.5H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z"),
      L("M7.5 14.5l1.5 5h2.5l-1.3-4.3"),
      L("M19 9.5a3.5 3.5 0 0 1 0 5"),
    ],
    ["Campaign", "Announcement"]
  ),
  g(
    "Notifications",
    [
      S(
        "M12 3.5a6 6 0 0 1 6 6v3.8l1.6 2.6a.8.8 0 0 1-.7 1.2H5.1a.8.8 0 0 1-.7-1.2L6 13.3V9.5a6 6 0 0 1 6-6Z"
      ),
      L("M9.8 20a2.4 2.4 0 0 0 4.4 0"),
    ],
    ["Notifications", "NotificationsNone"]
  ),
  g(
    "NotificationsOff",
    [
      S(
        "M12 3.5a6 6 0 0 1 6 6v3.8l1.6 2.6a.8.8 0 0 1-.7 1.2H5.1a.8.8 0 0 1-.7-1.2L6 13.3V9.5a6 6 0 0 1 6-6Z"
      ),
      L("M9.8 20a2.4 2.4 0 0 0 4.4 0"),
      G(line(4.9, 2.1, 21.9, 19.1)),
      L(line(3.5, 3.5, 20.5, 20.5)),
    ],
    ["NotificationsOff"]
  ),
  g(
    "NotificationsActive",
    [
      S(
        "M12 3.5a6 6 0 0 1 6 6v3.8l1.6 2.6a.8.8 0 0 1-.7 1.2H5.1a.8.8 0 0 1-.7-1.2L6 13.3V9.5a6 6 0 0 1 6-6Z"
      ),
      L("M9.8 20a2.4 2.4 0 0 0 4.4 0"),
      L("M3 8.5a8.5 8.5 0 0 1 2.4-4.5M21 8.5a8.5 8.5 0 0 0-2.4-4.5"),
    ],
    ["NotificationsActive", "AddAlert"]
  ),
  g(
    "Call",
    [
      S(
        "M6.5 3.5h2.7l1.6 4.2-2 1.4a11 11 0 0 0 6.1 6.1l1.4-2 4.2 1.6v2.7a2 2 0 0 1-2.2 2A15 15 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z"
      ),
    ],
    ["Call", "Phone", "LocalPhone"]
  ),
  g(
    "CallEnd",
    [
      S(
        "M3.2 14.6a1.6 1.6 0 0 1-.4-2.1C5 9.5 8.3 8 12 8s7 1.5 9.2 4.5a1.6 1.6 0 0 1-.4 2.1l-2 1.4a1.5 1.5 0 0 1-2-.3l-1.3-1.8v-2.5a11 11 0 0 0-7 0v2.5l-1.3 1.8a1.5 1.5 0 0 1-2 .3Z"
      ),
    ],
    ["CallEnd"]
  ),
  g(
    "Contactless",
    [L("M8 8.5a5 5 0 0 1 0 7M11.5 6a9 9 0 0 1 0 12M15 3.5a13 13 0 0 1 0 17")],
    ["Contactless", "Nfc"]
  ),
  g(
    "Smartphone",
    [S(rect(6, 2.5, 12, 19, 2.5)), K(line(10.5, 18.5, 13.5, 18.5))],
    ["PhoneAndroid", "PhoneIphone", "Smartphone"]
  ),
  g(
    "Vibration",
    [
      S(rect(8, 4, 8, 16, 2)),
      L(line(4.5, 8, 4.5, 16)),
      L(line(19.5, 8, 19.5, 16)),
      L(line(2, 10, 2, 14)),
      L(line(22, 10, 22, 14)),
    ],
    ["Vibration"]
  ),
  g(
    "Voicemail",
    [S(circle(6.5, 12, 3.8)), S(circle(17.5, 12, 3.8)), L(line(6.5, 15.8, 17.5, 15.8))],
    ["Voicemail"]
  ),
  g(
    "Mic",
    [S(rect(9, 3, 6, 11, 3)), L("M5.5 11a6.5 6.5 0 0 0 13 0"), L(line(12, 17.5, 12, 21))],
    ["Mic", "KeyboardVoice"]
  ),
  g(
    "MicOff",
    [
      S(rect(9, 3, 6, 11, 3)),
      L("M5.5 11a6.5 6.5 0 0 0 13 0"),
      L(line(12, 17.5, 12, 21)),
      G(line(5.4, 2.6, 21.4, 18.6)),
      L(line(4, 4, 20, 20)),
    ],
    ["MicOff"]
  ),
  g(
    "Headphones",
    [
      L("M3.5 16v-3a8.5 8.5 0 0 1 17 0v3"),
      S(rect(3.5, 13.5, 4.5, 7, 2)),
      S(rect(16, 13.5, 4.5, 7, 2)),
    ],
    ["Headphones", "Headset"]
  ),
  g(
    "Translate",
    [
      L(line(3, 6, 12, 6)),
      L(line(7.5, 4, 7.5, 6)),
      L("M10 6c-.8 4-3.2 7-6.5 8.5"),
      L("M5.5 9.5c1 2 2.6 3.6 4.8 4.6"),
      L(line(12, 20.5, 16.5, 10, 21, 20.5)),
      L(line(13.5, 17, 19.5, 17)),
    ],
    ["Translate", "GTranslate"]
  ),
  g(
    "Language",
    [
      L(circle(12, 12, 9)),
      L(line(3, 12, 21, 12)),
      L("M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3Z"),
    ],
    ["Language", "Public"]
  ),
  g(
    "RssFeed",
    [F(dot(5.5, 18.5, 1.6)), L("M4.5 11a8.5 8.5 0 0 1 8.5 8.5"), L("M4.5 4.5a15 15 0 0 1 15 15")],
    ["RssFeed"]
  ),
  g(
    "Wifi",
    [
      L("M2.5 9a14 14 0 0 1 19 0"),
      L("M5.5 12.5a9.5 9.5 0 0 1 13 0"),
      L("M8.6 16a5 5 0 0 1 6.8 0"),
      F(dot(12, 19.3, 1.4)),
    ],
    ["Wifi", "NetworkWifi"]
  ),
  g(
    "WifiOff",
    [
      L("M2.5 9a14 14 0 0 1 4.6-2.8M11 5.2a14 14 0 0 1 10.5 3.8"),
      L("M5.5 12.5a9.5 9.5 0 0 1 4-2.3M15.6 10.8a9.5 9.5 0 0 1 2.9 1.7"),
      L("M8.6 16a5 5 0 0 1 6.8 0"),
      F(dot(12, 19.3, 1.4)),
      L(line(3.5, 3.5, 20.5, 20.5)),
    ],
    ["WifiOff"]
  ),
  g("Bluetooth", [L(line(7, 7.5, 17, 16.5, 12, 21, 12, 3, 17, 7.5, 7, 16.5))], ["Bluetooth"]),
  g(
    "Cast",
    [
      L("M3 7V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"),
      L("M3 11a9 9 0 0 1 9 9M3 15a5 5 0 0 1 5 5"),
      F(dot(3.6, 19.4, 1.2)),
    ],
    ["Cast"]
  ),
  g(
    "ScreenShare",
    [
      S(rect(3, 4, 18, 13, 2)),
      K(line(12, 14, 12, 8)),
      K(line(9, 10.5, 12, 7.5, 15, 10.5)),
      L(line(8, 20.5, 16, 20.5)),
    ],
    ["ScreenShare", "PresentToAll"]
  ),
];
