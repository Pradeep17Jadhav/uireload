/**
 * The icon set, as a gallery.
 *
 * One story per category rather than one per icon, because the question a reviewer is answering
 * is not "is `AddFilled` correct" - the unit tests answer that - it is "does this set look like
 * one set". A category shelf answers that without mounting the whole set at once.
 *
 * `AllIcons` is the exception: it is the searchable list on the docs page (`icons.mdx`), for a reader
 * looking for one icon. Each icon is mounted there once, at one size. Every tile, there and on the
 * shelves, is a button that copies the icon's import line.
 *
 * No stylesheet is imported: `.storybook/preview.tsx` loads the assembled
 * `dist/index.css`, so what this renders is what a consumer gets.
 */

import { memo, useDeferredValue, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { SearchField } from "uireload/components/search-field";
import { Tile } from "uireload/components/tile";
import { toast, Toaster } from "uireload/components/toaster";
import { ToggleButton } from "uireload/components/toggle-button";
import { ToggleButtonGroup } from "uireload/components/toggle-button-group";

import { SIZES } from "../foundations";
import { ICON_NAMES, ICON_SET, type IconName } from "./_set";

const meta = {
  title: "Icons",
  // The website links to these stories, so the id does not follow the title.
  id: "icons-gallery",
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
    title: "Brands",
    match:
      /^(Android|Binance|Facebook|Figma|Google|Mastercard|Microsoft|Mistral|Netflix|Npm|Slack|Spotify|TradingView|XLogo|YouTube|GitHub|LinkedIn|Instagram|LeetCode|Telegram|Chrome|Currency(Bitcoin|Ethereum|Solana|Xrp|Bnb|Dogecoin|Cardano|Tron|Avalanche|Chainlink))$/,
  },
  {
    title: "Trading and charts",
    match:
      /Chart|Analytics|Insights|AutoGraph|QueryStats|Trend|Fib|ParallelChannel|Position|^Ray$|Polyline|^(?!Edit).*Line$|Crosshair|Watchlist|^Target(Arrow)?$|^ChartFrame$|Magnet|ShapeRectangle|^Indicator$|^Gauge$/,
  },
  {
    title: "Finance and commerce",
    match:
      /Money|Bank|Banknotes|Cash|Coin|Currency|CreditCard|Contactless|Wallet|PiggyBank|Percent|PriceChange|Receipt|Cart|ShoppingBag|Storefront|^Tag$|Gift|Ticket|Calculator|Diamond|Business|^Work|Handshake|Gavel|Subscriptions|Delivery|Truck|^Scales$|HandCoin|^Ingots$|^OilBarrel$/,
  },
  {
    title: "Arrows and navigation",
    match:
      /^(Block)?Arrow|^Chevron|Page$|^Menu|^More(Horiz|Vert)$|^Home$|^Apps$|^Grid|Explore|^Return$|^Forward$|^Reply|Swap|CompareArrows|ExternalLink|Fullscreen|Full$|Log(in|out)|^Redo$|^Undo$|Refresh|^Sync$|^Repeat$|^Replay$|^Sort|DragHandle|Cursor|Pointer|^Sidebar/,
  },
  {
    title: "Actions and editing",
    match:
      /^Add|^Remove|^Close$|^Check$|CheckDouble|Delete|^Edit|^Copy$|^Cut$|^Paste$|^Save$|Search|^Filter|^Tune$|Settings|Download|Upload|Share|Print|^Link(Off)?$|Attachment|Zoom|Crop|Eraser|Brush|^Pen$|^Format|^Text|Spellcheck|^Select$|Archive|Bookmark|PushPin|Visibility|^Lock|^Key$|Password|Fingerprint|^Block$|^Cancel$|Merge|Split|Build|Construction|Ruler|Palette|^Blur$|Contrast|CenterFocus/,
  },
  {
    title: "Status and feedback",
    match:
      /^Info$|Warning|^Error$|^Help$|^Report$|Verified|Shield|Notifications|Loader|Hourglass|Timer|Clock|Alarm|^Star|Favorite|^Thumb|^Flag$|^Badge$|Trophy|Toggle|^Radio|CheckBox|CheckCircle|^Circle$|^Square$|^RoundedRectangle$|^Ellipse$|^Triangle$|^Heart$|^Hexagon$|^Pentagon$|^Semicircle$|^Cube$|^Cylinder$|^Zigzag$/,
  },
  {
    title: "Files and data",
    match:
      /File|Folder|Article|^Book|Journal|^Note$|Drafts|Inbox|Database|^Data|^Dns$|^Table$|Schema|^Code|Terminal|Webhook|Functions|Cloud|SdCard|^Usb$|^Image$|Layers|^View|^Row|^Column|ListTree|^Diff$|^Stamp$|Newspaper|Checklist|FactCheck|Dashboard|^Layout$|^Lan$|Copyright|QrCode|Barcode/,
  },
  {
    title: "Communication and people",
    match:
      /Mail|Chat|Comment|^Call|^Send$|Announcement|^At$|Contacts|Person|Users|Groups|AccountCircle|Supervisor|SupportAgent|Family|Baby|Elderly|Translate|Language|RssFeed|Voicemail|Emoji|IdCard|HandHeart/,
  },
  {
    title: "Media and devices",
    match:
      /^Play(Circle)?$|^Pause$|^Stop$|^Skip|^Step|^Fast|Music|Album|Movie|^Video$|Camera|^Mic|^Mute$|Volume|Headphones|^Tv$|^Cast$|ScreenShare|Computer|Laptop|Smartphone|Devices|Keyboard|Mouse|Battery|Bluetooth|Wifi|^Power$|Bolt|Vibration|Robot|Sparkle$|^UIReloadLogo$/,
  },
];

