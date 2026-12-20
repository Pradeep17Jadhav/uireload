/** Money, commerce and finance. */
import { G, K, KF, L, S, circle, dot, ellipse, g, line, poly, rect } from "../lib.mjs";

const card = rect(2.5, 5, 19, 14, 2.2);

export default [
  g(
    "CreditCard",
    [S(card), K(line(2.5, 9.5, 21.5, 9.5)), K(line(6, 14.5, 10, 14.5))],
    ["CreditCard", "Payment"]
  ),
  g(
    "Wallet",
    [
      S(
        "M5 5h12a2 2 0 0 1 2 2v1.5h.5a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H19V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
      ),
      K("M21 10h-4.5a2.5 2.5 0 0 0 0 5H21"),
      KF(dot(16.6, 12.5, 1)),
    ],
    ["AccountBalanceWallet"]
  ),
  g(
    "Bank",
    [
      S(poly(12, 2.8, 21, 7.5, 21, 9, 3, 9, 3, 7.5)),
      L(line(5.5, 11.5, 5.5, 17)),
      L(line(10, 11.5, 10, 17)),
      L(line(14, 11.5, 14, 17)),
      L(line(18.5, 11.5, 18.5, 17)),
      S(rect(3, 19, 18, 1.8, 0.6)),
    ],
    ["AccountBalance"]
  ),
  g(
    "Banknotes",
    [S(rect(2.5, 6, 19, 12, 2)), K(circle(12, 12, 2.6)), KF(dot(6, 12, 1)), KF(dot(18, 12, 1))],
    ["Payments", "Money", "LocalAtm"]
  ),
  g(
    "Cash",
    [L("M4.5 17.5V9a2 2 0 0 1 2-2H20"), S(rect(7.5, 10, 14, 9.5, 1.8)), K(circle(14.5, 14.75, 2))],
    []
  ),
  g(
    "Coin",
    [
      S(circle(12, 12, 9)),
      K(
        "M14.8 8.6C14.2 7.9 13.2 7.5 12 7.5c-1.7 0-3 .9-3 2.2 0 2.9 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2-1.3 0-2.4-.5-3-1.3"
      ),
      K(line(12, 5.8, 12, 7.5)),
      K(line(12, 16.5, 12, 18.2)),
    ],
    ["MonetizationOn", "Paid"]
  ),
  g(
    "Coins",
    [
      S(ellipse(9, 6.5, 6, 2.8)),
      S("M3 6.5v4.5c0 1.55 2.69 2.8 6 2.8s6-1.25 6-2.8V6.5"),
      K("M3 6.5c0 1.55 2.69 2.8 6 2.8s6-1.25 6-2.8"),
      G(ellipse(15, 13.5, 6.4, 3.2)),
      S(ellipse(15, 13.5, 6, 2.8)),
      S("M9 13.5V18c0 1.55 2.69 2.8 6 2.8s6-1.25 6-2.8v-4.5"),
      K("M9 13.5c0 1.55 2.69 2.8 6 2.8s6-1.25 6-2.8"),
    ],
    ["Toll"]
  ),
  g(
    "PiggyBank",
    [
      S(
        "M4.5 11.5C4.5 8 7.6 5.5 12 5.5c1.8 0 3.4.4 4.6 1.1l2.4-1.6v3.3c.8.8 1.3 1.7 1.5 2.7H22v3.5h-1.8a6.4 6.4 0 0 1-2.2 2.6V20h-3v-1.9a10 10 0 0 1-4 0V20H8v-3c-2.2-1.3-3.5-3.2-3.5-5.5Z"
      ),
      KF(dot(16, 10.5, 1)),
      L("M4.6 11.5c-1.4 0-2.1-.8-2.1-2"),
    ],
    ["Savings"]
  ),
  g(
    "AttachMoney",
    [
      L(
        "M16.5 7.2C15.6 6 14 5.3 12 5.3c-2.6 0-4.5 1.3-4.5 3.2 0 4.3 9 2.3 9 6.8 0 1.9-2 3.2-4.5 3.2-2.1 0-3.7-.8-4.6-2"
      ),
      L(line(12, 2.8, 12, 5.3)),
      L(line(12, 18.5, 12, 21.2)),
    ],
    ["AttachMoney", "CurrencyDollar"]
  ),
  g(
    "CurrencyRupee",
    [L(line(6, 4.5, 18, 4.5)), L(line(6, 9, 18, 9)), L("M9.5 4.5H11a4.5 4.5 0 0 1 0 9H7.5l8.5 7")],
    ["CurrencyRupee"]
  ),
  g(
    "CurrencyEuro",
    [
      L("M17.5 6.5A7 7 0 0 0 6.5 12a7 7 0 0 0 11 5.5"),
      L(line(4, 10, 13, 10)),
      L(line(4, 14, 13, 14)),
    ],
    ["Euro", "EuroSymbol", "CurrencyEuro"]
  ),
  g(
    "CurrencyPound",
    [L("M16 6.5A3.8 3.8 0 0 0 9.5 9v5c0 2.5-1 4.5-3 5.5h11"), L(line(6.5, 12.5, 14, 12.5))],
    ["CurrencyPound"]
  ),
  g(
    "CurrencyYen",
    [
      L(line(6, 4, 12, 12, 18, 4)),
      L(line(12, 12, 12, 20)),
      L(line(7.5, 13, 16.5, 13)),
      L(line(7.5, 16.5, 16.5, 16.5)),
    ],
    ["CurrencyYen"]
  ),
  g(
    "CurrencyBitcoin",
    [
      L("M7 5h6.5a3.25 3.25 0 0 1 0 6.5H7M7 11.5h7.5a3.25 3.25 0 0 1 0 6.5H7M7 5v13"),
      L(line(9.5, 3, 9.5, 5)),
      L(line(12.5, 3, 12.5, 5)),
      L(line(9.5, 18, 9.5, 20.5)),
      L(line(12.5, 18, 12.5, 20.5)),
      L(line(5, 5, 7, 5)),
      L(line(5, 18, 7, 18)),
    ],
    ["CurrencyBitcoin"]
  ),
  g(
    "Percent",
    [L(line(18.5, 5.5, 5.5, 18.5)), L(circle(7, 7, 2.5)), L(circle(17, 17, 2.5))],
    ["Percent"]
  ),
  g(
    "PriceChange",
    [
      S(rect(2.5, 4.5, 19, 15, 2.2)),
      K(line(7.5, 8.5, 7.5, 15.5)),
      K("M9.4 9.6H6.8a1.2 1.2 0 0 0 0 2.4h1.4a1.2 1.2 0 0 1 0 2.4H5.6"),
      K(line(13, 10.5, 15.5, 8, 18, 10.5)),
      K(line(13, 13.5, 15.5, 16, 18, 13.5)),
    ],
    ["PriceChange"]
  ),
  g(
    "Calculator",
    [
      S(rect(4.5, 2.5, 15, 19, 2.4)),
      K(rect(8, 6, 8, 3.2, 0.6)),
      KF(dot(8.6, 13, 1)),
      KF(dot(12, 13, 1)),
      KF(dot(15.4, 13, 1)),
      KF(dot(8.6, 17, 1)),
      KF(dot(12, 17, 1)),
      KF(dot(15.4, 17, 1)),
    ],
    ["Calculate"]
  ),
  g(
    "Cart",
    [
      L("M2.5 3.5h2.2l2.6 11.3a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1l1.8-7.4H6"),
      S(circle(9.5, 19.5, 1.6)),
      S(circle(17, 19.5, 1.6)),
    ],
    ["ShoppingCart", "LocalGroceryStore"]
  ),
  g(
    "CartAdd",
    [
      L("M2.5 3.5h2.2l2.6 11.3a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1l1.4-5.9"),
      S(circle(9.5, 19.5, 1.6)),
      S(circle(17, 19.5, 1.6)),
      L(line(13, 4, 13, 10)),
      L(line(10, 7, 16, 7)),
    ],
    ["AddShoppingCart"]
  ),
  g(
    "ShoppingBag",
    [
      S("M5.2 7.5h13.6l.9 12a1.8 1.8 0 0 1-1.8 1.9H6.1a1.8 1.8 0 0 1-1.8-1.9Z"),
      L("M8.8 7.5V6.3a3.2 3.2 0 0 1 6.4 0v1.2"),
      K("M9 11a3 3 0 0 0 6 0"),
    ],
    ["ShoppingBag", "LocalMall"]
  ),
  g(
    "Storefront",
    [
      S("M4 9.5 5.3 4h13.4L20 9.5a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0 2.7 2.7 0 0 1-5.3 0Z"),
      L("M5 12v8h14v-8"),
      L("M10 20v-4.5h4V20"),
    ],
    ["Storefront", "Store", "LocalConvenienceStore"]
  ),
  g(
    "Tag",
    [
      S(
        "M3.5 12.2V5a1.5 1.5 0 0 1 1.5-1.5h7.2a1.5 1.5 0 0 1 1 .44l7.4 7.4a1.5 1.5 0 0 1 0 2.12l-7.2 7.2a1.5 1.5 0 0 1-2.12 0l-7.4-7.4a1.5 1.5 0 0 1-.38-1.06Z"
      ),
      KF(dot(8.3, 8.3, 1.4)),
    ],
    ["Sell", "LocalOffer", "Label"]
  ),
  g(
    "Gift",
    [
      S(rect(3, 8, 18, 4.5, 1.2)),
      S("M4.5 12.5h15V19a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2Z"),
      K(line(12, 8, 12, 21)),
      L("M12 8C11 5 8 3.8 6.8 5c-1.2 1.2.2 3 5.2 3Zm0 0c1-3 4-4.2 5.2-3 1.2 1.2-.2 3-5.2 3Z"),
    ],
    ["CardGiftcard", "Redeem"]
  ),
  g(
    "Diamond",
    [
      S(poly(6.5, 4, 17.5, 4, 21.5, 9, 12, 20.5, 2.5, 9)),
      K(line(2.5, 9, 21.5, 9)),
      K(line(9.5, 4, 8, 9, 12, 20)),
      K(line(14.5, 4, 16, 9, 12, 20)),
    ],
    ["Diamond"]
  ),
  g(
    "Insights",
    [
      L(line(3, 17, 9, 11, 13, 15, 20.5, 7.5)),
      S(circle(3.5, 16.5, 1.5)),
      S(circle(9, 11, 1.5)),
      S(circle(13, 15, 1.5)),
      S(circle(20.5, 7.5, 1.5)),
      L("M17 2.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6Z"),
    ],
    ["Insights"]
  ),
  g("LineChart", [L(line(3, 17, 9, 11, 13, 14.5, 21, 6.5))], ["ShowChart", "Timeline"]),
  g(
    "TrendingUp",
    [L(line(3, 17.5, 9.5, 11, 13.5, 15, 21, 7.5)), L(line(15.5, 7.5, 21, 7.5, 21, 13))],
    ["TrendingUp"]
  ),
  g(
    "TrendingDown",
    [L(line(3, 6.5, 9.5, 13, 13.5, 9, 21, 16.5)), L(line(15.5, 16.5, 21, 16.5, 21, 11))],
    ["TrendingDown"]
  ),
  g(
    "TrendingFlat",
    [L(line(3, 12, 20.5, 12)), L(line(16.5, 8, 20.5, 12, 16.5, 16))],
    ["TrendingFlat"]
  ),
  g(
    "BarChart",
    [S(rect(4, 11, 4, 9, 1)), S(rect(10, 5, 4, 15, 1)), S(rect(16, 14, 4, 6, 1))],
    ["BarChart", "Leaderboard", "Equalizer"]
  ),
  g(
    "Analytics",
    [
      S(rect(3, 3, 18, 18, 2.2)),
      K(line(8, 16.5, 8, 12.5)),
      K(line(12, 16.5, 12, 7.5)),
      K(line(16, 16.5, 16, 10.5)),
    ],
    ["Analytics", "Assessment", "Poll"]
  ),
  g(
    "PieChart",
    [S("M11 3.1A9 9 0 1 0 20.9 13H11Z"), S("M13.5 2.6V10.5h7.9a8 8 0 0 0-7.9-7.9Z")],
    ["PieChart"]
  ),
  g(
    "DonutChart",
    [
      L(circle(12, 12, 8.5)),
      L(circle(12, 12, 4)),
      L(line(12, 3.5, 12, 8)),
      L(line(16, 12, 20.5, 12)),
    ],
    ["DonutSmall", "DonutLarge"]
  ),
  g(
    "AutoGraph",
    [
      L(line(3, 20.5, 3, 3.5)),
      L(line(3, 20.5, 21, 20.5)),
      L("M6.5 16c2-4 3.5-6 5-6s2 3 3.5 3 2.5-3 5-6"),
      L("M17.5 3l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5Z"),
    ],
    ["AutoGraph"]
  ),
  g(
    "QueryStats",
    [
      L(line(3, 13, 7, 8.5, 10, 11, 14.5, 5.5)),
      L(circle(15.5, 14.5, 3.8)),
      L(line(18.3, 17.3, 21, 20)),
    ],
    ["QueryStats", "ManageSearch"]
  ),
  g(
    "CandlestickChart",
    [
      L(line(7, 3.5, 7, 20.5)),
      S(rect(4.5, 7, 5, 9, 1)),
      L(line(17, 3.5, 17, 20.5)),
      S(rect(14.5, 9.5, 5, 6, 1)),
    ],
    ["CandlestickChart"]
  ),
  g(
    "AreaChart",
    [S(poly(3, 20, 3, 14, 8, 9, 12.5, 12.5, 21, 5, 21, 20)), L(line(3, 20.5, 21, 20.5))],
    ["AreaChart", "StackedLineChart"]
  ),
  g(
    "Handshake",
    [
      L("M2.5 11.5l3-3.5h3.5l3 2.2"),
      L("M21.5 11.5l-3-3.5h-4l-4.2 3a1.5 1.5 0 0 0 1.7 2.5L14 12l4.5 4"),
      L("M18.5 16l-2 1.5M5.5 15l4 3.5a1.4 1.4 0 0 0 2-.1l.3-.4M8 13.5l3 2.8M10.5 12.5l3.2 3"),
    ],
    ["Handshake"]
  ),
  g(
    "HandHeart",
    [
      S("M12 12.3 8.8 9.2A2.3 2.3 0 0 1 12 5.9a2.3 2.3 0 0 1 3.2 3.3Z"),
      L("M2.5 13.5h3l4 1.5h3.5a1.5 1.5 0 0 1 0 3H9.5"),
      L("M13 18h3.2l4.5-3.3a1.4 1.4 0 0 0-1.6-2.3L15.6 15"),
      L("M2.5 20h3.5l4.5 1.2"),
    ],
    ["VolunteerActivism"]
  ),
  g(
    "Verified",
    [
      S(
        "M12 2.8l2.3 1.6 2.8-.1.9 2.7 2.2 1.7-.9 2.7.9 2.7-2.2 1.7-.9 2.7-2.8-.1L12 21.2l-2.3-1.6-2.8.1-.9-2.7-2.2-1.7.9-2.7-.9-2.7 2.2-1.7.9-2.7 2.8.1Z"
      ),
      K(line(8.6, 12.2, 11, 14.6, 15.6, 10)),
    ],
    ["Verified", "NewReleases"]
  ),
  g(
    "VerifiedUser",
    [
      S("M12 2.8 19.5 5.5v6c0 4.5-3.2 8.3-7.5 9.7C7.7 19.8 4.5 16 4.5 11.5v-6Z"),
      K(line(8.6, 12, 11, 14.4, 15.6, 9.8)),
    ],
    ["VerifiedUser", "GppGood"]
  ),
  g(
    "Shield",
    [S("M12 2.8 19.5 5.5v6c0 4.5-3.2 8.3-7.5 9.7C7.7 19.8 4.5 16 4.5 11.5v-6Z")],
    ["Shield", "Security"]
  ),
  g(
    "Gavel",
    [
      S(poly(13.3, 3.6, 18.8, 9.1, 16.2, 11.7, 10.7, 6.2)),
      L(line(11.9, 10.5, 4, 18.4)),
      S(rect(11, 19, 10, 2, 0.6)),
      L(line(10.5, 3.5, 21, 14)),
    ],
    ["Gavel"]
  ),
  g(
    "Badge",
    [
      S(circle(12, 9, 6)),
      L(line(8.5, 13.8, 7, 21, 12, 18.5, 17, 21, 15.5, 13.8)),
      K(circle(12, 9, 2.4)),
    ],
    ["WorkspacePremium", "MilitaryTech", "EmojiEvents"]
  ),
  g(
    "Trophy",
    [
      S("M7 3.5h10V9a5 5 0 0 1-10 0Z"),
      L("M7 5.5H4.5V7A3.5 3.5 0 0 0 7.5 10.5M17 5.5h2.5V7a3.5 3.5 0 0 1-3 3.5"),
      L(line(12, 14, 12, 18)),
      S(rect(8, 18, 8, 2.8, 0.8)),
    ],
    []
  ),
  g(
    "Work",
    [
      S(rect(3, 7, 18, 13, 2.2)),
      L("M8.5 7V5.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V7"),
      K(line(3, 12.5, 21, 12.5)),
    ],
    ["Work", "BusinessCenter", "WorkOutline"]
  ),
  g(
    "WorkHistory",
    [
      S("M12 20H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2.5"),
      L("M8.5 7V5.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V7"),
      G(circle(17, 17, 5)),
      L(circle(17, 17, 4.2)),
      L(line(17, 15, 17, 17, 18.6, 18)),
    ],
    ["WorkHistory"]
  ),
  g(
    "Business",
    [
      S(rect(3.5, 3.5, 10, 17, 1.6)),
      S(rect(13.5, 9, 7, 11.5, 1.6)),
      KF(dot(7, 8, 0.9)),
      KF(dot(10, 8, 0.9)),
      KF(dot(7, 11.5, 0.9)),
      KF(dot(10, 11.5, 0.9)),
      KF(dot(7, 15, 0.9)),
      KF(dot(10, 15, 0.9)),
      G(line(13.5, 9, 13.5, 20.5)),
      KF(dot(17, 13, 0.9)),
      KF(dot(17, 16.5, 0.9)),
    ],
    ["Business", "Domain", "CorporateFare"]
  ),
];
