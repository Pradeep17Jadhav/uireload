/**
 * The icon set, as a gallery.
 *
 * One story per category rather than one per icon, because the question a reviewer is answering
 * is not "is `AddFilled` correct" - the unit tests answer that - it is "does this set look like
 * one set". A category shelf answers that without mounting the whole set at once.
 *
 * No stylesheet is imported: `.storybook/preview.tsx` loads the assembled
 * `dist/index.css`, so what this renders is what a consumer gets.
 */

import type { Meta, StoryObj } from "@storybook/react";

import { SIZES } from "../foundations";
import { ICON_NAMES, ICON_SET } from "./_set";

const meta = {
  title: "Icons/Gallery",
  parameters: {
    docs: {
      description: {
        component:
          "Every icon is a vector on a shared 24 unit grid, sized in `em` so it matches the text " +
          "beside it. Supply `title` to give one an accessible name; omit it and it is " +
          "decorative, which is what an icon beside a visible label almost always is.",
      },
    },
  },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * The categories the gallery is split into.
 *
 * The set has over 600 modules, and the single gallery that rendered every one of them at every
 * token size mounted thousands of SVGs at once and froze the Storybook tab. Each category is now a
 * story of its own, so a page mounts one shelf at a time. The first pattern that matches an icon's
 * base name (without `Filled` or `Outlined`) wins; anything unmatched lands in "Places and life".
 */
const CATEGORIES: ReadonlyArray<{ title: string; match: RegExp }> = [
  {
    title: "Trading and charts",
    match:
      /Chart|Analytics|Insights|AutoGraph|QueryStats|Trend|Fib|ParallelChannel|Position|^Ray$|Polyline|Line$|Crosshair|Watchlist|^Target$|Magnet|ShapeRectangle|^Indicator$/,
  },
  {
    title: "Finance and commerce",
    match:
      /Money|Bank|Banknotes|Cash|Coin|Currency|CreditCard|Contactless|Wallet|PiggyBank|Percent|PriceChange|Receipt|Cart|ShoppingBag|Storefront|^Tag$|Gift|Ticket|Calculator|Diamond|Business|^Work|Handshake|Gavel|Subscriptions|Delivery|Truck/,
  },
  {
    title: "Arrows and navigation",
    match:
      /^Arrow|^Chevron|Page$|^Menu|^More(Horiz|Vert)$|^Home$|^Apps$|^Grid|Explore|^Return$|^Forward$|^Reply|Swap|CompareArrows|ExternalLink|Fullscreen|Full$|Log(in|out)|^Redo$|^Undo$|Refresh|^Sync$|^Repeat$|^Replay$|^Sort|DragHandle|Cursor|Pointer/,
  },
  {
    title: "Actions and editing",
    match:
      /^Add|^Remove|^Close$|^Check$|CheckDouble|Delete|^Edit|^Copy$|^Cut$|^Paste$|^Save$|Search|^Filter|^Tune$|Settings|Download|Upload|Share|Print|^Link|Attachment|Zoom|Crop|Eraser|Brush|^Pen$|^Format|^Text|Spellcheck|^Select$|Archive|Bookmark|PushPin|Visibility|^Lock|^Key$|Password|Fingerprint|^Block$|^Cancel$|Merge|Split|Build|Construction|Ruler|Palette|^Blur$|Contrast|CenterFocus/,
  },
  {
    title: "Status and feedback",
    match:
      /^Info$|Warning|^Error$|^Help$|^Report$|Verified|Shield|Notifications|Loader|Hourglass|Timer|Clock|Alarm|^Star|Favorite|^Thumb|^Flag$|^Badge$|Trophy|Toggle|^Radio|CheckBox|CheckCircle|^Circle$|^Square$|^RoundedRectangle$|^Ellipse$|^Triangle$|^Heart$|^Hexagon$|^Pentagon$|^Semicircle$|^Cube$|^Cylinder$|^Zigzag$/,
  },
  {
    title: "Files and data",
    match:
      /File|Folder|Article|^Book|Journal|^Note$|Drafts|Inbox|Database|^Data|^Dns$|^Table$|Schema|^Code|Terminal|Webhook|Functions|Cloud|SdCard|^Usb$|^Image$|Layers|^View|Checklist|FactCheck|Dashboard|^Lan$|Copyright|QrCode|Barcode/,
  },
  {
    title: "Communication and people",
    match:
      /Mail|Chat|Comment|^Call|^Send$|Announcement|^At$|Contacts|Person|Users|Groups|AccountCircle|Supervisor|SupportAgent|Family|Baby|Elderly|Translate|Language|RssFeed|Voicemail|Emoji|IdCard|HandHeart/,
  },
  {
    title: "Media and devices",
    match:
      /^Play$|^Pause$|^Stop$|^Skip|^Fast|Music|Album|Movie|^Video$|Camera|^Mic|^Mute$|Volume|Headphones|^Tv$|^Cast$|ScreenShare|Computer|Laptop|Smartphone|Devices|Keyboard|Mouse|Battery|Bluetooth|Wifi|^Power$|Bolt|Vibration|Robot|AISparkle|^Chrome$/,
  },
];

const baseName = (name: string): string => name.replace(/(Filled|Outlined)$/, "");

function categoryOf(name: string): string {
  const base = baseName(name);
  return CATEGORIES.find((category) => category.match.test(base))?.title ?? "Places and life";
}

const iconsIn = (title: string) => ICON_NAMES.filter((name) => categoryOf(name) === title);

/** One icon on a tile, large enough to read, with its module name underneath. */
function tile(name: keyof typeof ICON_SET) {
  const Icon = ICON_SET[name];
  if (Icon === undefined) return null;

  return (
    <figure
      key={name}
      style={{
        alignItems: "center",
        border: "1px solid var(--uir-border)",
        borderRadius: "10px",
        display: "flex",
        flexDirection: "column",
        gap: "0.625rem",
        margin: 0,
        padding: "1rem 0.5rem 0.75rem",
        background: "var(--uir-surface-raised)",
      }}
    >
      <Icon size="2rem" />
      <figcaption
        style={{
          color: "var(--uir-text-muted)",
          fontSize: "0.6875rem",
          overflowWrap: "anywhere",
          textAlign: "center",
        }}
      >
        {name}
      </figcaption>
    </figure>
  );
}

function Shelf({ title }: { title: string }) {
  const names = iconsIn(title);
  return (
    <section>
      <h3 style={{ margin: "0 0 1rem", fontSize: "0.9375rem", fontWeight: 600 }}>
        {title} <span style={{ color: "var(--uir-text-muted)", fontWeight: 400 }}>({names.length})</span>
      </h3>
      <div
        style={{
          display: "grid",
          gap: "0.75rem",
          gridTemplateColumns: "repeat(auto-fill, minmax(8.5rem, 1fr))",
        }}
      >
        {names.map((name) => tile(name))}
      </div>
    </section>
  );
}

const shelf = (title: string): Story => ({ name: title, render: () => <Shelf title={title} /> });

export const TradingAndCharts = shelf("Trading and charts");
export const FinanceAndCommerce = shelf("Finance and commerce");
export const ArrowsAndNavigation = shelf("Arrows and navigation");
export const ActionsAndEditing = shelf("Actions and editing");
export const StatusAndFeedback = shelf("Status and feedback");
export const FilesAndData = shelf("Files and data");
export const CommunicationAndPeople = shelf("Communication and people");
export const MediaAndDevices = shelf("Media and devices");
export const PlacesAndLife = shelf("Places and life");

const SAMPLE = [
  "HomeOutlined",
  "SearchOutlined",
  "SettingsOutlined",
  "WarningOutlined",
  "CheckCircleFilled",
  "CandlestickChartOutlined",
  "WalletOutlined",
  "MailOutlined",
] as const;

/** The token sizes, on a handful of icons, so the optical sizes can be compared side by side. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      {SIZES.map((size) => (
        <div key={size} style={{ alignItems: "center", display: "flex", gap: "1.25rem" }}>
          <code style={{ fontSize: "0.75rem", inlineSize: "3rem", opacity: 0.6 }}>{size}</code>
          {SAMPLE.map((name) => {
            const Icon = ICON_SET[name as keyof typeof ICON_SET];
            return Icon === undefined ? null : <Icon key={name} size={size} />;
          })}
        </div>
      ))}
    </div>
  ),
};

/**
 * Decorative and named, side by side.
 *
 * The left row is what ships by default and appears in no accessibility tree; the right
 * is the same glyphs with a name. Both look identical, which is the intended outcome -
 * being nameable should cost nothing visually.
 */
export const AccessibleNames: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "max-content max-content" }}>
      <div style={{ display: "flex", gap: "1.25rem" }}>
        <ICON_SET.HomeFilled size="lg" />
        <ICON_SET.WarningOutlined size="lg" />
        <ICON_SET.CheckCircleFilled size="lg" />
      </div>
      <div style={{ display: "flex", gap: "1.25rem" }}>
        <ICON_SET.HomeFilled size="lg" title="Add item" />
        <ICON_SET.WarningOutlined size="lg" title="Warning" />
        <ICON_SET.CheckCircleFilled size="lg" title="Done" />
      </div>
    </div>
  ),
};

