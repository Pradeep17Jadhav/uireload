/**
 * Whole screens, built only from the library. There is no CSS here but a width and some space, so each one
 * also shows what a page looks like before anybody has styled it.
 */

import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  Button,
  Chip,
  DataTable,
  DateField,
  DateRangeField,
  Grid,
  KeyValueList,
  NumberField,
  Pagination,
  RadioGroup,
  Select,
  Stack,
  Stepper,
  Switch,
  TabBar,
  Text,
  Textbox,
  Tile,
  TimeField,
  type DateRange,
} from "uireload";
import CreditCardOutlined from "uireload/icons/CreditCardOutlined";
import DeleteOutlined from "uireload/icons/DeleteOutlined";
import EditOutlined from "uireload/icons/EditOutlined";
import HomeOutlined from "uireload/icons/HomeOutlined";
import LockOutlined from "uireload/icons/LockOutlined";
import SettingsOutlined from "uireload/icons/SettingsOutlined";
import StorefrontOutlined from "uireload/icons/StorefrontOutlined";
import TruckOutlined from "uireload/icons/TruckOutlined";

const meta = {
  title: "Examples/Screens",
  parameters: { layout: "fullWidth" },
} satisfies Meta;

export default meta;
type Story = StoryObj;

const DAY = 86_400_000;
const euro = (amount: number): string => `€${amount.toLocaleString("en-IE")}`;
const priceOf = (date: string): number => (new Date(date).getUTCDay() % 6 === 0 ? 140 : 95);
const nightsOf = ({ start, end }: DateRange): string[] =>
  Array.from({ length: (Date.parse(end) - Date.parse(start)) / DAY }, (_, night) =>
    new Date(Date.parse(start) + night * DAY).toISOString().slice(0, 10)
  );

/** A stay in a hotel: prices in the calendar, booked days, a room and the total. */
export const BookingAStay: Story = {
  render: function BookingAStay() {
    const [stay, setStay] = useState<DateRange | null>({ start: "2026-03-06", end: "2026-03-10" });
    const [room, setRoom] = useState<string | null>("lake");
    const nights = stay === null ? [] : nightsOf(stay);
    const beds = nights.reduce((sum, night) => sum + priceOf(night), 0);
    const extra = room === "lake" ? nights.length * 20 : 0;
    return (
      <Tile
        style={{ marginInline: "auto", maxInlineSize: "44rem" }}
        padding="lg"
        elevation="raised"
      >
        <Stack spacing={1.5}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Text variant="h2" size="xl">
              Hill House
            </Text>
            <Badge content="9.2 Excellent" tone="success" variant="soft" shape="rounded" />
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <DateRangeField
              label="Your stay"
              startLabel="Arrival"
              endLabel="Departure"
              rangeUnit="nights"
              minDays={2}
              showLength
              clearable={false}
              value={stay}
              onValueChange={setStay}
              shouldDisableDate={(date) => date >= "2026-03-14" && date <= "2026-03-17"}
              renderDay={(date) => euro(priceOf(date))}
            />
            <NumberField label="Guests" defaultValue={2} min={1} max={4} controls="split" />
          </Stack>
          <RadioGroup
            label="Room"
            variant="card"
            columns={2}
            value={room}
            onValueChange={setRoom}
            options={[
              { value: "garden", label: "Garden view", description: "Two single beds" },
              {
                value: "lake",
                label: "Lake view",
                description: "One double bed, €20 more a night",
              },
            ]}
          />
          <KeyValueList
            items={[
              {
                id: "nights",
                label: nights.length === 1 ? "1 night" : `${nights.length} nights`,
                value: euro(beds),
              },
              ...(extra > 0 ? [{ id: "room", label: "Lake view", value: euro(extra) }] : []),
            ]}
            total={{ label: "Total", value: euro(beds + extra) }}
          />
          <Button variant="solid" tone="primary" size="lg" shape="pill" disabled={stay === null}>
            Reserve
          </Button>
        </Stack>
      </Tile>
    );
  },
};

