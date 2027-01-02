/**
 * What the overview page shows: the groups, and a small live picture of each component.
 *
 * Adding a component: put it in the group a reader would look in, with a line that says what it is, not
 * how it works. `keywords` holds other names people search for. The picture is the component in its most
 * recognisable state. Something that opens over the page is drawn already open, with `Sheet`.
 */

import type { CSSProperties, ReactNode } from "react";

import { Chat } from "uireload/components/chat";
import { Sparkline } from "uireload/components/sparkline";
import { LineChart } from "uireload/components/line-chart";
import { BarChart } from "uireload/components/bar-chart";
import { PieChart } from "uireload/components/pie-chart";
import { ScatterChart } from "uireload/components/scatter-chart";
import { HeatmapChart } from "uireload/components/heatmap-chart";
import { RadarChart } from "uireload/components/radar-chart";
import { GaugeChart } from "uireload/components/gauge-chart";
import { ChatComposer } from "uireload/components/chat-composer";
import { CommandPalette } from "uireload/components/command-palette";
import { TrendValue } from "uireload/components/trend-value";
import { Meter } from "uireload/components/meter";
import { CalendarHeatmap } from "uireload/components/calendar-heatmap";
import { BarList } from "uireload/components/bar-list";
import { RecordCard } from "uireload/components/record-card";
import { PeriodNavigator } from "uireload/components/period-navigator";
import { Accordion } from "uireload/components/accordion";
import { ActionCard } from "uireload/components/action-card";
import { Alert } from "uireload/components/alert";
import { Avatar } from "uireload/components/avatar";
import { AvatarGroup } from "uireload/components/avatar-group";
import { Badge } from "uireload/components/badge";
import { BottomNav } from "uireload/components/bottom-nav";
import { Breadcrumbs } from "uireload/components/breadcrumbs";
import { BreakdownBar } from "uireload/components/breakdown-bar";
import { Button } from "uireload/components/button";
import { ButtonGroup } from "uireload/components/button-group";
import { Calendar } from "uireload/components/calendar";
import { CallToAction } from "uireload/components/call-to-action";
import { Callout } from "uireload/components/callout";
import { Carousel } from "uireload/components/carousel";
import { CascadeSelect } from "uireload/components/cascade-select";
import { CheckList } from "uireload/components/check-list";
import { Checkbox } from "uireload/components/checkbox";
import { CheckboxGroup } from "uireload/components/checkbox-group";
import { Chip } from "uireload/components/chip";
import { ColorPicker } from "uireload/components/color-picker";
import { Combobox } from "uireload/components/combobox";
import { CopyButton } from "uireload/components/copy-button";
import { Countdown } from "uireload/components/countdown";
import { DataTable } from "uireload/components/data-table";
import { DateField } from "uireload/components/date-field";
import { DateRangeField } from "uireload/components/date-range-field";
import { DateTimeField } from "uireload/components/date-time-field";
import { Divider } from "uireload/components/divider";
import { EditableText } from "uireload/components/editable-text";
import { EmptyState } from "uireload/components/empty-state";
import { ExpandableText } from "uireload/components/expandable-text";
import { FeatureList } from "uireload/components/feature-list";
import { FileUpload } from "uireload/components/file-upload";
import { FilterBar } from "uireload/components/filter-bar";
import { FormField } from "uireload/components/form-field";
import { IconButton } from "uireload/components/icon-button";
import { ImageViewer } from "uireload/components/image-viewer";
import { KeyValueList } from "uireload/components/key-value-list";
import { Kbd } from "uireload/components/kbd";
import { Link } from "uireload/components/link";
import { List, ListItem, ListItemIcon, ListItemText } from "uireload/components/list";
import { Loader } from "uireload/components/loader";
import { LoadingOverlay } from "uireload/components/loading-overlay";
import { MediaFeature } from "uireload/components/media-feature";
import { MentionField } from "uireload/components/mention-field";
import { MetricPanel } from "uireload/components/metric-panel";
import { MonthPicker } from "uireload/components/month-picker";
import { MultiCombobox } from "uireload/components/multi-combobox";
import { Navbar } from "uireload/components/navbar";
import { NotificationList } from "uireload/components/notification-list";
import { NumberField } from "uireload/components/number-field";
import { OneTimeCodeField } from "uireload/components/one-time-code-field";
import { PageFooter } from "uireload/components/page-footer";
import { PageHeader } from "uireload/components/page-header";
import { Pagination } from "uireload/components/pagination";
import { PasswordField } from "uireload/components/password-field";
import { PresetSlider } from "uireload/components/preset-slider";
import { PricingCard } from "uireload/components/pricing-card";
import { ProgressRing } from "uireload/components/progress-ring";
import { QRCode } from "uireload/components/qr-code";
import { RadioGroup } from "uireload/components/radio-group";
import { Rating } from "uireload/components/rating";
import { SearchField } from "uireload/components/search-field";
import { SectionHeader } from "uireload/components/section-header";
import { Select } from "uireload/components/select";
import { SettingRow } from "uireload/components/setting-row";
import { SideNav } from "uireload/components/side-nav";
import { Skeleton } from "uireload/components/skeleton";
import { Slider } from "uireload/components/slider";
import { Spinner } from "uireload/components/spinner";
import { SplitButton } from "uireload/components/split-button";
import { Splitter } from "uireload/components/splitter";
import { StatGroup } from "uireload/components/stat-group";
import { StepCards } from "uireload/components/step-cards";
import { Stepper } from "uireload/components/stepper";
import { Switch } from "uireload/components/switch";
import { TabBar } from "uireload/components/tab-bar";
import { Table, TableBody, TableCell, TableHead, TableRow } from "uireload/components/table";
import { TableOfContents } from "uireload/components/table-of-contents";
import { Text } from "uireload/components/text";
import { Textbox } from "uireload/components/textbox";
import { Tile } from "uireload/components/tile";
import { TimeField } from "uireload/components/time-field";
import { Timeline } from "uireload/components/timeline";
import { ToggleButton } from "uireload/components/toggle-button";
import { ToggleButtonGroup } from "uireload/components/toggle-button-group";
import { Toolbar } from "uireload/components/toolbar";
import { Transition } from "uireload/components/transition";
import { Tree } from "uireload/components/tree";
import { TreeSelect } from "uireload/components/tree-select";
import { UserMenu } from "uireload/components/user-menu";
import { Wizard } from "uireload/components/wizard";

import BoltOutlined from "uireload/icons/BoltOutlined";
import CheckCircleFilled from "uireload/icons/CheckCircleFilled";
import CopyOutlined from "uireload/icons/CopyOutlined";
import DeleteOutlined from "uireload/icons/DeleteOutlined";
import EditOutlined from "uireload/icons/EditOutlined";
import FolderOutlined from "uireload/icons/FolderOutlined";
import HeartFilled from "uireload/icons/HeartFilled";
import HomeOutlined from "uireload/icons/HomeOutlined";
import InboxOutlined from "uireload/icons/InboxOutlined";
import LockOutlined from "uireload/icons/LockOutlined";
import NotificationsOutlined from "uireload/icons/NotificationsOutlined";
import PersonOutlined from "uireload/icons/PersonOutlined";
import Search from "uireload/icons/Search";
import ComputerOutlined from "uireload/icons/ComputerOutlined";
import MoonOutlined from "uireload/icons/MoonOutlined";
import SunOutlined from "uireload/icons/SunOutlined";
import StarFilled from "uireload/icons/StarFilled";