const baseName = (name: string): string => name.replace(/(Filled|Outlined)$/, "");

function categoryOf(name: string): string {
  const base = baseName(name);
  return CATEGORIES.find((category) => category.match.test(base))?.title ?? "Places and life";
}

/** The icons of each category, sorted out once. */
const CATEGORY_OF = new Map(ICON_NAMES.map((name) => [name, categoryOf(name)]));

const CATEGORY_TITLES = [...CATEGORIES.map((category) => category.title), "Places and life"];

const importLine = (name: IconName): string => `import ${name} from "uireload/icons/${name}";`;

/** Copies an icon's import line and says so. One toast is reused, so quick clicks do not queue. */
async function copyImport(name: IconName): Promise<void> {
  const line = importLine(name);
  const code = <code style={{ overflowWrap: "anywhere" }}>{line}</code>;
  try {
    await navigator.clipboard.writeText(line);
    toast("Import copied", { id: "icon-import", tone: "success", description: code });
  } catch {
    // The clipboard is blocked on plain http and in some embedded pages. Show the line instead.
    toast("Could not copy. Select the line below.", {
      id: "icon-import",
      tone: "danger",
      description: code,
    });
  }
}

/** One icon on a tile, large enough to read, with its module name underneath. */
const IconTile = memo(function IconTile({ name }: { name: IconName }) {
  const Icon = ICON_SET[name];

  return (
    <Tile
      interactive
      fullHeight
      padding="sm"
      aria-label={`Copy import for ${name}`}
      onClick={() => void copyImport(name)}
    >
      <span
        style={{
          alignItems: "center",
          display: "flex",
          flexDirection: "column",
          gap: "0.625rem",
        }}
      >
        <Icon size="2rem" />
        <span
          style={{
            color: "var(--uir-text-muted)",
            fontSize: "0.6875rem",
            overflowWrap: "anywhere",
            textAlign: "center",
          }}
        >
          {name}
        </span>
      </span>
    </Tile>
  );
});

function Shelf({ title, names }: { title: string; names: readonly IconName[] }) {
  return (
    // Off the screen, a shelf is neither laid out nor painted. The padding keeps its focus rings in view.
    <section
      style={{
        containIntrinsicBlockSize: `auto ${Math.ceil(names.length / 6) * 7}rem`,
        contentVisibility: "auto",
        margin: "-0.5rem",
        padding: "0.5rem",
      }}
    >
      <h3 style={{ margin: "0 0 1rem", fontSize: "0.9375rem", fontWeight: 600 }}>
        {title}{" "}
        <span style={{ color: "var(--uir-text-muted)", fontWeight: 400 }}>({names.length})</span>
      </h3>
      <div
        style={{
          display: "grid",
          gap: "0.75rem",
          gridTemplateColumns: "repeat(auto-fill, minmax(8.5rem, 1fr))",
        }}
      >
        {names.map((name) => (
          <IconTile key={name} name={name} />
        ))}
      </div>
    </section>
  );
}

type IconStyle = "all" | "Filled" | "Outlined";

/** Whether an icon has every typed word in its name, and is not the other style of a pair. */
function matches(name: IconName, words: readonly string[], style: IconStyle): boolean {
  if (style === "Filled" && name.endsWith("Outlined")) return false;
  if (style === "Outlined" && name.endsWith("Filled")) return false;
  const lower = name.toLowerCase();
  return words.every((word) => lower.includes(word));
}

const NO_ICONS: IconName[] = [];

function IconBrowser() {
  const [query, setQuery] = useState("");
  const [style, setStyle] = useState<IconStyle>("all");

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = ICON_NAMES.filter((name) => matches(name, words, style));
  // Drawn in small steps after the rest, so that the page opens and the search field answers at once.
  const shown = useDeferredValue(found, NO_ICONS);

  return (
    <div style={{ display: "grid", gap: "2rem", gridTemplateColumns: "minmax(0, 1fr)" }}>
      <div style={{ alignItems: "end", display: "flex", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ flex: "1 1 16rem" }}>
          <SearchField
            fullWidth
            label="Search icons"
            placeholder="Arrow left"
            value={query}
            onValueChange={setQuery}
          />
        </div>
        <ToggleButtonGroup
          label="Style"
          value={style}
          onValueChange={(next) => setStyle((next ?? "all") as IconStyle)}
        >
          <ToggleButton value="all">All</ToggleButton>
          <ToggleButton value="Filled">Filled</ToggleButton>
          <ToggleButton value="Outlined">Outlined</ToggleButton>
        </ToggleButtonGroup>
      </div>

      <p role="status" style={{ color: "var(--uir-text-muted)", margin: 0 }}>
        {found.length === 0
          ? `No icon has "${query.trim()}" in its name.`
          : `${found.length} ${found.length === 1 ? "icon" : "icons"}`}
      </p>

      {CATEGORY_TITLES.map((title) => {
        const names = shown.filter((name) => CATEGORY_OF.get(name) === title);
        return names.length === 0 ? null : <Shelf key={title} title={title} names={names} />;
      })}
      <Toaster />
    </div>
  );
}

/** Every icon, with search. Click one to copy its import line. */
export const AllIcons: Story = { name: "All icons", render: () => <IconBrowser /> };

const shelf = (title: string): Story => ({
  name: title,
  render: () => (
    <>
      <Shelf title={title} names={ICON_NAMES.filter((name) => categoryOf(name) === title)} />
      <Toaster />
    </>
  ),
});

export const Brands = shelf("Brands");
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
        <div
          key={size}
          style={{ alignItems: "center", display: "flex", flexWrap: "wrap", gap: "1.25rem" }}
        >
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
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "center" }}>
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