/**
 * At a size no control uses.
 *
 * The grid check is not the same as the scaling check: a glyph can sit inside its 24 unit
 * box and still fall apart at 64px, where a one-unit stroke is visible as a step.
 */
export const Large: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
      <ICON_SET.HomeFilled size="4rem" />
      <ICON_SET.WarningOutlined size="4rem" />
      <ICON_SET.At size="4rem" />
      <ICON_SET.CircleOutlined size="4rem" />
      <ICON_SET.BugFilled size="4rem" />
    </div>
  ),
};

/**
 * In both schemes.
 *
 * An icon paints with `currentColor` and nothing else, so the only thing that can go
 * wrong in a dark scheme is a literal colour somewhere in the set. This is where that
 * shows up.
 */
export const Schemes: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {(["light", "dark"] as const).map((scheme) => (
        <div
          key={scheme}
          data-uir-scheme={scheme}
          style={{
            background: "var(--uir-background)",
            borderRadius: "12px",
            color: "var(--uir-text)",
            display: "flex",
            flexWrap: "wrap",
            gap: "1rem",
            padding: "1rem",
          }}
        >
          {ICON_NAMES.slice(0, 48).map((name) => {
            const Icon = ICON_SET[name];
            return Icon === undefined ? null : <Icon key={name} size="lg" />;
          })}
        </div>
      ))}
    </div>
  ),
};