export interface OverviewItem {
  /** The component's name, as it is imported. */
  name: string;
  description: string;
  /** Other names people search for. */
  keywords?: string;
  /** Its page is under "Ready-made blocks" in the sidebar. */
  secondary?: boolean;
  /** Its page is under "Charts" in the sidebar. */
  chart?: boolean;
  preview: ReactNode;
  /** Width the preview is laid out at, before `zoom`. Left out, it is as wide as its content. */
  width?: string;
  /** @default 0.8 */
  zoom?: number;
}

export interface OverviewGroup {
  title: string;
  items: readonly OverviewItem[];
}

/** Where a component's page is, from the root of Storybook. */
export function docsPath({ name, secondary, chart }: OverviewItem): string {
  const section =
    chart === true ? "charts" : secondary === true ? "secondary-components" : "components";
  return `?path=/docs/${section}-${name.toLowerCase()}--docs`;
}

const row: CSSProperties = { alignItems: "center", display: "flex", gap: "var(--uir-space-12)" };
const column: CSSProperties = { display: "grid", gap: "var(--uir-space-12)" };

/** A plain block, standing in for the reader's own content. */
function Block({ children, style }: { children?: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        alignItems: "center",
        background: "var(--uir-primary-wash)",
        border: "1px solid var(--uir-primary-border)",
        boxSizing: "border-box",
        borderRadius: "var(--uir-radius-sm)",
        color: "var(--uir-primary-text)",
        display: "flex",
        fontSize: "var(--uir-font-size-sm)",
        justifyContent: "center",
        minBlockSize: "2rem",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** Hills, drawn, so that the page needs no network. */
const hills = (sky: string, hill: string, alt: string) => ({
  src: `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 90"><rect width="90" height="90" fill="${sky}"/><path d="M0 65L30 35L50 55L70 40L90 60V90H0Z" fill="${hill}"/></svg>`
  )}`,
  alt,
});
const PICTURE = hills("#93c5fd", "#1e3a8a", "Blue hills");
const PICTURE_TWO = hills("#fdba74", "#7c2d12", "Orange hills");

/** A surface that is already open. The real ones are placed on the page itself, outside any card. */
function Sheet({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <Tile elevation="floating" padding="sm" {...(style === undefined ? {} : { style })}>
      {children}
    </Tile>
  );
}

const CITIES = [
  { value: "pune", label: "Pune" },
  { value: "delhi", label: "Delhi" },
];

const PLACES = [
  { id: "home", label: "Home", icon: <HomeOutlined />, href: "#home" },
  { id: "search", label: "Search", icon: <Search />, href: "#search" },
  { id: "you", label: "You", icon: <PersonOutlined />, href: "#you" },
];

const ACTIONS: OverviewGroup = {
  title: "Actions",
  items: [
    {
      name: "Button",
      description: "Does something when pressed.",
      keywords: "submit cta",
      preview: (
        <div style={row}>
          <Button variant="solid" tone="primary">
            Save
          </Button>
          <Button>Cancel</Button>
        </div>
      ),
    },
    {
      name: "ButtonGroup",
      description: "Related buttons joined into one shape.",
      preview: (
        <ButtonGroup label="Export" variant="outline">
          <Button>PDF</Button>
          <Button>CSV</Button>
          <Button>Print</Button>
        </ButtonGroup>
      ),
    },
    {
      name: "CopyButton",
      description: "Copies a text and shows that it did.",
      keywords: "clipboard",
      secondary: true,
      preview: <CopyButton display="field" value="example.com/r/8f2k" />,
    },
    {
      name: "IconButton",
      description: "A square button that shows only an icon.",
      keywords: "floating action fab",
      preview: (
        <div style={row}>
          <IconButton aria-label="Edit" variant="solid" tone="primary">
            <EditOutlined />
          </IconButton>
          <IconButton aria-label="Copy" variant="outline">
            <CopyOutlined />
          </IconButton>
          <IconButton aria-label="Delete" variant="soft" tone="danger">
            <DeleteOutlined />
          </IconButton>
        </div>
      ),
    },
    {
      name: "Link",
      description: "Goes to another page or place.",
      keywords: "anchor href",
      preview: <Link href="#guide">Read the setup guide</Link>,
      zoom: 1,
    },
    {
      name: "SplitButton",
      description: "A main action with a menu of others beside it.",
      keywords: "dropdown",
      preview: (
        <SplitButton
          variant="solid"
          tone="primary"
          items={[{ id: "draft", label: "Save as draft" }]}
        >
          Save
        </SplitButton>
      ),
    },
    {
      name: "ToggleButton",
      description: "A button that stays on until pressed again.",
      preview: (
        <div style={row}>
          <ToggleButton defaultPressed>Bold</ToggleButton>
          <ToggleButton>Italic</ToggleButton>
        </div>
      ),
    },
    {
      name: "ToggleButtonGroup",
      description: "Pick one or several from a joined row.",
      keywords: "segmented control",
      preview: (
        <ToggleButtonGroup label="Range" defaultValue="week">
          <ToggleButton value="day">Day</ToggleButton>
          <ToggleButton value="week">Week</ToggleButton>
          <ToggleButton value="month">Month</ToggleButton>
        </ToggleButtonGroup>
      ),
    },
    {
      name: "Toolbar",
      description: "A row of actions. What does not fit moves into a menu.",
      preview: (
        <Toolbar
          label="File"
          items={[
            { id: "edit", label: "Edit", icon: <EditOutlined /> },
            { id: "copy", label: "Copy", icon: <CopyOutlined /> },
            { type: "separator" },
            { id: "delete", label: "Delete", icon: <DeleteOutlined />, tone: "danger" },
          ]}
        />
      ),
      width: "9.5rem",
    },
  ],
};

const INPUTS: OverviewGroup = {
  title: "Inputs",
  items: [
    {
      name: "CascadeSelect",
      description: "A dropdown in steps: country, state, city.",
      keywords: "cascader",
      preview: (
        <CascadeSelect
          label="City"
          fullWidth
          options={[
            { value: "mh", label: "Maharashtra", options: [{ value: "pune", label: "Pune" }] },
          ]}
          defaultValue={["mh", "pune"]}
        />
      ),
      width: "14rem",
      zoom: 0.8,
    },
    {
      name: "ChatComposer",
      width: "15rem",
      description: "The field under a chat, with attach, send and stop.",
      keywords: "prompt message input sender ai",
      preview: <ChatComposer attachable placeholder="Write a message" onSend={() => undefined} />,
    },
    {
      name: "Checkbox",
      description: "Turns one choice on or off, in a form.",
      preview: (
        <div style={column}>
          <Checkbox label="Email" defaultChecked />
          <Checkbox label="Text message" />
        </div>
      ),
    },
    {
      name: "CheckboxGroup",
      description: "Several answers to one question.",
      keywords: "checkbox list",
      preview: (
        <CheckboxGroup
          label="Send me"
          options={[
            { value: "news", label: "News" },
            { value: "tips", label: "Tips" },
          ]}
          defaultValue={["news"]}
        />
      ),
    },
    {
      name: "ColorPicker",
      description: "Pick a color from an area, a swatch or a code.",
      keywords: "colour palette hex",
      preview: (
        <ColorPicker
          label="Brand color"
          defaultValue="#4f46e5"
          swatches={["#4f46e5", "#0f766e", "#b91c1c"]}
        />
      ),
    },
    {
      name: "Combobox",
      description: "Type to search a list, and pick one.",
      keywords: "autocomplete typeahead",
      preview: <Combobox label="City" options={CITIES} placeholder="Type a city" />,
      width: "15rem",
    },
    {
      name: "EditableText",
      description: "Text that is changed where it stands.",
      keywords: "inline edit typography",
      preview: <EditableText label="Name" defaultValue="Sales in March" icon="always" />,
    },
    {
      name: "FileUpload",
      description: "Choose, drop or paste files.",
      keywords: "dropzone attachment",
      preview: <FileUpload label="Attachments" hint="PDF, up to 5 MB" />,
      width: "20rem",
      zoom: 0.65,
    },
    {
      name: "FormField",
      description: "A label, help and error text around any control.",
      keywords: "label helper form",
      preview: (
        <FormField label="Email" helperText="We never share it" required>
          <Textbox type="email" />
        </FormField>
      ),
      width: "15rem",
    },
    {
      name: "MentionField",
      description: "Text in which typing @ mentions someone.",
      keywords: "mentions comment",
      preview: (
        <MentionField
          label="Comment"
          options={[{ value: "asha", label: "Asha Rao" }]}
          defaultValue="@Asha Rao, see this"
          fullWidth
        />
      ),
      width: "14rem",
      zoom: 0.8,
    },
    {
      name: "MultiCombobox",
      description: "Type to search, and pick several.",
      keywords: "autocomplete tags multiselect",
      preview: (
        <MultiCombobox label="Cities" options={CITIES} defaultValue={[...CITIES]} fullWidth />
      ),
      width: "21rem",
      zoom: 0.65,
    },
    {
      name: "NumberField",
      description: "A number with step buttons and limits.",
      keywords: "stepper input quantity",
      preview: <NumberField label="Guests" defaultValue={2} min={1} />,
      width: "11rem",
    },
    {
      name: "OneTimeCodeField",
      description: "A box for each letter of a code.",
      keywords: "otp pin input otp",
      preview: <OneTimeCodeField aria-label="Code" length={4} defaultValue="240" />,
      zoom: 0.8,
    },
    {
      name: "PasswordField",
      description: "A password that can be shown, with its strength.",
      keywords: "password input",
      secondary: true,
      preview: <PasswordField label="Password" defaultValue="Correct horse" showStrength />,
      width: "14rem",
      zoom: 0.8,
    },
    {
      name: "PresetSlider",
      description: "A slider, its number and ready-made values.",
      secondary: true,
      preview: (
        <PresetSlider
          label="Loan amount"
          defaultValue={25000}
          min={1000}
          max={50000}
          step={500}
          presets={[5000, 10000, 25000]}
        />
      ),
      width: "20rem",
      zoom: 0.65,
    },
    {
      name: "RadioGroup",
      description: "Pick one from a few choices, all in view.",
      preview: (
        <RadioGroup
          label="Plan"
          defaultValue="year"
          options={[
            { value: "month", label: "Monthly" },
            { value: "year", label: "Yearly" },
          ]}
        />
      ),
    },
    {
      name: "Rating",
      description: "Stars to show or give a score.",
      keywords: "stars review",
      preview: <Rating label="Delivery" defaultValue={4} />,
      zoom: 1,
    },
    {
      name: "SearchField",
      description: "A search box with a clear button and loading.",
      preview: <SearchField placeholder="Search orders" fullWidth />,
      width: "15rem",
    },
    {
      name: "Select",
      description: "Pick one from a list that opens.",
      keywords: "dropdown",
      preview: <Select label="City" options={CITIES} defaultValue="pune" fullWidth />,
      width: "15rem",
    },
    {
      name: "SettingRow",
      description: "A setting's name and note, with its control at the end.",
      secondary: true,
      preview: (
        <SettingRow label="Weekly summary" description="Every Monday">
          <Switch defaultChecked aria-label="Weekly summary" />
        </SettingRow>
      ),
      width: "17rem",
    },
    {
      name: "Slider",
      description: "Drag to pick a value or a range.",
      keywords: "range",
      preview: <Slider label="Volume" defaultValue={[60]} />,
      width: "14rem",
    },
    {
      name: "Switch",
      description: "Turns a setting on or off at once.",
      keywords: "toggle",
      preview: <Switch label="Wi-Fi" defaultChecked />,
      zoom: 1,
    },
    {
      name: "Textbox",
      description: "One line of text, or several.",
      keywords: "input text field textarea",
      preview: <Textbox label="Name" defaultValue="Asha Rao" />,
      width: "15rem",
    },
    {
      name: "ThemeSwitch",
      description: "Light, dark and system in one control.",
      keywords: "dark mode",
      secondary: true,
      // Not the real one, which would change the scheme of this page as soon as it is drawn.
      preview: (
        <ToggleButtonGroup label="Theme" defaultValue="system">
          <ToggleButton value="light" aria-label="Light">
            <SunOutlined />
          </ToggleButton>
          <ToggleButton value="dark" aria-label="Dark">
            <MoonOutlined />
          </ToggleButton>
          <ToggleButton value="system" aria-label="System">
            <ComputerOutlined />
          </ToggleButton>
        </ToggleButtonGroup>
      ),
    },
    {
      name: "TreeSelect",
      description: "A dropdown whose options are inside one another.",
      keywords: "tree nested",
      preview: (
        <TreeSelect
          label="Teams"
          multiple
          fullWidth
          items={[
            { id: "web", label: "Web" },
            { id: "design", label: "Design" },
          ]}
          defaultValue={["web", "design"]}
        />
      ),
      width: "14rem",
      zoom: 0.8,
    },
  ],
};

const DATES: OverviewGroup = {
  title: "Dates and times",
  items: [
    {
      name: "Calendar",
      description: "A month to pick a day from.",
      preview: <Calendar defaultValue="2026-03-15" />,
      zoom: 0.45,
    },
    {
      name: "Countdown",
      description: "The time left until a moment.",
      keywords: "timer statistic",
      preview: <Countdown variant="boxes" size="sm" seconds={7509} paused unitNames="short" />,
      zoom: 0.8,
    },
    {
      name: "DateField",
      description: "Type a date, or pick it from a calendar.",
      keywords: "datepicker",
      preview: <DateField label="Payment date" defaultValue="2026-03-15" />,
      width: "15rem",
    },
    {
      name: "DateRangeField",
      description: "A start and an end date in one field.",
      keywords: "datepicker period",
      preview: (
        <DateRangeField label="Period" defaultValue={{ start: "2026-03-01", end: "2026-03-31" }} />
      ),
      width: "15rem",
      zoom: 0.7,
    },
    {
      name: "DateTimeField",
      description: "A day and a time in one field.",
      keywords: "datepicker",
      preview: <DateTimeField label="Publish on" defaultValue="2026-03-15T09:30" />,
      width: "17rem",
      zoom: 0.75,
    },
    {
      name: "MonthPicker",
      description: "Pick a month and a year.",
      preview: <MonthPicker label="Statement month" defaultValue="2026-03" />,
      width: "15rem",
    },
    {
      name: "PeriodNavigator",
      description: "One month, week or year after the other.",
      keywords: "stepper month previous next",
      secondary: true,
      preview: (
        <PeriodNavigator label="Statement" defaultValue="2026-03-14" showToday={false} size="sm" />
      ),
    },
    {
      name: "TimeField",
      description: "Type a time, or pick it from a list.",
      keywords: "timepicker clock",
      preview: <TimeField label="Starts at" defaultValue="09:30" />,
      width: "13rem",
    },
  ],
};

const HEAT = Array.from({ length: 118 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, 1 + index)).toISOString().slice(0, 10),
  value: (index * index * 7 + index * 3) % 11,
}));

const DATA: OverviewGroup = {
  title: "Data display",
  items: [
    {
      name: "Accordion",
      description: "Sections that open and close.",
      keywords: "expand collapse panel faq",
      preview: (
        <Accordion
          defaultValue="a"
          items={[
            { id: "a", title: "Can I cancel?", children: "Yes, at any time." },
            { id: "b", title: "Do you offer refunds?", children: "Within 30 days." },
          ]}
        />
      ),
      width: "18rem",
      zoom: 0.7,
    },
    {
      name: "Avatar",
      description: "A person as a picture, initials or icon.",
      preview: (
        <div style={row}>
          <Avatar alt="Asha Rao" initials="AR" />
          <Avatar alt="Ben Cole" initials="BC" tone="success" />
        </div>
      ),
      zoom: 1,
    },
    {
      name: "AvatarGroup",
      description: "Overlapping people that end in “+3”.",
      preview: (
        <AvatarGroup label="Reviewers" max={3}>
          <Avatar alt="Asha Rao" initials="AR" />
          <Avatar alt="Ben Cole" initials="BC" />
          <Avatar alt="Chen Wu" initials="CW" />
          <Avatar alt="Dina Roy" initials="DR" />
        </AvatarGroup>
      ),
      zoom: 1,
    },
    {
      name: "Badge",
      description: "A count or a dot on the corner of something.",
      keywords: "notification count",
      preview: (
        <Badge content={5} label="5 unread">
          <IconButton aria-label="Notifications" variant="outline">
            <NotificationsOutlined />
          </IconButton>
        </Badge>
      ),
      zoom: 1,
    },
    {
      name: "BarList",
      description: "Amounts to compare, each with a bar.",
      keywords: "chart ranking top",
      secondary: true,
      preview: (
        <BarList
          label="Spending"
          size="sm"
          items={[
            { id: "1", label: "Rent", value: 1450 },
            { id: "2", label: "Food", value: 620 },
            { id: "3", label: "Travel", value: 340 },
          ]}
        />
      ),
      width: "16rem",
      zoom: 0.8,
    },
    {
      name: "BreakdownBar",
      description: "Parts of a whole as one bar with a legend.",
      keywords: "chart",
      secondary: true,
      preview: (
        <BreakdownBar
          label="Spending"
          items={[
            { label: "Rent", value: 1200 },
            { label: "Food", value: 450 },
            { label: "Travel", value: 350 },
          ]}
        />
      ),
      width: "18rem",
      zoom: 0.7,
    },
    {
      name: "Carousel",
      description: "Slides to swipe or step through.",
      keywords: "slideshow gallery",
      preview: (
        <Carousel label="Photos">
          <Block style={{ blockSize: "7rem" }}>Slide 1</Block>
          <Block style={{ blockSize: "7rem" }}>Slide 2</Block>
          <Block style={{ blockSize: "7rem" }}>Slide 3</Block>
        </Carousel>
      ),
      width: "17rem",
      zoom: 0.7,
    },
    {
      name: "Chat",
      width: "17rem",
      description: "A conversation, with people or an assistant.",
      keywords: "messages conversation bubble assistant ai",
      preview: (
        <Chat
          label="Support"
          variant="outline"
          size="sm"
          height={150}
          avatars="none"
          names="none"
          items={[
            { id: "1", from: "other", author: "Asha", content: "How can I help?" },
            { id: "2", from: "me", content: "Where is my order?", status: "read" },
          ]}
          typing
        />
      ),
    },
    {
      name: "CheckList",
      description: "Ticked lines that say what is included.",
      secondary: true,
      preview: <CheckList items={["Unlimited projects", "10 people", "Version history"]} />,
    },
    {
      name: "Chip",
      description: "A compact label, plain, clickable or removable.",
      keywords: "tag pill",
      preview: (
        <div style={row}>
          <Chip tone="success">Paid</Chip>
          <Chip tone="warning">Due</Chip>
          <Chip>Draft</Chip>
        </div>
      ),
      zoom: 1,
    },
    {
      name: "DataTable",
      description: "Sorting, filters, groups, editing, saved views and more.",
      keywords: "grid spreadsheet pivot",
      secondary: true,
      preview: (
        <DataTable
          title="Orders"
          rows={[
            { id: "1", customer: "Asha Rao", total: "$120" },
            { id: "2", customer: "Ben Cole", total: "$80" },
          ]}
          columns={[
            { id: "customer", header: "Customer", sortable: true },
            { id: "total", header: "Total", align: "end", sortable: true },
          ]}
          selectionMode="multiple"
        />
      ),
      width: "24rem",
      zoom: 0.55,
    },
    {
      name: "ExpandableText",
      description: "Long text cut short, with “Show more”.",
      keywords: "truncate clamp",
      preview: (
        <ExpandableText lines={2}>
          The room was quiet and bright, with a view over the river. Breakfast was served until
          eleven, and the people at the desk knew every train by heart.
        </ExpandableText>
      ),
      width: "15rem",
    },
    {
      name: "Icon",
      description: "Draws your own SVG as an icon.",
      keywords: "svg glyph",
      preview: (
        <div style={{ ...row, color: "var(--uir-primary-text)", fontSize: "1.75rem" }}>
          <StarFilled />
          <HeartFilled />
          <HomeOutlined />
        </div>
      ),
      zoom: 1,
    },
    {
      name: "ImageViewer",
      description: "Pictures that open large, to zoom and go through.",
      keywords: "image lightbox gallery preview",
      preview: <ImageViewer size="sm" layout="row" images={[PICTURE, PICTURE_TWO]} />,
    },
    {
      name: "Kbd",
      description: "A key or a shortcut, drawn as the keys to press.",
      keywords: "keyboard hotkey shortcut",
      preview: <Kbd keys="mod+shift+k" />,
      zoom: 1,
    },
    {
      name: "KeyValueList",
      description: "Lines of label and value, with a total.",
      keywords: "descriptions summary",
      secondary: true,
      preview: (
        <KeyValueList
          items={[
            { label: "Subtotal", value: "$120.00" },
            { label: "Discount", value: "-$20.00", tone: "success" },
          ]}
          total={{ label: "Total", value: "$100.00" }}
        />
      ),
      width: "16rem",
    },
    {
      name: "List",
      description: "Rows of content, plain or selectable.",
      preview: (
        <List>
          <ListItem>
            <ListItemIcon>
              <InboxOutlined />
            </ListItemIcon>
            <ListItemText primary="Inbox" secondary="4 unread" />
          </ListItem>
          <ListItem>
            <ListItemIcon>
              <FolderOutlined />
            </ListItemIcon>
            <ListItemText primary="Archive" secondary="Empty" />
          </ListItem>
        </List>
      ),
      width: "15rem",
    },
    {
      name: "Meter",
      description: "Where a value lies on a scale.",
      keywords: "gauge level score limit",
      preview: (
        <Meter
          label="Storage"
          value={72}
          formatValue={(value) => `${value} GB`}
          target={90}
          zones={[
            { upTo: 60, tone: "success" },
            { upTo: 85, tone: "warning" },
            { upTo: 100, tone: "danger" },
          ]}
        />
      ),
      width: "14rem",
      zoom: 1,
    },
    {
      name: "MetricPanel",
      description: "One headline figure, and the figures behind it.",
      keywords: "statistic kpi",
      secondary: true,
      preview: (
        <MetricPanel
          label="Portfolio value"
          value="$15,480"
          trend={{ value: "2.4%", direction: "up" }}
          items={[
            { label: "Invested", value: "$12,400" },
            { label: "Returns", value: "$3,080" },
          ]}
        />
      ),
      width: "20rem",
      zoom: 0.6,
    },
    {
      name: "QRCode",
      description: "A code that a phone scans.",
      keywords: "barcode",
      preview: <QRCode value="https://example.com" size={88} shape="rounded" />,
    },
    {
      name: "RecordCard",
      description: "One record: its name, figure and facts.",
      keywords: "account object entity",
      secondary: true,
      preview: (
        <RecordCard
          title="Everyday account"
          subtitle="Ends in 4821"
          titleAs="div"
          value="€3,240"
          items={[
            { label: "Opened", value: "2024" },
            { label: "Interest", value: "1.2%" },
          ]}
        />
      ),
      width: "17rem",
      zoom: 0.65,
    },
    {
      name: "StatGroup",
      description: "A strip of short figures, each with a label.",
      keywords: "statistic kpi",
      secondary: true,
      preview: (
        <StatGroup
          items={[
            { value: "12", label: "projects" },
            { value: "3", label: "overdue" },
            { value: "96%", label: "on time" },
          ]}
        />
      ),
      width: "32rem",
      zoom: 0.45,
    },
    {
      name: "Table",
      description: "A styled table you fill in yourself.",
      preview: (
        <Table size="sm">
          <TableHead>
            <TableRow>
              <TableCell>Source</TableCell>
              <TableCell align="end">Amount</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>Salary</TableCell>
              <TableCell align="end">$4,200</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Interest</TableCell>
              <TableCell align="end">$35</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      ),
      width: "16rem",
    },
    {
      name: "Text",
      description: "Headings and body text.",
      keywords: "typography title heading paragraph",
      preview: (
        <div>
          <Text variant="h3">A heading</Text>
          <Text>And the text below it.</Text>
        </div>
      ),
    },
    {
      name: "Tile",
      description: "A surface that groups content.",
      keywords: "card paper",
      preview: (
        <Tile elevation="raised" header="March">
          Rent, food and travel.
        </Tile>
      ),
      width: "14rem",
    },
    {
      name: "Timeline",
      description: "Events in order, each with a marker and a time.",
      keywords: "history activity",
      secondary: true,
      preview: (
        <Timeline
          label="Order history"
          items={[
            { title: "Delivered", time: "Today", state: "current" },
            { title: "Shipped", time: "Yesterday" },
          ]}
        />
      ),
      width: "14rem",
    },
    {
      name: "Tree",
      description: "Nested items that open, close and can be selected.",
      keywords: "folders hierarchy",
      preview: (
        <Tree
          label="Folders"
          defaultExpanded={["work"]}
          defaultSelected={["invoices"]}
          items={[
            {
              id: "work",
              label: "Work",
              icon: <FolderOutlined />,
              items: [{ id: "invoices", label: "Invoices" }],
            },
            { id: "home", label: "Home", icon: <FolderOutlined /> },
          ]}
        />
      ),
      width: "14rem",
    },
    {
      name: "TrendValue",
      description: "How much a number went up or down.",
      keywords: "delta change percent profit loss pnl",
      preview: (
        <div style={row}>
          <TrendValue value={4.2} />
          <TrendValue value={-1.8} variant="soft" />
        </div>
      ),
    },
  ],
};

const FEEDBACK: OverviewGroup = {
  title: "Feedback",
  items: [
    {
      name: "Alert",
      description: "A message about what happened or needs care.",
      keywords: "banner message",
      preview: (
        <Alert tone="success" title="Payment received">
          We sent you a receipt.
        </Alert>
      ),
      width: "17rem",
    },
    {
      name: "Callout",
      description: "A tip or a warning inside an article.",
      keywords: "note admonition",
      secondary: true,
      preview: (
        <Callout tone="warning" title="Back up first">
          The import replaces every invoice.
        </Callout>
      ),
      width: "17rem",
    },
    {
      name: "EmptyState",
      description: "What to show where there is nothing yet.",
      keywords: "result no data",
      secondary: true,
      preview: (
        <EmptyState
          size="sm"
          icon={<InboxOutlined />}
          title="No invoices yet"
          description="They will show up here."
        />
      ),
      width: "16rem",
    },
    {
      name: "ErrorBoundary",
      width: "13rem",
      description: "A message when one part of a page crashes.",
      keywords: "crash fallback try again",
      secondary: true,
      preview: (
        <EmptyState
          variant="outline"
          size="sm"
          tone="danger"
          title="The chart could not be shown"
          titleAs="div"
          actions={
            <Button size="sm" variant="outline" tone="neutral">
              Try again
            </Button>
          }
        />
      ),
    },
    {
      name: "Loader",
      description: "A bar that shows how far along something is.",
      keywords: "progress linear",
      preview: <Loader label="Uploading" value={60} showValue />,
      width: "14rem",
    },
    {
      name: "LoadingOverlay",
      description: "Covers what is loading again.",
      keywords: "spin backdrop blockui",
      preview: (
        <LoadingOverlay loading label="Loading">
          <Sheet style={{ inlineSize: "10rem" }}>
            <Text>Sales went up by 12% in March.</Text>
          </Sheet>
        </LoadingOverlay>
      ),
    },
    {
      name: "NotificationList",
      description: "Notifications with unread state, time and actions.",
      secondary: true,
      preview: (
        <NotificationList
          items={[
            { id: "1", title: "Invoice 1042 was paid", time: "5 minutes ago", unread: true },
            { id: "2", title: "Your export is ready", time: "Yesterday" },
          ]}
        />
      ),
      width: "20rem",
      zoom: 0.65,
    },
    {
      name: "ProgressRing",
      description: "Progress with a known value, as a ring.",
      keywords: "circular gauge",
      preview: <ProgressRing label="Storage used" value={72} showValue />,
      zoom: 1,
    },
    {
      name: "Skeleton",
      description: "Gray shapes where content is still loading.",
      keywords: "placeholder loading",
      preview: (
        <div style={{ ...row, inlineSize: "14rem" }}>
          <Skeleton variant="circular" />
          <div style={{ flex: 1 }}>
            <Skeleton lines={2} />
          </div>
        </div>
      ),
    },
    {
      name: "Snackbar",
      description: "One short message that goes away by itself.",
      keywords: "toast",
      preview: <Message>Link copied</Message>,
    },
    {
      name: "Spinner",
      description: "Something is on its way, with no known end.",
      keywords: "loading progress",
      preview: <Spinner size="lg" />,
      zoom: 1,
    },
    {
      name: "Toaster",
      description: "Messages sent from anywhere in code, stacked.",
      keywords: "toast notification",
      preview: (
        <div style={{ ...column, gap: "var(--uir-space-8)" }}>
          <Message>Report saved</Message>
          <Message>Report archived</Message>
        </div>
      ),
    },
  ],
};

/** A message as `Snackbar` paints it. */
function Message({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        ...row,
        background: "var(--uir-surface-raised)",
        border: "1px solid var(--uir-border)",
        borderRadius: "var(--uir-radius-lg)",
        boxShadow: "var(--uir-shadow-md)",
        color: "var(--uir-text)",
        padding: "var(--uir-space-12) var(--uir-space-16)",
      }}
    >
      <CheckCircleFilled />
      {children}
    </div>
  );
}

const OVERLAYS: OverviewGroup = {
  title: "Overlays",
  items: [
    {
      name: "CommandPalette",
      width: "18rem",
      description: "Search for pages and actions with Ctrl and K.",
      keywords: "spotlight cmdk launcher search",
      zoom: 0.85,
      preview: (
        <CommandPalette
          placeholder="Search"
          display="inline"
          size="sm"
          footer={null}
          items={[
            { id: "1", label: "New invoice", shortcut: "mod+i" },
            { id: "2", label: "Orders" },
          ]}
        />
      ),
    },
    {
      name: "ConfirmDialog",
      description: "A question before a step that matters.",
      keywords: "modal popconfirm",
      secondary: true,
      preview: (
        <Sheet>
          <Text variant="h5">Delete the report?</Text>
          <Text gutterBottom>This cannot be undone.</Text>
          <div style={{ ...row, justifyContent: "end" }}>
            <Button size="sm">Cancel</Button>
            <Button size="sm" variant="solid" tone="danger">
              Delete
            </Button>
          </div>
        </Sheet>
      ),
      width: "16rem",
    },
    {
      name: "ConfirmPopover",
      description: "A short question beside a button.",
      keywords: "popconfirm",
      secondary: true,
      preview: (
        <Sheet style={{ inlineSize: "11rem" }}>
          <Text as="div" variant="h6">
            Remove Asha?
          </Text>
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              marginBlockStart: "0.75rem",
              justifyContent: "flex-end",
            }}
          >
            <Button size="sm" variant="outline" tone="neutral">
              Cancel
            </Button>
            <Button size="sm" tone="danger">
              Remove
            </Button>
          </div>
        </Sheet>
      ),
      zoom: 0.85,
    },
    {
      name: "Dialog",
      description: "A window over the page that waits for an answer.",
      keywords: "modal popup",
      preview: (
        <Sheet>
          <div style={column}>
            <Text variant="h5">Rename project</Text>
            <Textbox aria-label="Name" defaultValue="Spring launch" size="sm" />
            <div style={{ ...row, justifyContent: "end" }}>
              <Button size="sm" variant="solid" tone="primary">
                Save
              </Button>
            </div>
          </div>
        </Sheet>
      ),
      width: "16rem",
      zoom: 0.75,
    },
    {
      name: "Drawer",
      description: "A panel that slides in from an edge.",
      keywords: "sheet sidebar",
      preview: (
        <Block style={{ blockSize: "8rem", justifyContent: "end", padding: 0 }}>
          <Sheet style={{ blockSize: "100%", inlineSize: "8rem" }}>
            <Text variant="h5" gutterBottom>
              Filters
            </Text>
            <Checkbox label="Paid" defaultChecked />
          </Sheet>
        </Block>
      ),
      width: "16rem",
    },
    {
      name: "Menu",
      description: "A list of actions that opens from a button.",
      keywords: "dropdown context",
      preview: (
        <Sheet style={{ inlineSize: "10rem" }}>
          <div style={column}>
            <div style={row}>
              <EditOutlined /> Rename
            </div>
            <div style={row}>
              <CopyOutlined /> Duplicate
            </div>
            <div style={{ ...row, color: "var(--uir-danger-text)" }}>
              <DeleteOutlined /> Delete
            </div>
          </div>
        </Sheet>
      ),
    },
    {
      name: "Popover",
      description: "A small panel attached to what opened it.",
      keywords: "popper popup",
      preview: (
        <div style={{ ...column, justifyItems: "center", gap: "var(--uir-space-8)" }}>
          <Sheet>Shared with 4 people</Sheet>
          <Button size="sm">Details</Button>
        </div>
      ),
    },
    {
      name: "Tooltip",
      description: "A few words about something, on hover or focus.",
      keywords: "hint",
      preview: (
        <div style={{ ...column, justifyItems: "center", gap: "var(--uir-space-8)" }}>
          <div
            style={{
              background: "var(--uir-neutral)",
              borderRadius: "var(--uir-radius-sm)",
              color: "var(--uir-neutral-contrast)",
              fontSize: "var(--uir-font-size-xs)",
              padding: "var(--uir-space-5) var(--uir-space-10)",
            }}
          >
            Move to trash
          </div>
          <IconButton aria-label="Delete" variant="outline">
            <DeleteOutlined />
          </IconButton>
        </div>
      ),
      zoom: 1,
    },
    {
      name: "Tour",
      description: "Shows people around a page, step by step.",
      keywords: "onboarding walkthrough",
      preview: (
        <Sheet style={{ inlineSize: "11rem" }}>
          <Text as="div" variant="h6">
            Start here
          </Text>
          <Text>Your projects live in one place.</Text>
          <div style={{ display: "flex", marginBlockStart: "0.75rem", justifyContent: "flex-end" }}>
            <Button size="sm">Next</Button>
          </div>
        </Sheet>
      ),
      zoom: 0.85,
    },
  ],
};

const NAVIGATION: OverviewGroup = {
  title: "Navigation",
  items: [
    {
      name: "BottomNav",
      description: "Three to five places at the bottom of a phone screen.",
      keywords: "bottom navigation",
      preview: <BottomNav current="home" items={PLACES} />,
      width: "17rem",
    },
    {
      name: "Breadcrumbs",
      description: "The path to this page.",
      preview: (
        <Breadcrumbs
          items={[
            { id: "home", label: "Home", href: "#home" },
            { id: "reports", label: "Reports", href: "#reports" },
            { id: "march", label: "March" },
          ]}
        />
      ),
    },
    {
      name: "Navbar",
      description: "The bar across the top, with links and actions.",
      keywords: "app bar header",
      preview: (
        <Navbar
          brand="Acme"
          current="home"
          items={[
            { id: "home", label: "Home", href: "#home" },
            { id: "orders", label: "Orders", href: "#orders" },
          ]}
        />
      ),
      width: "20rem",
      zoom: 0.65,
    },
    {
      name: "Pagination",
      description: "Page numbers, with next and previous.",
      preview: <Pagination page={1} pageCount={5} />,
      zoom: 0.55,
    },
    {
      name: "SideNav",
      description: "A sidebar with groups and nested items.",
      keywords: "sidebar menu",
      preview: <SideNav label="Places" current="home" items={PLACES} />,
      width: "13rem",
      zoom: 0.75,
    },
    {
      name: "Stepper",
      description: "Where you are in a task with steps.",
      keywords: "steps progress",
      preview: (
        <Stepper active={1} steps={[{ label: "Cart" }, { label: "Address" }, { label: "Pay" }]} />
      ),
      width: "20rem",
      zoom: 0.65,
    },
    {
      name: "TabBar",
      description: "Switches between views in the same place.",
      keywords: "tabs",
      preview: (
        <TabBar
          label="Order"
          items={[
            { value: "details", label: "Details" },
            { value: "items", label: "Items" },
            { value: "notes", label: "Notes" },
          ]}
          defaultValue="details"
        />
      ),
    },
    {
      name: "TableOfContents",
      description: "Links to the headings of a page.",
      keywords: "anchor toc",
      secondary: true,
      preview: (
        <TableOfContents
          active="install"
          items={[
            { id: "install", label: "Install" },
            { id: "set-up", label: "Set up" },
            { id: "publish", label: "Publish" },
          ]}
        />
      ),
      width: "12rem",
    },
    {
      name: "UserMenu",
      description: "The account behind a picture: links and sign out.",
      keywords: "profile account",
      secondary: true,
      preview: <UserMenu user={{ name: "Asha Rao", detail: "asha@example.com" }} items={[]} />,
      zoom: 1,
    },
    {
      name: "Wizard",
      description: "A task in steps, with a check before the next one.",
      keywords: "steps form",
      secondary: true,
      preview: (
        <Wizard
          label="Create a workspace"
          steps={[
            { id: "name", label: "Name", content: <Textbox label="Name" /> },
            { id: "review", label: "Review", content: null },
          ]}
        />
      ),
      width: "24rem",
      zoom: 0.5,
    },
  ],
};

const LAYOUT: OverviewGroup = {
  title: "Layout",
  items: [
    {
      name: "AppShell",
      description: "The frame of an app: top bar, sidebar and page.",
      keywords: "layout",
      secondary: true,
      preview: (
        <div style={{ ...column, gap: "var(--uir-space-4)" }}>
          <Block>Top bar</Block>
          <div style={{ display: "grid", gap: "inherit", gridTemplateColumns: "1fr 2fr" }}>
            <Block style={{ blockSize: "5rem" }}>Sidebar</Block>
            <Block>Page</Block>
          </div>
        </div>
      ),
      width: "15rem",
    },
    {
      name: "Box",
      description: "A plain box with spacing and color props.",
      preview: <Block style={{ blockSize: "4rem", inlineSize: "8rem" }}>Box</Block>,
    },
    {
      name: "Collapse",
      description: "Shows and hides content with an animation.",
      keywords: "transition expand",
      preview: (
        <div style={column}>
          <Button size="sm">Hide details</Button>
          <Block>Twelve payments a year</Block>
        </div>
      ),
      width: "13rem",
    },
    {
      name: "Container",
      description: "Centers the page and limits its width.",
      preview: (
        <div style={{ border: "1px dashed var(--uir-border-strong)", paddingInline: "2.5rem" }}>
          <Block style={{ blockSize: "6rem" }}>Page</Block>
        </div>
      ),
      width: "15rem",
    },
    {
      name: "Divider",
      description: "A line between things, with or without a label.",
      keywords: "separator hr",
      preview: (
        <div style={column}>
          <Text align="center">Sign in</Text>
          <Divider label="or" />
          <Text align="center">Create an account</Text>
        </div>
      ),
      width: "14rem",
    },
    {
      name: "Grid",
      description: "Twelve columns that change with the screen.",
      keywords: "columns row",
      preview: (
        <div
          style={{
            display: "grid",
            gap: "var(--uir-space-8)",
            gridTemplateColumns: "repeat(3, 1fr)",
          }}
        >
          <Block style={{ gridColumn: "span 2" }}>8</Block>
          <Block>4</Block>
          <Block>4</Block>
          <Block>4</Block>
          <Block>4</Block>
        </div>
      ),
      width: "15rem",
    },
    {
      name: "PageHeader",
      description: "A page's title with its path, status and actions.",
      secondary: true,
      preview: (
        <PageHeader
          title="Order 1042"
          status={<Chip tone="success">Paid</Chip>}
          description="Placed on 15 March"
          actions={<Button size="sm">Refund</Button>}
        />
      ),
      width: "22rem",
      zoom: 0.6,
    },
    {
      name: "Splitter",
      description: "Panels with a handle to change their sizes.",
      keywords: "resize split",
      preview: (
        <Splitter
          style={{ blockSize: "7rem" }}
          panels={[
            {
              id: "files",
              label: "Files",
              defaultSize: 35,
              content: <Block style={{ blockSize: "100%" }}>Files</Block>,
            },
            {
              id: "editor",
              label: "Editor",
              content: <Block style={{ blockSize: "100%" }}>Editor</Block>,
            },
          ]}
        />
      ),
      width: "15rem",
    },
    {
      name: "Stack",
      description: "Puts things in a row or a column, evenly spaced.",
      keywords: "flex space",
      preview: (
        <div style={{ ...column, gap: "var(--uir-space-8)" }}>
          <Block>One</Block>
          <Block>Two</Block>
          <Block>Three</Block>
        </div>
      ),
      width: "10rem",
    },
    {
      name: "Transition",
      description: "Shows and hides with a movement.",
      keywords: "fade grow zoom slide animation",
      preview: (
        <Transition effect="grow" appear>
          <Chip tone="primary">Fade, grow, zoom, slide</Chip>
        </Transition>
      ),
    },
  ],
};

const SECTIONS: OverviewGroup = {
  title: "Page sections",
  items: [
    {
      name: "ActionCard",
      description: "A card that leads somewhere, clickable all over.",
      secondary: true,
      preview: (
        <ActionCard
          href="#guide"
          icon={<BoltOutlined />}
          title="Read the setup guide"
          description="Create a project and invite people."
        />
      ),
      width: "20rem",
      zoom: 0.65,
    },
    {
      name: "CallToAction",
      description: "The band that asks for the next step.",
      keywords: "cta banner",
      secondary: true,
      preview: (
        <CallToAction
          title="Plan your next project"
          actions={
            <Button variant="solid" tone="primary">
              Get started
            </Button>
          }
        />
      ),
      width: "24rem",
      zoom: 0.5,
    },
    {
      name: "FeatureList",
      description: "A grid of points: icon, title and description.",
      secondary: true,
      preview: (
        <FeatureList
          columns={2}
          items={[
            { icon: <LockOutlined />, title: "Private", description: "You choose who sees it." },
            { icon: <BoltOutlined />, title: "Quick", description: "Opens at any size." },
          ]}
        />
      ),
      width: "28rem",
      zoom: 0.45,
    },
    {
      name: "FilterBar",
      description: "A search field and categories above a list.",
      secondary: true,
      preview: (
        <FilterBar
          searchPlaceholder="Search articles"
          options={[
            { value: "all", label: "All" },
            { value: "guides", label: "Guides" },
            { value: "billing", label: "Billing" },
          ]}
          defaultValue="all"
        />
      ),
      width: "20rem",
      zoom: 0.65,
    },
    {
      name: "MediaFeature",
      description: "Text with a picture beside it.",
      secondary: true,
      preview: (
        <MediaFeature
          items={[
            {
              title: "See where the money goes",
              description: "Every payment is sorted for you.",
              media: <Block style={{ blockSize: "12rem" }}>Picture</Block>,
            },
          ]}
        />
      ),
      width: "48rem",
      zoom: 0.32,
    },
    {
      name: "PageFooter",
      description: "Brand, columns of links and a last row.",
      secondary: true,
      preview: (
        <PageFooter
          brand="Acme"
          groups={[
            { title: "Help", links: [{ label: "Setup guide", href: "#guide" }] },
            { title: "Legal", links: [{ label: "Privacy", href: "#privacy" }] },
          ]}
          bottomStart="© Acme"
        />
      ),
      width: "28rem",
      zoom: 0.45,
    },
    {
      name: "PricingCard",
      description: "One plan: price, what it has and its button.",
      secondary: true,
      preview: (
        <PricingCard
          name="Team"
          price={24}
          period="per month"
          features={["20 people"]}
          action={<Button variant="solid">Choose Team</Button>}
        />
      ),
      width: "18rem",
      zoom: 0.5,
    },
    {
      name: "SectionHeader",
      description: "The heading and actions at the top of a section.",
      secondary: true,
      preview: (
        <SectionHeader
          eyebrow="Sales"
          title="Recent orders"
          description="Everything from the last 30 days."
        />
      ),
      width: "18rem",
      zoom: 0.7,
    },
    {
      name: "StepCards",
      description: "How something works, in numbered cards.",
      secondary: true,
      preview: (
        <StepCards
          items={[
            { title: "Create a project", description: "Give it a name." },
            { title: "Invite the team", description: "By email or by link." },
          ]}
        />
      ),
      width: "28rem",
      zoom: 0.45,
    },
  ],
};

/** Rent by size, for the scatter chart. */
const FLATS = [42, 48, 55, 58, 65, 71, 74, 82, 88, 95].map((size, index) => ({
  x: size,
  y: size * 14 + ((index * 7) % 5) * 60,
}));

const CHARTS: OverviewGroup = {
  title: "Charts",
  items: [
    {
      name: "LineChart",
      chart: true,
      description: "Lines and areas that show how values change.",
      keywords: "graph trend area time series",
      preview: (
        <LineChart
          label="Visitors"
          height={200}
          labels={["Mon", "Tue", "Wed", "Thu", "Fri"]}
          series={[
            { label: "This week", values: [320, 410, 380, 460, 520] },
            { label: "Last week", values: [300, 340, 360, 350, 400], dashed: true },
          ]}
        />
      ),
      width: "26rem",
      zoom: 0.55,
    },
    {
      name: "BarChart",
      chart: true,
      description: "Bars side by side, stacked or lying down.",
      keywords: "graph column histogram stacked",
      preview: (
        <BarChart
          label="Sales"
          height={200}
          labels={["Q1", "Q2", "Q3", "Q4"]}
          series={[
            { label: "Shop", values: [420, 510, 480, 640] },
            { label: "Online", values: [310, 390, 450, 590] },
          ]}
        />
      ),
      width: "26rem",
      zoom: 0.55,
    },
    {
      name: "PieChart",
      chart: true,
      description: "The parts of a whole, as a ring or a circle.",
      keywords: "graph donut doughnut share",
      preview: (
        <PieChart
          label="Spending"
          size={130}
          items={[
            { label: "Rent", value: 1200 },
            { label: "Food", value: 450 },
            { label: "Travel", value: 350 },
          ]}
        />
      ),
      width: "20rem",
      zoom: 0.7,
    },
    {
      name: "ScatterChart",
      chart: true,
      description: "A point for each pair of numbers.",
      keywords: "graph bubble correlation points",
      preview: (
        <ScatterChart
          label="Rent by size"
          height={200}
          xTitle="Size"
          yTitle="Rent"
          series={[{ label: "Flats", points: FLATS }]}
        />
      ),
      width: "24rem",
      zoom: 0.6,
    },
    {
      name: "HeatmapChart",
      chart: true,
      description: "A grid of squares, stronger where there is more.",
      keywords: "graph matrix",
      preview: (
        <HeatmapChart
          label="Orders"
          rows={["Mon", "Tue", "Wed"]}
          columns={["Morning", "Noon", "Evening"]}
          values={[
            [12, 30, 18],
            [9, 34, 22],
            [14, 28, 41],
          ]}
          showValues
          showLegend={false}
        />
      ),
      width: "20rem",
      zoom: 0.75,
    },
    {
      name: "RadarChart",
      chart: true,
      description: "Scores around a middle, as one shape.",
      keywords: "graph spider web",
      preview: (
        <RadarChart
          label="Review"
          height={200}
          labels={["Quality", "Speed", "Price", "Service", "Range"]}
          max={100}
          series={[{ label: "This year", values: [82, 64, 71, 90, 55] }]}
        />
      ),
      width: "20rem",
      zoom: 0.7,
    },
    {
      name: "GaugeChart",
      chart: true,
      description: "A dial with a needle and zones.",
      keywords: "graph speedometer score",
      preview: (
        <GaugeChart
          label="Score"
          value={72}
          size={180}
          zones={[
            { upTo: 40, tone: "danger" },
            { upTo: 70, tone: "warning" },
            { upTo: 100, tone: "success" },
          ]}
        />
      ),
      width: "12rem",
      zoom: 0.75,
    },
    {
      name: "Sparkline",
      chart: true,
      description: "A tiny trend line for cards and tables.",
      keywords: "chart graph trend mini",
      preview: (
        <div style={row}>
          <Text variant="h4">31</Text>
          <Sparkline
            label="Orders"
            values={[12, 18, 14, 22, 19, 27, 24, 31]}
            type="area"
            dots="last"
            tone="trend"
          />
        </div>
      ),
    },
    {
      name: "CalendarHeatmap",
      chart: true,
      description: "A year of days, by their colour.",
      keywords: "contribution activity chart",
      preview: (
        <CalendarHeatmap
          label="Lessons"
          days={HEAT}
          from="2026-01-01"
          to="2026-04-30"
          showLegend={false}
        />
      ),
      width: "20rem",
      zoom: 0.8,
    },
  ],
};

export const GROUPS: readonly OverviewGroup[] = [
  ACTIONS,
  INPUTS,
  DATES,
  DATA,
  CHARTS,
  FEEDBACK,
  OVERLAYS,
  NAVIGATION,
  LAYOUT,
  SECTIONS,
];