/** Paying for an order: steps with icons, a way to deliver it, and a time that is still free. */
export const Checkout: Story = {
  render: function Checkout() {
    const [way, setWay] = useState<string | null>("home");
    return (
      <Stack spacing={1.5} style={{ marginInline: "auto", maxInlineSize: "44rem" }}>
        <Stepper
          label="Checkout"
          active={1}
          steps={[
            { label: "Cart", icon: <StorefrontOutlined /> },
            { label: "Delivery", icon: <TruckOutlined /> },
            { label: "Payment", icon: <CreditCardOutlined /> },
          ]}
        />
        <Alert banner tone="info" size="sm">
          Free delivery from €50. Add €8 more.
        </Alert>
        <RadioGroup
          label="How should we deliver it?"
          variant="card"
          columns={2}
          value={way}
          onValueChange={setWay}
          options={[
            { value: "home", label: "To your door", description: "€4", icon: <HomeOutlined /> },
            {
              value: "store",
              label: "Pick it up",
              description: "Free, 400 m away",
              icon: <StorefrontOutlined />,
            },
          ]}
        />
        <Grid container minItemWidth={200} spacing={1}>
          <DateField
            fullWidth
            label="Day"
            defaultValue="2026-03-12"
            min="2026-03-11"
            presets={[
              { label: "Tomorrow", date: "2026-03-12" },
              { label: "Saturday", date: "2026-03-14" },
            ]}
          />
          <TimeField
            fullWidth
            label="Time"
            defaultValue="10:30"
            min="09:00"
            max="18:00"
            minuteStep={30}
            shouldDisableTime={(time) => ["09:30", "10:00", "13:00", "13:30"].includes(time)}
            helperText="Full: 09:30, 10:00 and 13:00 to 14:00"
          />
        </Grid>
        <Accordion
          variant="separated"
          indicator="plus"
          items={[
            {
              id: "code",
              title: "Add a discount code",
              children: <Textbox label="Code" clearable />,
            },
            {
              id: "note",
              title: "Leave a note for the driver",
              children: (
                <Textbox label="Note" multiline minRows={2} showCount maxLength={140} fullWidth />
              ),
            },
          ]}
        />
        <Stack direction="row" justifyContent="space-between">
          <Button variant="ghost">Back to the cart</Button>
          <Button variant="solid">Go to payment</Button>
        </Stack>
      </Stack>
    );
  },
};

/** The settings of an account: tabs with icons, switches that save at once, and a small choice. */
export const AccountSettings: Story = {
  render: function AccountSettings() {
    const [saving, setSaving] = useState(false);
    const [mail, setMail] = useState(true);
    return (
      <Stack spacing={1.5} style={{ marginInline: "auto", maxInlineSize: "40rem" }}>
        <Stack direction="row" spacing={0.75} alignItems="center">
          <Avatar initials="AR" alt="Asha Rao" size="lg" tone="auto" status="online" />
          <div>
            <Text weight="semibold">Asha Rao</Text>
            <Text size="sm" tone="muted">
              Design, Pune
            </Text>
          </div>
        </Stack>
        <TabBar
          label="Settings"
          defaultValue="general"
          items={[
            {
              value: "general",
              label: "General",
              icon: <SettingsOutlined />,
              panel: (
                <Stack spacing={1.25}>
                  <Switch
                    label="Weekly summary by email"
                    helperText="Every Monday morning"
                    labelPosition="start"
                    fullWidth
                    checked={mail}
                    loading={saving}
                    onCheckedChange={(on) => {
                      setMail(on);
                      setSaving(true);
                      setTimeout(() => setSaving(false), 1200);
                    }}
                  />
                  <Switch
                    label="Show me as online"
                    helperText="Your team sees a green dot"
                    labelPosition="start"
                    fullWidth
                    defaultChecked
                  />
                  <RadioGroup
                    label="The week starts on"
                    variant="chip"
                    orientation="horizontal"
                    size="sm"
                    defaultValue="mon"
                    options={[
                      { value: "mon", label: "Monday" },
                      { value: "sat", label: "Saturday" },
                      { value: "sun", label: "Sunday" },
                    ]}
                  />
                  <Select
                    label="Tell me about"
                    multiple
                    clearable
                    showSelectAll
                    fullWidth
                    defaultValue={["mentions", "replies"]}
                    options={[
                      { value: "mentions", label: "Mentions" },
                      { value: "replies", label: "Replies" },
                      { value: "files", label: "New files" },
                    ]}
                  />
                </Stack>
              ),
            },
            {
              value: "security",
              label: "Security",
              icon: <LockOutlined />,
              panel: (
                <Alert
                  variant="accent"
                  tone="warning"
                  title="Two-step sign-in is off"
                  actionPlacement="end"
                  action={<Button size="sm">Turn it on</Button>}
                >
                  A stolen password is enough to get into your account.
                </Alert>
              ),
            },
          ]}
        />
      </Stack>
    );
  },
};

