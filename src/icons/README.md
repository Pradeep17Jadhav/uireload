# Icons

The icon set. One module per icon, imported by name:

```tsx
import Add from "uireload/icons/Add";
import HomeOutlined from "uireload/icons/HomeOutlined";

<Add size="sm" title="Add item" />
```

The per-icon specifier is the API. It is not a barrel, and that is the point: an app that
uses three glyphs ships three glyphs.

## Naming

Every icon is `PascalCase` with no separators, because the module name **is** the
identifier a consumer writes at the call site.

| Suffix     | Meaning                                                            |
| ---------- | ------------------------------------------------------------------ |
| `Filled`   | The glyph with its bodies filled and its detail cut out.           |
| `Outlined` | The same glyph as a 1.75 stroke with round caps and joins.         |
| _(none)_   | A glyph that is only lines and dots (a chevron, `Add`, `Search`). |

A base name is either a `Filled` **and** `Outlined` pair, or bare. The rule is mechanical:
a glyph with a solid body ships as a pair, and a glyph with none ships once, because a
"filled" chevron is the same chevron. `tests/package-structure.test.ts` enforces both
halves.

## Browsing the set

The **Icons** page in Storybook lists every icon, with search. Click one to copy its import line. Each
category also has its own story, which opens faster than the whole set: Brands, Trading and charts, Finance
and commerce, Arrows and navigation, Actions and editing, Status and feedback, Files and data,
Communication and people, Media and devices, and Places and life. The Sizes, AccessibleNames, Large
and Schemes stories show the size ladder, labelling, a large preview and every colour scheme.
Categories are a browsing aid only; every icon is imported the same way, from `uireload/icons/<Name>`.

## Logos of other companies

`Android`, `Binance`, `Facebook`, `Figma`, `Google`, `Mastercard`, `Microsoft`, `Mistral`, `Netflix`, `Npm`, `Slack`, `Spotify`, `TradingView`, `XLogo`, `YouTube` are the logos of those companies, in one solid form and in `currentColor`. `GitHub`, `LinkedIn`,
`Instagram`, `LeetCode`, `Telegram`, `Chrome` and the coins are drawn in the style of the set, and are not the
official logos.