const PEOPLE = ["Asha Rao", "Victor Silva", "Mei Tanaka", "Lena Fischer", "Tom Okafor"];
const INVOICES = Array.from({ length: 48 }, (_, index) => ({
  id: `INV-${1048 - index}`,
  person: PEOPLE[index % PEOPLE.length] as string,
  state: (["Paid", "Due", "Late"] as const)[(index * 7) % 3] as "Paid" | "Due" | "Late",
  total: 120 + ((index * 377) % 2400),
}));
const TONES = { Paid: "success", Due: "warning", Late: "danger" } as const;

/** A list to work in: filters that are pressed, a menu for each row, and pages with a total. */
export const Invoices: Story = {
  render: function Invoices() {
    const [state, setState] = useState<string | null>(null);
    const [page, setPage] = useState(0);
    const rows = INVOICES.filter((row) => state === null || row.state === state);
    return (
      <Stack spacing={1} style={{ marginInline: "auto", maxInlineSize: "52rem" }}>
        <Stack direction="row" spacing={0.5} wrap>
          {(["Paid", "Due", "Late"] as const).map((name) => (
            <Chip
              key={name}
              intent="button"
              selected={state === name}
              onClick={() => {
                setState(state === name ? null : name);
                setPage(0);
              }}
            >
              {name}
            </Chip>
          ))}
        </Stack>
        <DataTable
          label="Invoices"
          narrowColumns="cards"
          rows={rows.slice(page * 6, page * 6 + 6)}
          getRowId={(row) => row.id}
          columns={[
            { id: "id", header: "Invoice" },
            {
              id: "person",
              header: "Customer",
              cell: (row) => (
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Avatar
                    size="sm"
                    tone="auto"
                    alt=""
                    initials={row.person.replace(/(\w)\w+ (\w)\w+/, "$1$2")}
                  />
                  {row.person}
                </Stack>
              ),
            },
            {
              id: "state",
              header: "State",
              cell: (row) => (
                <Badge content={row.state} tone={TONES[row.state]} variant="soft" shape="rounded" />
              ),
            },
            { id: "total", header: "Total", align: "end", cell: (row) => euro(row.total) },
          ]}
          rowActions={() => [
            { id: "edit", label: "Edit", icon: <EditOutlined />, shortcut: "E" },
            { type: "separator" },
            {
              id: "delete",
              label: "Delete",
              icon: <DeleteOutlined />,
              shortcut: "Del",
              tone: "danger",
            },
          ]}
        />
        <Pagination
          size="sm"
          page={page}
          onPageChange={setPage}
          pageCount={Math.ceil(rows.length / 6)}
          pageSize={6}
          totalItems={rows.length}
        />
      </Stack>
    );
  },
};