The names and logos belong to their owners. UIReload is not connected with these companies, and they do not endorse it. The MIT license covers our code and gives no right to a trademark, so follow the brand guidelines of the owner when you show a logo. If you own one and want it changed or removed, [open an issue](https://github.com/Pradeep17Jadhav/uireload/issues). Which logos are here, how they were made and which are missing:
[`docs/brand-logos.md`](../../docs/brand-logos.md).

## One drawing, two forms

The set is drawn once, in `scripts/icons/glyphs/*.mjs`, and generated into these modules
by `node scripts/icons/build.mjs`. Each glyph is a list of parts, and each part has a role
that says how it behaves in each form:

| Role | Outlined | Filled                         | Typical use                    |
| ---- | -------- | ------------------------------ | ------------------------------ |
| `s`  | stroked  | filled and stroked             | a body: a disc, a page, a bell |
| `k`  | stroked  | cut out of the body as a line  | a check inside a disc          |
| `kf` | filled   | cut out of the body as a shape | the dot of an `i`              |
| `l`  | stroked  | stroked                        | a handle, a clapper, a stand   |
| `f`  | filled   | filled                         | a dot that is always solid     |
| `o`  | stroked  | omitted                        | a line the solid body implies  |
| `g`  | omitted  | a gap around what follows      | the slash in `VisibilityOff`   |

Because both forms come from the same parts, a pair cannot drift apart: the filled form
has exactly the footprint of its outline. Cut-outs are drawn through an SVG mask, so they
show whatever is behind the icon, not a guessed background colour. The mask id comes from
`useId`, so it is unique per instance and stable across server and client rendering.

One grid (24 units, two units of margin), one stroke weight (1.75) for every outline, line
and cut, round caps and joins everywhere. That is what makes the set read as one set.

## Props

| Prop       | Type                        | Default  | Notes                                                                       |
| ---------- | --------------------------- | -------- | --------------------------------------------------------------------------- |
| `size`     | `sm \| md \| lg \| string` | `1em`    | The three names map to `--uir-icon-size-*`; any other string is a CSS length. |
| `title`    | `string`                    | _(none)_ | Accessible name. Omit it and the icon is decorative.                        |
| `className`| `string`                    | _(none)_ | Merged onto `uir-icon`.                                                     |
| `style`    | `CSSProperties`             | _(none)_ | Applied to the `<svg>`. Merged after `size`, so it wins.                    |
| `ref`      | `Ref<SVGSVGElement>`        | _(none)_ | Forwarded to the `<svg>`.                                                   |

Every other `<svg>` attribute is forwarded, so `fill`, `strokeWidth`, `aria-label` and
`role` all work without a wrapper.

### Size

`size` is `em` by default and that default is the feature. An icon beside text is the size
of that text without anyone saying so, at every step in the type scale — which is the most
common way an icon set looks wrong. The three token names exist for the case where the
icon sits in a control and must match its height, and they resolve in CSS so a consumer
can restyle them.

```tsx
<HomeFilled />                   {/* 1em — matches the surrounding text      */}
<HomeFilled size="sm" />         {/* --uir-icon-size-sm                      */}
<HomeFilled size="2.5rem" />     {/* any CSS length, applied directly        */}
```

### Accessibility

An icon is **decorative by default**: `aria-hidden="true"`, no role, and no `<title>`. That
is the correct default because an icon beside a visible label carries nothing the label
does not already carry, and announcing "image, settings" immediately before the word
"Settings" is noise.

Supply `title` to turn it into a named image — `role="img"` plus a `<title>` — which is
what an icon needs when it is the *only* content of a control:

```tsx
<IconButton aria-label="Add item">
  <Add />
</IconButton>

<IconButton>
  <Add title="Add item" />
</IconButton>
```

Either is fine; `aria-label` on the control is usually simpler, and `title` is what to
reach for when the icon is the only thing that can say it. The two halves are set together
and cannot be set independently on purpose: `role="img"` with no name is announced as an
unlabelled image, which is worse than either alternative.

## CSS

`.uir-icon` is in the base layer of `uireload/styles.css`:

| Selector                 | Declares                                                       |
| ------------------------ | -------------------------------------------------------------- |
| `.uir-icon`              | `1em` square, `inline-block`, not shrinkable, baseline-nudged.  |
| `.uir-icon[data-size=…]` | `inline-size` / `block-size` from `--uir-icon-size-{sm,md,lg}`. |

There is deliberately no `fill` rule. Outlined icons carry `fill="none"` as an attribute,
and a declaration in the base layer would beat that attribute and give every outlined icon
a filled background.

```css
/* A 20px icon in a dense table row, whatever the tokens say. */
.uir-table .uir-icon {
  inline-size: 1.25rem;
  block-size: 1.25rem;
}
```

## The grid

Every glyph is drawn on `viewBox="0 0 24 24"` with two units of margin, and paints with
`currentColor` and nothing else. `src/icons/icons.test.tsx` asserts the contract for every
module, including that each glyph stays inside its own viewport: it parses each path
(lines, cubics, quadratics and elliptical arcs) rather than relying on `getBBox`, which jsdom
does not implement.

There is no raster anywhere in the set, no font glyph, and no external reference. The only
`url()` is a filled glyph's reference to its own mask.

## Your own glyphs

`Icon` renders any SVG content with the same accessibility and sizing contract, and
`createIcon` turns content into a reusable component:

```tsx
import { Icon, createIcon } from "uireload";

<Icon viewBox="0 0 24 24" size="sm">
  <path d="M4 12h16" stroke="currentColor" strokeWidth={2} />
</Icon>;

const Candle = createIcon("Candle", <path d="M11 4h2v16h-2z" />);
const Ring = createIcon("Ring", <circle cx="12" cy="12" r="8" />, { variant: "outlined" });
```

`variant: "filled"` (the default) paints with `fill: currentColor`; `"outlined"` uses the
set's line tuning. Either way each element may set its own `fill` and `stroke`.

## Adding one to the set

1. Add the glyph to the right file in `scripts/icons/glyphs/`, using the helpers in
   `scripts/icons/lib.mjs` (`circle`, `rect`, `line`, `poly`, `arc`, ...) and the role
   wrappers. List the familiar names it answers to as its aliases.
2. Run `node scripts/icons/build.mjs`, which validates names, aliases and coordinates and
   writes the modules, `_set.ts` and the table below.
3. Run `npm run sync:exports`, then `npm run verify`.

`node scripts/icons/build.mjs --sheet-only --sheet sheet.html` writes a contact sheet
showing both forms of every glyph side by side, which is how the set is reviewed.

## Finding an icon by a familiar name

Most icon sets share a vocabulary. This table maps the names you may already be using to
the module that draws the same idea here. Several familiar names can land on one glyph.

Look a name up without its style suffix: `SearchRounded`, `SearchOutlined`, `SearchSharp` and
`SearchTwoTone` are all `Search` here. Then pick the form: the `Filled` module for a solid or
rounded icon, `Outlined` for an outlined one, and the bare name when the table gives only one.
Every icon imported by the two applications UIReload was built to replace is in the table.

```tsx
// before: import AccountBalanceWalletOutlined from "<other kit>/AccountBalanceWalletOutlined";
import WalletOutlined from "uireload/icons/WalletOutlined";
```

<!-- names:start -->

| Familiar name | uireload |
| --- | --- |
| `AccessTime` | `ClockFilled` / `ClockOutlined` |
| `AccessTimeFilled` | `ClockFilled` / `ClockOutlined` |
| `AccountBalance` | `BankFilled` / `BankOutlined` |
| `AccountBalanceWallet` | `WalletFilled` / `WalletOutlined` |
| `AccountCircle` | `AccountCircleFilled` / `AccountCircleOutlined` |
| `AccountTree` | `SchemaFilled` / `SchemaOutlined` |
| `Add` | `Add` |
| `AddAlert` | `NotificationsActiveFilled` / `NotificationsActiveOutlined` |
| `AddBox` | `AddBoxFilled` / `AddBoxOutlined` |
| `AddCircle` | `AddCircleFilled` / `AddCircleOutlined` |
| `AddCircleOutline` | `AddCircleFilled` / `AddCircleOutlined` |
| `AddShoppingCart` | `CartAddFilled` / `CartAddOutlined` |
| `Adjust` | `Target` |
| `AdsClick` | `TargetArrow` |
| `Agriculture` | `TruckFilled` / `TruckOutlined` |
| `AirlineSeatReclineNormal` | `SeatFilled` / `SeatOutlined` |
| `AirplanemodeActive` | `FlightFilled` / `FlightOutlined` |
| `AirplaneTicket` | `FlightFilled` / `FlightOutlined` |
| `AirportShuttle` | `BusFilled` / `BusOutlined` |
| `Alarm` | `AlarmFilled` / `AlarmOutlined` |
| `AlarmOn` | `AlarmFilled` / `AlarmOutlined` |
| `Album` | `AlbumFilled` / `AlbumOutlined` |
| `AlternateEmail` | `At` |
| `Analytics` | `AnalyticsFilled` / `AnalyticsOutlined` |
| `Announcement` | `AnnouncementFilled` / `AnnouncementOutlined` |
| `Apartment` | `ApartmentFilled` / `ApartmentOutlined` |
| `Apple` | `AppleFilled` / `AppleOutlined` |
| `Approval` | `StampFilled` / `StampOutlined` |
| `Apps` | `AppsFilled` / `AppsOutlined` |
| `Archive` | `ArchiveFilled` / `ArchiveOutlined` |
| `AreaChart` | `AreaChartFilled` / `AreaChartOutlined` |
| `ArrowBack` | `ArrowLeft` |
| `ArrowDownward` | `ArrowDown` |
| `ArrowForward` | `ArrowRight` |
| `ArrowOutward` | `ArrowUpRight` |
| `ArrowUpward` | `ArrowUp` |
| `Article` | `ArticleFilled` / `ArticleOutlined` |
| `Assessment` | `AnalyticsFilled` / `AnalyticsOutlined` |
| `Assignment` | `PasteFilled` / `PasteOutlined` |
| `AttachFile` | `Attachment` |
| `Attachment` | `Attachment` |
| `AttachMoney` | `AttachMoney` |
| `Audiotrack` | `MusicFilled` / `MusicOutlined` |
| `AutoAwesome` | `AISparkleFilled` / `AISparkleOutlined` |
| `AutoFixHigh` | `AISparkleFilled` / `AISparkleOutlined` |
| `AutoFixOff` | `EraserFilled` / `EraserOutlined` |
| `AutoGraph` | `AutoGraph` |
| `Autorenew` | `Sync` |
| `AutoStories` | `BookOpenFilled` / `BookOpenOutlined` |
| `AvTimer` | `TimerFilled` / `TimerOutlined` |
| `Backup` | `CloudUploadFilled` / `CloudUploadOutlined` |
| `Badge` | `IdCardFilled` / `IdCardOutlined` |
| `BakeryDining` | `BreadFilled` / `BreadOutlined` |
| `Balance` | `ScalesFilled` / `ScalesOutlined` |
| `BarChart` | `BarChartFilled` / `BarChartOutlined` |
| `Battery20` | `BatteryLow` |
| `BatteryAlert` | `BatteryLow` |
| `BatteryChargingFull` | `BatteryChargingFilled` / `BatteryChargingOutlined` |
| `BatteryFull` | `BatteryFullFilled` / `BatteryFullOutlined` |
| `BatteryStd` | `BatteryFullFilled` / `BatteryFullOutlined` |
| `BeachAccess` | `UmbrellaFilled` / `UmbrellaOutlined` |
| `Bed` | `HotelFilled` / `HotelOutlined` |
| `Bedtime` | `MoonFilled` / `MoonOutlined` |
| `Biotech` | `MicroscopeFilled` / `MicroscopeOutlined` |
| `Block` | `Block` |
| `Bluetooth` | `Bluetooth` |
| `BlurOn` | `BlurFilled` / `BlurOutlined` |
| `Bolt` | `BoltFilled` / `BoltOutlined` |
| `Book` | `BookFilled` / `BookOutlined` |
| `Bookmark` | `BookmarkFilled` / `BookmarkOutlined` |
| `BookmarkAdd` | `BookmarkAddFilled` / `BookmarkAddOutlined` |
| `BookmarkBorder` | `BookmarkFilled` / `BookmarkOutlined` |
| `BorderColor` | `EditLineFilled` / `EditLineOutlined` |
| `BreakfastDining` | `BreadFilled` / `BreadOutlined` |
| `Brightness7` | `SunFilled` / `SunOutlined` |
| `BrightnessMedium` | `Contrast` |
| `BrowserChrome` | `ChromeFilled` / `ChromeOutlined` |
| `Brush` | `BrushFilled` / `BrushOutlined` |
| `BubbleChart` | `ScatterChart` |
| `BugReport` | `BugFilled` / `BugOutlined` |
| `Build` | `BuildFilled` / `BuildOutlined` |
| `Business` | `BusinessFilled` / `BusinessOutlined` |
| `BusinessCenter` | `WorkFilled` / `WorkOutlined` |
| `Cached` | `Refresh` |
| `Cake` | `CakeFilled` / `CakeOutlined` |
| `Calculate` | `CalculatorFilled` / `CalculatorOutlined` |
| `CalendarMonth` | `CalendarMonthFilled` / `CalendarMonthOutlined` |
| `CalendarToday` | `CalendarTodayFilled` / `CalendarTodayOutlined` |
| `CalendarViewMonth` | `CalendarMonthFilled` / `CalendarMonthOutlined` |
| `CalendarViewWeek` | `HeatmapChartFilled` / `HeatmapChartOutlined` |
| `Call` | `CallFilled` / `CallOutlined` |
| `CallEnd` | `CallEndFilled` / `CallEndOutlined` |
| `CallMade` | `ArrowUpRight` |
| `CallMerge` | `Merge` |
| `CallReceived` | `ArrowDownLeft` |
| `CallSplit` | `Split` |
| `CameraAlt` | `CameraFilled` / `CameraOutlined` |
| `Campaign` | `AnnouncementFilled` / `AnnouncementOutlined` |
| `Cancel` | `CancelFilled` / `CancelOutlined` |
| `CandlestickChart` | `CandlestickChartFilled` / `CandlestickChartOutlined` |
| `CardGiftcard` | `GiftFilled` / `GiftOutlined` |
| `Cast` | `Cast` |
| `Celebration` | `CelebrateFilled` / `CelebrateOutlined` |
| `CenterFocusStrong` | `CenterFocusFilled` / `CenterFocusOutlined` |
| `CenterFocusWeak` | `CenterFocusFilled` / `CenterFocusOutlined` |
| `Chair` | `ChairFilled` / `ChairOutlined` |
| `ChangeHistory` | `TriangleFilled` / `TriangleOutlined` |
| `Chat` | `ChatFilled` / `ChatOutlined` |
| `ChatBubble` | `ChatBubbleFilled` / `ChatBubbleOutlined` |
| `ChatBubbleOutline` | `ChatBubbleFilled` / `ChatBubbleOutlined` |
| `Check` | `Check` |
| `CheckBox` | `CheckBoxFilled` / `CheckBoxOutlined` |
| `CheckBoxOutlineBlank` | `SquareFilled` / `SquareOutlined` |
| `CheckCircle` | `CheckCircleFilled` / `CheckCircleOutlined` |
| `CheckCircleOutline` | `CheckCircleFilled` / `CheckCircleOutlined` |
| `Checklist` | `Checklist` |
| `Checkroom` | `Hanger` |
| `ChevronLeft` | `ChevronLeft` |
| `ChevronRight` | `ChevronRight` |
| `ChildCare` | `BabyFilled` / `BabyOutlined` |
| `ChildFriendly` | `BabyFilled` / `BabyOutlined` |
| `Chrome` | `ChromeFilled` / `ChromeOutlined` |
| `ChromeReaderMode` | `BookOpenFilled` / `BookOpenOutlined` |
| `Church` | `TempleFilled` / `TempleOutlined` |
| `Circle` | `CircleFilled` / `CircleOutlined` |
| `CleaningServices` | `EraserFilled` / `EraserOutlined` |
| `Clear` | `Close` |
| `Close` | `Close` |
| `CloseFullscreen` | `CloseFull` |
| `Cloud` | `CloudFilled` / `CloudOutlined` |
| `CloudDone` | `CloudDoneFilled` / `CloudDoneOutlined` |
| `CloudDownload` | `CloudDownloadFilled` / `CloudDownloadOutlined` |
| `CloudOff` | `CloudOffFilled` / `CloudOffOutlined` |
| `CloudQueue` | `CloudFilled` / `CloudOutlined` |
| `CloudUpload` | `CloudUploadFilled` / `CloudUploadOutlined` |
| `Code` | `Code` |
| `CodeOff` | `CodeOff` |
| `ColorLens` | `PaletteFilled` / `PaletteOutlined` |
| `Comment` | `CommentFilled` / `CommentOutlined` |
| `Commute` | `CarFilled` / `CarOutlined` |
| `Compare` | `DiffFilled` / `DiffOutlined` |
| `CompareArrows` | `CompareArrows` |
| `Computer` | `ComputerFilled` / `ComputerOutlined` |
| `ConfirmationNumber` | `TicketFilled` / `TicketOutlined` |
| `Construction` | `ConstructionFilled` / `ConstructionOutlined` |
| `Contactless` | `Contactless` |
| `ContactPage` | `IdCardFilled` / `IdCardOutlined` |
| `Contacts` | `ContactsFilled` / `ContactsOutlined` |
| `ContentCopy` | `CopyFilled` / `CopyOutlined` |
| `ContentCut` | `CutFilled` / `CutOutlined` |
| `ContentPaste` | `PasteFilled` / `PasteOutlined` |
| `Contrast` | `Contrast` |
| `ControlPoint` | `AddCircleFilled` / `AddCircleOutlined` |
| `Cookie` | `CookieFilled` / `CookieOutlined` |
| `Copyright` | `CopyrightFilled` / `CopyrightOutlined` |
| `Coronavirus` | `VirusFilled` / `VirusOutlined` |
| `CorporateFare` | `BusinessFilled` / `BusinessOutlined` |
| `Cottage` | `CottageFilled` / `CottageOutlined` |
| `Create` | `EditFilled` / `EditOutlined` |
| `CreateNewFolder` | `FolderAddFilled` / `FolderAddOutlined` |
| `CreditCard` | `CreditCardFilled` / `CreditCardOutlined` |
| `Crop` | `Crop` |
| `CropDin` | `ShapeRectangle` |
| `CropFree` | `Fullscreen` |
| `CropSquare` | `SquareFilled` / `SquareOutlined` |
| `CurrencyBitcoin` | `CurrencyBitcoin` |
| `CurrencyDollar` | `AttachMoney` |
| `CurrencyEuro` | `CurrencyEuro` |
| `CurrencyPound` | `CurrencyPound` |
| `CurrencyRupee` | `CurrencyRupee` |
| `CurrencyYen` | `CurrencyYen` |
| `DarkMode` | `MoonFilled` / `MoonOutlined` |
| `Dashboard` | `DashboardFilled` / `DashboardOutlined` |
| `DashboardCustomize` | `DashboardFilled` / `DashboardOutlined` |
| `DataArray` | `DataArray` |
| `DataObject` | `DataObject` |
| `DataUsage` | `Loader` |
| `DateRange` | `CalendarTodayFilled` / `CalendarTodayOutlined` |
| `Delete` | `DeleteFilled` / `DeleteOutlined` |
| `DeleteForever` | `DeleteFilled` / `DeleteOutlined` |
| `DeleteOutline` | `DeleteFilled` / `DeleteOutlined` |
| `DeliveryDining` | `DeliveryFilled` / `DeliveryOutlined` |
| `DensityLarge` | `RowHeight` |
| `DensityMedium` | `RowHeight` |
| `DensitySmall` | `RowHeight` |
| `Description` | `FileTextFilled` / `FileTextOutlined` |
| `DesktopWindows` | `ComputerFilled` / `ComputerOutlined` |
| `DeviceHub` | `LanFilled` / `LanOutlined` |
| `Devices` | `DevicesFilled` / `DevicesOutlined` |
| `DevicesOther` | `DevicesFilled` / `DevicesOutlined` |
| `Diamond` | `DiamondFilled` / `DiamondOutlined` |
| `Difference` | `DiffFilled` / `DiffOutlined` |
| `DinnerDining` | `BurgerFilled` / `BurgerOutlined` |
| `Directions` | `RouteFilled` / `RouteOutlined` |
| `DirectionsBike` | `Bicycle` |
| `DirectionsBus` | `BusFilled` / `BusOutlined` |
| `DirectionsCar` | `CarFilled` / `CarOutlined` |
| `DirectionsRailway` | `TrainFilled` / `TrainOutlined` |
| `DirectionsSubway` | `SubwayFilled` / `SubwayOutlined` |
| `DirectionsWalk` | `WalkFilled` / `WalkOutlined` |
| `Dns` | `DnsFilled` / `DnsOutlined` |
| `Domain` | `BusinessFilled` / `BusinessOutlined` |
| `Done` | `Check` |
| `DoneAll` | `CheckDouble` |
| `DoNotDisturb` | `Block` |
| `DoNotDisturbOn` | `RemoveCircleFilled` / `RemoveCircleOutlined` |
| `DonutLarge` | `DonutChart` |
| `DonutSmall` | `DonutChart` |
| `Download` | `Download` |
| `Drafts` | `DraftsFilled` / `DraftsOutlined` |
| `DragHandle` | `DragHandle` |
| `DragIndicator` | `DragHandle` |
| `Draw` | `PenFilled` / `PenOutlined` |
| `DryCleaning` | `Hanger` |
| `East` | `ArrowRight` |
| `Eco` | `SpaFilled` / `SpaOutlined` |
| `Edit` | `EditFilled` / `EditOutlined` |
| `EditNote` | `EditNoteFilled` / `EditNoteOutlined` |
| `Egg` | `EggFilled` / `EggOutlined` |
| `EggAlt` | `EggFilled` / `EggOutlined` |
| `Elderly` | `ElderlyFilled` / `ElderlyOutlined` |
| `ElectricBolt` | `BoltFilled` / `BoltOutlined` |
| `ElectricScooter` | `MotorcycleFilled` / `MotorcycleOutlined` |
| `Email` | `MailFilled` / `MailOutlined` |
| `EmojiEmotions` | `EmojiFilled` / `EmojiOutlined` |
| `EmojiEvents` | `BadgeFilled` / `BadgeOutlined` |
| `EmojiFoodBeverage` | `CoffeeFilled` / `CoffeeOutlined` |
| `Engineering` | `ConstructionFilled` / `ConstructionOutlined` |
| `Equalizer` | `BarChartFilled` / `BarChartOutlined` |
| `Error` | `ErrorFilled` / `ErrorOutlined` |
| `ErrorOutline` | `ErrorFilled` / `ErrorOutlined` |
| `Euro` | `CurrencyEuro` |
| `EuroSymbol` | `CurrencyEuro` |
| `Event` | `EventFilled` / `EventOutlined` |
| `EventAvailable` | `EventFilled` / `EventOutlined` |
| `EventNote` | `EventFilled` / `EventOutlined` |
| `EventRepeat` | `EventRepeatFilled` / `EventRepeatOutlined` |
| `EventSeat` | `SeatFilled` / `SeatOutlined` |
| `EvStation` | `FuelFilled` / `FuelOutlined` |
| `ExitToApp` | `Logout` |
| `ExpandLess` | `ChevronUp` |
| `ExpandMore` | `ChevronDown` |
| `Explore` | `ExploreFilled` / `ExploreOutlined` |
| `FactCheck` | `FactCheckFilled` / `FactCheckOutlined` |
| `FamilyRestroom` | `FamilyFilled` / `FamilyOutlined` |
| `Fastfood` | `RestaurantFilled` / `RestaurantOutlined` |
| `FastForward` | `FastForwardFilled` / `FastForwardOutlined` |
| `FastRewind` | `FastRewindFilled` / `FastRewindOutlined` |
| `Favorite` | `FavoriteFilled` / `FavoriteOutlined` |
| `FavoriteBorder` | `FavoriteFilled` / `FavoriteOutlined` |
| `Feed` | `ArticleFilled` / `ArticleOutlined` |
| `FiberManualRecord` | `CircleFilled` / `CircleOutlined` |
| `FileCopy` | `CopyFilled` / `CopyOutlined` |
| `FileDownload` | `Download` |
| `FileUpload` | `Upload` |
| `FilterAlt` | `FilterFilled` / `FilterOutlined` |
| `FilterAltOff` | `FilterOffFilled` / `FilterOffOutlined` |
| `FilterCenterFocus` | `CenterFocusFilled` / `CenterFocusOutlined` |
| `FilterDrama` | `CloudFilled` / `CloudOutlined` |
| `FilterList` | `FilterList` |
| `FilterListOff` | `FilterOffFilled` / `FilterOffOutlined` |
| `FilterTiltShift` | `Crosshair` |
| `Fingerprint` | `Fingerprint` |
| `FirstPage` | `FirstPage` |
| `FitnessCenter` | `DumbbellFilled` / `DumbbellOutlined` |
| `Flag` | `FlagFilled` / `FlagOutlined` |
| `Flare` | `SparkleFilled` / `SparkleOutlined` |
| `FlashOn` | `BoltFilled` / `BoltOutlined` |
| `Flight` | `FlightFilled` / `FlightOutlined` |
| `Folder` | `FolderFilled` / `FolderOutlined` |
| `FolderOpen` | `FolderFilled` / `FolderOutlined` |
| `FontDownload` | `TextFormat` |
| `FormatAlignCenter` | `FormatAlignCenter` |
| `FormatAlignLeft` | `FormatAlignLeft` |
| `FormatAlignRight` | `FormatAlignRight` |
| `FormatBold` | `FormatBold` |
| `FormatItalic` | `FormatItalic` |
| `FormatLineSpacing` | `RowHeight` |
| `FormatListBulleted` | `ViewListFilled` / `ViewListOutlined` |
| `FormatListNumbered` | `FormatListNumbered` |
| `FormatPaint` | `BrushFilled` / `BrushOutlined` |
| `FormatQuote` | `FormatQuoteFilled` / `FormatQuoteOutlined` |
| `FormatUnderlined` | `FormatUnderlined` |
| `Forum` | `CommentFilled` / `CommentOutlined` |
| `Forward` | `Forward` |
| `FreeBreakfast` | `BreadFilled` / `BreadOutlined` |
| `Fullscreen` | `Fullscreen` |
| `FullscreenExit` | `FullscreenExit` |
| `Functions` | `Functions` |
| `Gavel` | `GavelFilled` / `GavelOutlined` |
| `Gesture` | `PenFilled` / `PenOutlined` |
| `GetApp` | `Download` |
| `GitHub` | `GitHubFilled` / `GitHubOutlined` |
| `GppGood` | `VerifiedUserFilled` / `VerifiedUserOutlined` |
| `GppMaybe` | `ReportFilled` / `ReportOutlined` |
| `GpsFixed` | `Target` |
| `GpsNotFixed` | `Crosshair` |
| `Grade` | `StarFilled` / `StarOutlined` |
| `Grass` | `WheatFilled` / `WheatOutlined` |
| `Grid3x3` | `Grid` |
| `Grid4x4` | `HeatmapChartFilled` / `HeatmapChartOutlined` |
| `GridOn` | `Grid` |
| `GridView` | `GridViewFilled` / `GridViewOutlined` |
| `Group` | `UsersFilled` / `UsersOutlined` |
| `Groups` | `GroupsFilled` / `GroupsOutlined` |
| `GTranslate` | `Translate` |
| `Handshake` | `Handshake` |
| `Handyman` | `BuildFilled` / `BuildOutlined` |
| `Headphones` | `HeadphonesFilled` / `HeadphonesOutlined` |
| `Headset` | `HeadphonesFilled` / `HeadphonesOutlined` |
| `HeadsetMic` | `SupportAgentFilled` / `SupportAgentOutlined` |
| `HealthAndSafety` | `MedicalKitFilled` / `MedicalKitOutlined` |
| `Height` | `RowHeight` |
| `Help` | `HelpFilled` / `HelpOutlined` |
| `HelpOutline` | `HelpFilled` / `HelpOutlined` |
| `Hexagon` | `HexagonFilled` / `HexagonOutlined` |
| `HighlightAlt` | `Select` |
| `HighlightOff` | `CancelFilled` / `CancelOutlined` |
| `Hiking` | `HikingFilled` / `HikingOutlined` |
| `History` | `History` |
| `Home` | `HomeFilled` / `HomeOutlined` |
| `HomeWork` | `HomeWorkFilled` / `HomeWorkOutlined` |
| `HorizontalRule` | `Remove` |
| `Hotel` | `HotelFilled` / `HotelOutlined` |
| `HourglassBottom` | `HourglassFilled` / `HourglassOutlined` |
| `HourglassEmpty` | `HourglassFilled` / `HourglassOutlined` |
| `HourglassTop` | `HourglassFilled` / `HourglassOutlined` |
| `House` | `CottageFilled` / `CottageOutlined` |
| `Html` | `Code` |
| `Https` | `LockFilled` / `LockOutlined` |
| `Hub` | `WebhookFilled` / `WebhookOutlined` |
| `Image` | `ImageFilled` / `ImageOutlined` |
| `ImportContacts` | `BookOpenFilled` / `BookOpenOutlined` |
| `ImportExport` | `SwapVert` |
| `Inbox` | `InboxFilled` / `InboxOutlined` |
| `IndeterminateCheckBox` | `IndeterminateCheckBoxFilled` / `IndeterminateCheckBoxOutlined` |
| `Info` | `InfoFilled` / `InfoOutlined` |
| `InfoOutlined` | `InfoFilled` / `InfoOutlined` |
| `InsertDriveFile` | `FileFilled` / `FileOutlined` |
| `InsertLink` | `Link` |
| `InsertPhoto` | `ImageFilled` / `ImageOutlined` |
| `Insights` | `InsightsFilled` / `InsightsOutlined` |
| `Instagram` | `InstagramFilled` / `InstagramOutlined` |
| `Inventory` | `FactCheckFilled` / `FactCheckOutlined` |
| `Inventory2` | `ArchiveFilled` / `ArchiveOutlined` |
| `InvertColors` | `WaterDropFilled` / `WaterDropOutlined` |
| `Key` | `KeyFilled` / `KeyOutlined` |
| `Keyboard` | `KeyboardFilled` / `KeyboardOutlined` |
| `KeyboardArrowDown` | `ChevronDown` |
| `KeyboardArrowLeft` | `ChevronLeft` |
| `KeyboardArrowRight` | `ChevronRight` |
| `KeyboardArrowUp` | `ChevronUp` |
| `KeyboardDoubleArrowLeft` | `ChevronsLeft` |
| `KeyboardDoubleArrowRight` | `ChevronsRight` |
| `KeyboardReturn` | `Return` |
| `KeyboardVoice` | `MicFilled` / `MicOutlined` |
| `KingBed` | `HotelFilled` / `HotelOutlined` |
| `Kitchen` | `FridgeFilled` / `FridgeOutlined` |
| `Label` | `TagFilled` / `TagOutlined` |
| `Lan` | `LanFilled` / `LanOutlined` |
| `Language` | `Language` |
| `Laptop` | `LaptopFilled` / `LaptopOutlined` |
| `LaptopMac` | `LaptopFilled` / `LaptopOutlined` |
| `LastPage` | `LastPage` |
| `Launch` | `ExternalLink` |
| `Layers` | `LayersFilled` / `LayersOutlined` |
| `Leaderboard` | `BarChartFilled` / `BarChartOutlined` |
| `LeetCode` | `LeetCode` |
| `Lens` | `CircleFilled` / `CircleOutlined` |
| `LibraryAdd` | `AddBoxFilled` / `AddBoxOutlined` |
| `LibraryMusic` | `MusicFilled` / `MusicOutlined` |
| `LightMode` | `SunFilled` / `SunOutlined` |
| `Link` | `Link` |
| `LinkedIn` | `LinkedInFilled` / `LinkedInOutlined` |
| `LinkOff` | `LinkOff` |
| `Liquor` | `CocktailFilled` / `CocktailOutlined` |
| `List` | `ViewListFilled` / `ViewListOutlined` |
| `LiveTv` | `TvFilled` / `TvOutlined` |
| `LocalActivity` | `TicketFilled` / `TicketOutlined` |
| `LocalAtm` | `BanknotesFilled` / `BanknotesOutlined` |
| `LocalBar` | `CocktailFilled` / `CocktailOutlined` |
| `LocalCafe` | `CoffeeFilled` / `CoffeeOutlined` |
| `LocalConvenienceStore` | `StorefrontFilled` / `StorefrontOutlined` |
| `LocalDining` | `RestaurantFilled` / `RestaurantOutlined` |
| `LocalDrink` | `DrinkFilled` / `DrinkOutlined` |
| `LocalFireDepartment` | `FlameFilled` / `FlameOutlined` |
| `LocalFlorist` | `FlowerFilled` / `FlowerOutlined` |
| `LocalGasStation` | `FuelFilled` / `FuelOutlined` |
| `LocalGroceryStore` | `CartFilled` / `CartOutlined` |
| `LocalHospital` | `HospitalFilled` / `HospitalOutlined` |
| `LocalLaundryService` | `LaundryFilled` / `LaundryOutlined` |
| `LocalLibrary` | `BookFilled` / `BookOutlined` |
| `LocalMall` | `ShoppingBagFilled` / `ShoppingBagOutlined` |
| `LocalMovies` | `MovieFilled` / `MovieOutlined` |
| `LocalOffer` | `TagFilled` / `TagOutlined` |
| `LocalPhone` | `CallFilled` / `CallOutlined` |
| `LocalShipping` | `TruckFilled` / `TruckOutlined` |
| `LocalTaxi` | `TaxiFilled` / `TaxiOutlined` |
| `LocationCity` | `ApartmentFilled` / `ApartmentOutlined` |
| `LocationOn` | `LocationFilled` / `LocationOutlined` |
| `Lock` | `LockFilled` / `LockOutlined` |
| `LockClock` | `LockClockFilled` / `LockClockOutlined` |
| `LockOpen` | `LockOpenFilled` / `LockOpenOutlined` |
| `LockOutline` | `LockFilled` / `LockOutlined` |
| `Login` | `Login` |
| `Logout` | `Logout` |
| `Loop` | `Sync` |
| `LunchDining` | `BurgerFilled` / `BurgerOutlined` |
| `Mail` | `MailFilled` / `MailOutlined` |
| `MailOutline` | `MailFilled` / `MailOutlined` |
| `ManageAccounts` | `SupervisorAccountFilled` / `SupervisorAccountOutlined` |
| `ManageSearch` | `QueryStats` |
| `Map` | `MapFilled` / `MapOutlined` |
| `MarkEmailRead` | `DraftsFilled` / `DraftsOutlined` |
| `MedicalInformation` | `HospitalFilled` / `HospitalOutlined` |
| `MedicalServices` | `MedicalKitFilled` / `MedicalKitOutlined` |
| `Medication` | `PillFilled` / `PillOutlined` |
| `Menu` | `Menu` |
| `MenuBook` | `BookOpenFilled` / `BookOpenOutlined` |
| `MenuOpen` | `MenuOpen` |
| `MergeType` | `Merge` |
| `Message` | `ChatFilled` / `ChatOutlined` |
| `Mic` | `MicFilled` / `MicOutlined` |
| `MicOff` | `MicOffFilled` / `MicOffOutlined` |
| `MilitaryTech` | `BadgeFilled` / `BadgeOutlined` |
| `ModeComment` | `ChatBubbleFilled` / `ChatBubbleOutlined` |
| `ModeEdit` | `EditFilled` / `EditOutlined` |
| `MonetizationOn` | `CoinFilled` / `CoinOutlined` |
| `Money` | `BanknotesFilled` / `BanknotesOutlined` |
| `Monitor` | `ComputerFilled` / `ComputerOutlined` |
| `Mood` | `EmojiFilled` / `EmojiOutlined` |
| `Moped` | `MotorcycleFilled` / `MotorcycleOutlined` |
| `MoreHoriz` | `MoreHoriz` |
| `MoreTime` | `MoreTime` |
| `MoreVert` | `MoreVert` |
| `Mosque` | `TempleFilled` / `TempleOutlined` |
| `Mouse` | `CursorFilled` / `CursorOutlined` |
| `MoveToInbox` | `InboxFilled` / `InboxOutlined` |
| `Movie` | `MovieFilled` / `MovieOutlined` |
| `MusicNote` | `MusicFilled` / `MusicOutlined` |
| `NavigateBefore` | `ChevronLeft` |
| `NavigateNext` | `ChevronRight` |
| `Navigation` | `PointerFilled` / `PointerOutlined` |
| `NearMe` | `CursorFilled` / `CursorOutlined` |
| `NetworkCheck` | `GaugeFilled` / `GaugeOutlined` |
| `NetworkWifi` | `Wifi` |
| `NewReleases` | `VerifiedFilled` / `VerifiedOutlined` |
| `Newspaper` | `NewspaperFilled` / `NewspaperOutlined` |
| `Nfc` | `Contactless` |
| `NightsStay` | `MoonFilled` / `MoonOutlined` |
| `NoEncryption` | `LockOpenFilled` / `LockOpenOutlined` |
| `North` | `ArrowUp` |
| `NorthEast` | `ArrowUpRight` |
| `NorthWest` | `ArrowUpLeft` |
| `Notes` | `NoteFilled` / `NoteOutlined` |
| `Notifications` | `NotificationsFilled` / `NotificationsOutlined` |
| `NotificationsActive` | `NotificationsActiveFilled` / `NotificationsActiveOutlined` |
| `NotificationsNone` | `NotificationsFilled` / `NotificationsOutlined` |
| `NotificationsOff` | `NotificationsOffFilled` / `NotificationsOffOutlined` |
| `OfflineBolt` | `OfflineBoltFilled` / `OfflineBoltOutlined` |
| `OilBarrel` | `OilBarrelFilled` / `OilBarrelOutlined` |
| `Opacity` | `WaterDropFilled` / `WaterDropOutlined` |
| `OpenInFull` | `OpenFull` |
| `OpenInNew` | `ExternalLink` |
| `OutlinedFlag` | `FlagFilled` / `FlagOutlined` |
| `Paid` | `CoinFilled` / `CoinOutlined` |
| `Palette` | `PaletteFilled` / `PaletteOutlined` |
| `Park` | `SpaFilled` / `SpaOutlined` |
| `Password` | `PasswordFilled` / `PasswordOutlined` |
| `Pause` | `PauseFilled` / `PauseOutlined` |
| `PauseCircle` | `PauseFilled` / `PauseOutlined` |
| `Payment` | `CreditCardFilled` / `CreditCardOutlined` |
| `Payments` | `BanknotesFilled` / `BanknotesOutlined` |
| `PedalBike` | `Bicycle` |
| `Pentagon` | `PentagonFilled` / `PentagonOutlined` |
| `People` | `UsersFilled` / `UsersOutlined` |
| `PeopleAlt` | `UsersFilled` / `UsersOutlined` |
| `Percent` | `Percent` |
| `PermIdentity` | `IdCardFilled` / `IdCardOutlined` |
| `Person` | `PersonFilled` / `PersonOutlined` |
| `PersonAdd` | `PersonAddFilled` / `PersonAddOutlined` |
| `PersonAddAlt` | `PersonAddFilled` / `PersonAddOutlined` |
| `PersonOutline` | `PersonFilled` / `PersonOutlined` |
| `PersonRemove` | `PersonRemoveFilled` / `PersonRemoveOutlined` |
| `Pets` | `PetsFilled` / `PetsOutlined` |
| `Phone` | `CallFilled` / `CallOutlined` |
| `PhoneAndroid` | `SmartphoneFilled` / `SmartphoneOutlined` |
| `PhoneIphone` | `SmartphoneFilled` / `SmartphoneOutlined` |
| `Photo` | `ImageFilled` / `ImageOutlined` |
| `PhotoCamera` | `CameraFilled` / `CameraOutlined` |
| `PieChart` | `PieChartFilled` / `PieChartOutlined` |
| `Pin` | `PasswordFilled` / `PasswordOutlined` |
| `Place` | `LocationFilled` / `LocationOutlined` |
| `PlayArrow` | `PlayFilled` / `PlayOutlined` |
| `PlayCircle` | `PlayCircleFilled` / `PlayCircleOutlined` |
| `PlayCircleOutline` | `PlayCircleFilled` / `PlayCircleOutlined` |
| `PlaylistAdd` | `RowAddFilled` / `RowAddOutlined` |
| `PlaylistAddCheck` | `WatchlistFilled` / `WatchlistOutlined` |
| `Plumbing` | `FaucetFilled` / `FaucetOutlined` |
| `Poll` | `AnalyticsFilled` / `AnalyticsOutlined` |
| `Polyline` | `Polyline` |
| `Power` | `Power` |
| `PowerSettingsNew` | `Power` |
| `PrecisionManufacturing` | `RobotFilled` / `RobotOutlined` |
| `PresentToAll` | `ScreenShareFilled` / `ScreenShareOutlined` |
| `PriceChange` | `PriceChangeFilled` / `PriceChangeOutlined` |
| `Print` | `PrintFilled` / `PrintOutlined` |
| `PropaneTank` | `OilBarrelFilled` / `OilBarrelOutlined` |
| `Public` | `Language` |
| `Publish` | `Upload` |
| `PushPin` | `PushPinFilled` / `PushPinOutlined` |
| `QrCode` | `QrCodeFilled` / `QrCodeOutlined` |
| `QrCode2` | `QrCodeFilled` / `QrCodeOutlined` |
| `QrCodeScanner` | `Barcode` |
| `QueryStats` | `QueryStats` |
| `Quiz` | `HelpFilled` / `HelpOutlined` |
| `Radar` | `RadarChartFilled` / `RadarChartOutlined` |
| `RadioButtonChecked` | `RadioChecked` |
| `RadioButtonUnchecked` | `RadioUnchecked` |
| `Receipt` | `ReceiptFilled` / `ReceiptOutlined` |
| `ReceiptLong` | `ReceiptLongFilled` / `ReceiptLongOutlined` |
| `RecentActors` | `ContactsFilled` / `ContactsOutlined` |
| `Redeem` | `GiftFilled` / `GiftOutlined` |
| `Redo` | `Redo` |
| `Refresh` | `Refresh` |
| `Remove` | `Remove` |
| `RemoveCircle` | `RemoveCircleFilled` / `RemoveCircleOutlined` |
| `RemoveCircleOutline` | `RemoveCircleFilled` / `RemoveCircleOutlined` |
| `RemoveRedEye` | `VisibilityFilled` / `VisibilityOutlined` |
| `Repeat` | `Repeat` |
| `Replay` | `Refresh` |
| `ReplayCircle` | `Replay` |
| `Reply` | `Reply` |
| `ReplyAll` | `ReplyAll` |
| `Report` | `ReportFilled` / `ReportOutlined` |
| `ReportProblem` | `WarningFilled` / `WarningOutlined` |
| `Restaurant` | `RestaurantFilled` / `RestaurantOutlined` |
| `RestaurantMenu` | `RestaurantFilled` / `RestaurantOutlined` |
| `Restore` | `History` |
| `Rocket` | `RocketFilled` / `RocketOutlined` |
| `RocketLaunch` | `RocketFilled` / `RocketOutlined` |
| `Room` | `LocationFilled` / `LocationOutlined` |
| `Route` | `RouteFilled` / `RouteOutlined` |
| `RssFeed` | `RssFeed` |
| `Rule` | `Checklist` |
| `Sanitizer` | `SanitizerFilled` / `SanitizerOutlined` |
| `Save` | `SaveFilled` / `SaveOutlined` |
| `Savings` | `PiggyBankFilled` / `PiggyBankOutlined` |
| `ScatterPlot` | `ScatterChart` |
| `Schedule` | `ClockFilled` / `ClockOutlined` |
| `Schema` | `SchemaFilled` / `SchemaOutlined` |
| `School` | `SchoolFilled` / `SchoolOutlined` |
| `Science` | `MicroscopeFilled` / `MicroscopeOutlined` |
| `ScreenShare` | `ScreenShareFilled` / `ScreenShareOutlined` |
| `SdCard` | `SdCardFilled` / `SdCardOutlined` |
| `SdStorage` | `SdCardFilled` / `SdCardOutlined` |
| `Search` | `Search` |
| `Security` | `ShieldFilled` / `ShieldOutlined` |
| `SelectAll` | `Select` |
| `SelfImprovement` | `MeditationFilled` / `MeditationOutlined` |
| `Sell` | `TagFilled` / `TagOutlined` |
| `Send` | `SendFilled` / `SendOutlined` |
| `SentimentSatisfied` | `EmojiFilled` / `EmojiOutlined` |
| `Settings` | `SettingsFilled` / `SettingsOutlined` |
| `SettingsEthernet` | `ArrowLeftRight` |
| `SettingsSuggest` | `SettingsFilled` / `SettingsOutlined` |
| `Share` | `ShareFilled` / `ShareOutlined` |
| `Shield` | `ShieldFilled` / `ShieldOutlined` |
| `ShoppingBag` | `ShoppingBagFilled` / `ShoppingBagOutlined` |
| `ShoppingCart` | `CartFilled` / `CartOutlined` |
| `Shortcut` | `Forward` |
| `ShowChart` | `LineChart` |
| `SimCardDownload` | `FileDownloadFilled` / `FileDownloadOutlined` |
| `SkipNext` | `SkipNextFilled` / `SkipNextOutlined` |
| `SkipPrevious` | `SkipPreviousFilled` / `SkipPreviousOutlined` |
| `SmartDisplay` | `PlayCircleFilled` / `PlayCircleOutlined` |
| `Smartphone` | `SmartphoneFilled` / `SmartphoneOutlined` |
| `SmartToy` | `RobotFilled` / `RobotOutlined` |
| `Sms` | `ChatFilled` / `ChatOutlined` |
| `Soap` | `SanitizerFilled` / `SanitizerOutlined` |
| `Sort` | `FilterList` |
| `SortByAlpha` | `SortDesc` |
| `South` | `ArrowDown` |
| `SouthEast` | `ArrowDownRight` |
| `SouthWest` | `ArrowDownLeft` |
| `Spa` | `SpaFilled` / `SpaOutlined` |
| `SpaceDashboard` | `DashboardFilled` / `DashboardOutlined` |
| `Speed` | `GaugeFilled` / `GaugeOutlined` |
| `Spellcheck` | `Spellcheck` |
| `Sports` | `WhistleFilled` / `WhistleOutlined` |
| `SportsFootball` | `SportsSoccerFilled` / `SportsSoccerOutlined` |
| `SportsScore` | `WhistleFilled` / `WhistleOutlined` |
| `SportsSoccer` | `SportsSoccerFilled` / `SportsSoccerOutlined` |
| `Square` | `SquareFilled` / `SquareOutlined` |
| `SquareFoot` | `RulerFilled` / `RulerOutlined` |
| `SsidChart` | `Indicator` |
| `StackedLineChart` | `AreaChartFilled` / `AreaChartOutlined` |
| `Star` | `StarFilled` / `StarOutlined` |
| `StarBorder` | `StarFilled` / `StarOutlined` |
| `StarHalf` | `StarHalf` |
| `StarOutline` | `StarFilled` / `StarOutlined` |
| `StickyNote2` | `NoteFilled` / `NoteOutlined` |
| `Stop` | `StopFilled` / `StopOutlined` |
| `StopCircle` | `StopFilled` / `StopOutlined` |
| `Storage` | `DatabaseFilled` / `DatabaseOutlined` |
| `Store` | `StorefrontFilled` / `StorefrontOutlined` |
| `Storefront` | `StorefrontFilled` / `StorefrontOutlined` |
| `Straighten` | `RulerFilled` / `RulerOutlined` |
| `SubdirectoryArrowLeft` | `Return` |
| `Subscriptions` | `SubscriptionsFilled` / `SubscriptionsOutlined` |
| `Subway` | `SubwayFilled` / `SubwayOutlined` |
| `SupervisorAccount` | `SupervisorAccountFilled` / `SupervisorAccountOutlined` |
| `SupportAgent` | `SupportAgentFilled` / `SupportAgentOutlined` |
| `SwapHoriz` | `SwapHoriz` |
| `SwapVert` | `SwapVert` |
| `Sync` | `Sync` |
| `TableChart` | `TableFilled` / `TableOutlined` |
| `TableRows` | `TableFilled` / `TableOutlined` |
| `TableView` | `TableFilled` / `TableOutlined` |
| `TaskAlt` | `CheckCircleFilled` / `CheckCircleOutlined` |
| `Telegram` | `TelegramFilled` / `TelegramOutlined` |
| `TempleBuddhist` | `TempleFilled` / `TempleOutlined` |
| `TempleHindu` | `TempleFilled` / `TempleOutlined` |
| `Terminal` | `TerminalFilled` / `TerminalOutlined` |
| `TextFields` | `TextFields` |
| `TextFormat` | `TextFormat` |
| `TextSnippet` | `FileTextFilled` / `FileTextOutlined` |
| `TheaterComedy` | `TheaterMasksFilled` / `TheaterMasksOutlined` |
| `Theaters` | `MovieFilled` / `MovieOutlined` |
| `ThumbDown` | `ThumbDownFilled` / `ThumbDownOutlined` |
| `ThumbDownAlt` | `ThumbDownFilled` / `ThumbDownOutlined` |
| `ThumbUp` | `ThumbUpFilled` / `ThumbUpOutlined` |
| `ThumbUpAlt` | `ThumbUpFilled` / `ThumbUpOutlined` |
| `Timeline` | `LineChart` |
| `Timer` | `TimerFilled` / `TimerOutlined` |
| `TimeToLeave` | `CarFilled` / `CarOutlined` |
| `Title` | `TextFields` |
| `Today` | `CalendarTodayFilled` / `CalendarTodayOutlined` |
| `ToggleOff` | `ToggleOff` |
| `ToggleOn` | `ToggleOnFilled` / `ToggleOnOutlined` |
| `Toll` | `CoinsFilled` / `CoinsOutlined` |
| `Tonality` | `Contrast` |
| `Tour` | `FlagFilled` / `FlagOutlined` |
| `TrackChanges` | `Target` |
| `Train` | `TrainFilled` / `TrainOutlined` |
| `Translate` | `Translate` |
| `TrendingDown` | `TrendingDown` |
| `TrendingFlat` | `TrendingFlat` |
| `TrendingUp` | `TrendingUp` |
| `Tune` | `TuneFilled` / `TuneOutlined` |
| `Tv` | `TvFilled` / `TvOutlined` |
| `Twitter` | `XLogo` |
| `TwoWheeler` | `MotorcycleFilled` / `MotorcycleOutlined` |
| `UIReload` | `UIReloadLogoFilled` / `UIReloadLogoOutlined` |
| `Undo` | `Undo` |
| `UnfoldMore` | `ChevronsUpDown` |
| `Update` | `History` |
| `Upload` | `Upload` |
| `UploadFile` | `FileUploadFilled` / `FileUploadOutlined` |
| `Usb` | `UsbFilled` / `UsbOutlined` |
| `Vaccines` | `PillFilled` / `PillOutlined` |
| `Verified` | `VerifiedFilled` / `VerifiedOutlined` |
| `VerifiedUser` | `VerifiedUserFilled` / `VerifiedUserOutlined` |
| `VerticalSplit` | `ColumnsFilled` / `ColumnsOutlined` |
| `Vibration` | `VibrationFilled` / `VibrationOutlined` |
| `VideoCall` | `VideoFilled` / `VideoOutlined` |
| `Videocam` | `VideoFilled` / `VideoOutlined` |
| `VideoLibrary` | `SubscriptionsFilled` / `SubscriptionsOutlined` |
| `ViewColumn` | `ViewColumnFilled` / `ViewColumnOutlined` |
| `ViewList` | `ViewListFilled` / `ViewListOutlined` |
| `ViewQuilt` | `LayoutFilled` / `LayoutOutlined` |
| `ViewSidebar` | `SidebarOpenFilled` / `SidebarOpenOutlined` |
| `ViewWeek` | `ViewColumnFilled` / `ViewColumnOutlined` |
| `Villa` | `CottageFilled` / `CottageOutlined` |
| `Visibility` | `VisibilityFilled` / `VisibilityOutlined` |
| `VisibilityOff` | `VisibilityOffFilled` / `VisibilityOffOutlined` |
| `Voicemail` | `VoicemailFilled` / `VoicemailOutlined` |
| `VolumeDown` | `VolumeDownFilled` / `VolumeDownOutlined` |
| `VolumeMute` | `MuteFilled` / `MuteOutlined` |
| `VolumeOff` | `MuteFilled` / `MuteOutlined` |
| `VolumeUp` | `VolumeFilled` / `VolumeOutlined` |
| `VolunteerActivism` | `HandHeartFilled` / `HandHeartOutlined` |
| `VpnKey` | `KeyFilled` / `KeyOutlined` |
| `Wallpaper` | `ImageFilled` / `ImageOutlined` |
| `Warning` | `WarningFilled` / `WarningOutlined` |
| `WarningAmber` | `WarningFilled` / `WarningOutlined` |
| `WaterDrop` | `WaterDropFilled` / `WaterDropOutlined` |
| `WaterfallChart` | `WaterfallChartFilled` / `WaterfallChartOutlined` |
| `WbSunny` | `SunFilled` / `SunOutlined` |
| `Web` | `LayoutFilled` / `LayoutOutlined` |
| `Webhook` | `WebhookFilled` / `WebhookOutlined` |
| `Weekend` | `ChairFilled` / `ChairOutlined` |
| `West` | `ArrowLeft` |
| `Whatshot` | `FlameFilled` / `FlameOutlined` |
| `WidthFull` | `ArrowLeftRight` |
| `Wifi` | `Wifi` |
| `WifiOff` | `WifiOff` |
| `Window` | `GridViewFilled` / `GridViewOutlined` |
| `Windows` | `Microsoft` |
| `WineBar` | `CocktailFilled` / `CocktailOutlined` |
| `Work` | `WorkFilled` / `WorkOutlined` |
| `WorkHistory` | `WorkHistoryFilled` / `WorkHistoryOutlined` |
| `WorkOutline` | `WorkFilled` / `WorkOutlined` |
| `WorkspacePremium` | `BadgeFilled` / `BadgeOutlined` |
| `Workspaces` | `RowGroupFilled` / `RowGroupOutlined` |
| `ZoomIn` | `ZoomIn` |
| `ZoomOut` | `ZoomOut` |

<!-- names:end -->
