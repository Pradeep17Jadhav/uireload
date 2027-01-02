/**
 * Every prop that changes what is drawn does so, and every part takes its class and its attributes.
 *
 * A prop that is declared, documented and then forgotten in the component fails here. What a prop does is
 * tested beside its component. This only asks whether it does anything.
 */

import { readFileSync } from "node:fs";
import { cleanup, render } from "@testing-library/react";
import type { ComponentType } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as library from "uireload";

type Props = Record<string, unknown>;

interface Case {
  /** What it is drawn with. Whatever is tried is added to this. */
  base: Props;
  /** Values to try, each against the base. `with` is what else a prop needs to show. */
  props: Record<string, { try: readonly unknown[]; with?: Props } | readonly unknown[]>;
  /** Together these show every part. The base alone by default. */
  scenes?: readonly Props[];
  /** Whether every part is asked for its class too. `tests/class-names.test.tsx` does that for the older ones. */
  parts?: false;
  /** Parts that only show after the user did something. Tested beside the component. */
  later?: readonly string[];
}

const TONES = ["success", "danger"];
const SIZES = ["sm", "lg"];

const TREE = [
  { id: "a", label: "Alpha", items: [{ id: "b", label: "Beta" }] },
  { id: "c", label: "Gamma" },
];
const STEPS = [
  {
    value: "p",
    label: "Papa",
    icon: "*",
    options: [
      { value: "x", label: "Xray" },
      { value: "y", label: "Yoke" },
    ],
  },
  { value: "q", label: "Quebec" },
];
const PICK = {
  helperText: ["Help"],
  placeholder: { try: ["Pick"], with: { defaultValue: [] } },
  invalid: [true],
  status: ["warning"],
  required: [true],
  disabled: [true],
  readOnly: [true],
  clearable: [false],
  loading: [true],
  startAdornment: ["$"],
  footer: ["Foot"],
  noOptionsText: { try: ["None here"], with: { items: [], options: [] } },
  searchPlaceholder: { try: ["Find"], with: { searchable: true } },
  defaultOpen: { try: [false] },
  variant: ["filled"],
  tone: TONES,
  size: SIZES,
  fullWidth: [true],
  name: ["field"],
};
const IMAGES = [
  { src: "/1.jpg", alt: "One", caption: "First" },
  { src: "/2.jpg", alt: "Two" },
  { src: "/3.jpg", alt: "Three" },
];
const FILE = new File(["x"], "plan.pdf", { type: "application/pdf" });
const MESSAGES = [
  { id: "0", from: "system", content: "Asha joined", dateTime: "2026-03-01T10:00" },
  { id: "1", from: "other", author: "Asha", content: "Hello", time: "10:00", actions: "Copy" },
  { id: "2", from: "me", author: "Ben", content: "Hi", time: "10:01", status: "read" },
  { id: "3", from: "me", author: "Ben", content: "There?", status: "failed", footer: "Later" },
  {
    id: "4",
    from: "other",
    author: "Asha",
    content: "Yes",
    time: "10:09",
    dateTime: "2026-03-02T10:09",
  },
];

const PAIR = [
  { label: "One", values: [1, 5, 3] },
  { label: "Two", values: [2, 3, 4] },
];
const POINTS = [
  { x: 1, y: 2 },
  { x: 5, y: 9 },
];
/** What every chart with a legend takes. */
const CHART = {
  label: ["Costs"],
  height: [100],
  legend: ["top", "bottom"],
  hiddenSeries: [["One", "City"]],
  defaultHiddenSeries: [["One", "City"]],
  animate: [false],
  empty: { try: ["Nothing"], with: { series: [] } },
};
/** What the charts with a value axis take. */
const CARTESIAN = {
  min: [-20],
  max: [70],
  formatValue: [() => "Many"],
  formatLabel: [() => "Day"],
  timeZone: {
    try: ["Asia/Tokyo"],
    // Without it the first drawing is in the time zone of the computer, where the days can be Tokyo's too.
    with: {
      timeZone: "UTC",
      labels: [Date.UTC(2026, 0, 1, 20), Date.UTC(2026, 0, 2, 20), Date.UTC(2026, 0, 3, 20)].map(
        (time) => new Date(time)
      ),
    },
  },
  valueTitle: ["Euros"],
  labelTitle: ["Month"],
  rightAxis: {
    try: [{ title: "Orders", max: 90 }],
    with: { series: [PAIR[0], { ...PAIR[1], axis: "right" }] },
  },
  references: [[{ value: 2, label: "Goal" }]],
  showGrid: [false],
  locale: { try: ["de"], with: { series: [{ label: "One", values: [1234.5, 2000, 1500] }] } },
};

const CASES: Record<string, Case> = {
  TreeSelect: {
    base: {
      label: "Team",
      items: TREE,
      multiple: true,
      defaultValue: ["b", "c"],
      defaultOpen: true,
    },
    props: {
      ...PICK,
      multiple: { try: [false], with: { defaultValue: ["c"] } },
      cascade: [false],
      searchable: [false],
      getItemText: { try: [() => "Named"] },
      showPath: { try: [true], with: { defaultValue: ["b"], valueItems: "all", cascade: false } },
      separator: { try: [" > "], with: { showPath: true, defaultValue: ["b"], cascade: false } },
      maxVisibleChips: [1],
      renderChip: [() => "Chip"],
      showSelectAll: [true],
      defaultExpanded: { try: ["all"], with: { defaultValue: [] } },
      expanded: [[]],
      guides: [true],
    },
    scenes: [{ maxVisibleChips: 1, helperText: "Help", footer: "Foot" }],
  },
  CascadeSelect: {
    base: { label: "City", options: STEPS, defaultValue: ["p", "x"], defaultOpen: true },
    props: {
      ...PICK,
      display: ["last"],
      separator: [" > "],
      renderValue: [() => "Drawn"],
      searchable: [true],
      levels: [["State", "City"]],
      showLevels: [true],
    },
    scenes: [{ helperText: "Help", footer: "Foot", searchable: true }],
  },
  CheckboxGroup: {
    base: {
      label: "News",
      options: [
        { value: "a", label: "A", icon: "*", description: "More" },
        { value: "b", label: "B" },
      ],
    },
    props: {
      defaultValue: [["a"]],
      helperText: ["Help"],
      invalid: [true],
      status: ["warning"],
      required: [true],
      disabled: [true],
      maxSelected: { try: [1], with: { defaultValue: ["a"] } },
      selectAll: [true, "Everything"],
      variant: ["card", "chip"],
      orientation: ["horizontal"],
      columns: [2],
      tone: TONES,
      size: SIZES,
      name: ["news"],
    },
    scenes: [{ helperText: "Help", selectAll: true }],
  },
  PasswordField: {
    base: { label: "Password", defaultValue: "abc" },
    props: {
      defaultVisible: [true],
      visible: [true],
      toggle: ["text", "none"],
      showStrength: [true],
      getStrength: { try: [() => 4], with: { showStrength: true } },
      rules: [[{ label: "Long", test: () => false }]],
      endAction: ["End"],
      size: SIZES,
      fullWidth: [true],
      disabled: [true],
      helperText: ["Help"],
    },
    scenes: [{ showStrength: true, rules: [{ label: "Long", test: () => false }] }],
    later: ["caps-lock"],
  },
  OneTimeCodeField: {
    base: { label: "Code", defaultValue: "12" },
    props: {
      length: [4],
      mask: [true, "*"],
      groups: [[3, 3]],
      separator: { try: ["-"], with: { groups: [3, 3] } },
      placeholder: ["0"],
      allowed: ["letters"],
      uppercase: [true],
      helperText: ["Help"],
      invalid: [true],
      status: ["warning"],
      variant: ["filled"],
      tone: TONES,
      size: SIZES,
      fullWidth: [true],
      required: [true],
      disabled: [true],
      readOnly: [true],
    },
    scenes: [{ groups: [3, 3], helperText: "Help" }],
  },
  MentionField: {
    base: { label: "Note", defaultValue: "Hi @Asha", options: [{ value: "1", label: "Asha" }] },
    props: {
      highlight: [false],
      minRows: [6],
      maxRows: [20],
      footer: ["Foot"],
      helperText: ["Help"],
      floatingLabel: [true],
      invalid: [true],
      status: ["warning"],
      variant: ["filled"],
      tone: TONES,
      size: SIZES,
      fullWidth: [true],
      required: [true],
      disabled: [true],
      readOnly: [true],
    },
    scenes: [{ helperText: "Help" }],
    later: ["popup", "listbox", "option"],
  },
  EditableText: {
    base: { label: "Name", defaultValue: "Plan" },
    props: {
      defaultEditing: [true],
      editing: [true],
      placeholder: { try: ["Nothing"], with: { defaultValue: "" } },
      trigger: ["double-press", "icon"],
      icon: ["always", "none"],
      multiline: { try: [true], with: { defaultEditing: true } },
      showActions: { try: [true], with: { defaultEditing: true } },
      required: { try: [true], with: { defaultEditing: true } },
      maxLength: { try: [9], with: { defaultEditing: true } },
      showCount: { try: [true], with: { defaultEditing: true } },
      renderText: [() => "Drawn"],
      as: ["h1"],
      tone: TONES,
      size: SIZES,
      fullWidth: [true],
      disabled: [true],
      name: ["name"],
    },
    scenes: [{}, { defaultEditing: true, showActions: true, showCount: true }],
    later: ["error"],
  },
  ConfirmPopover: {
    base: { title: "Sure?", children: <button type="button">Go</button>, defaultOpen: true },
    props: {
      description: ["It is gone"],
      content: ["Content"],
      confirmLabel: ["Remove"],
      cancelLabel: ["Keep"],
      hideCancel: [true],
      tone: TONES,
      icon: [false, "!"],
      actionsAlign: ["fill"],
      size: ["lg"],
      arrow: [false],
    },
    scenes: [{ description: "It is gone", content: "Content" }],
    later: ["error"],
  },
  Tour: {
    base: {
      defaultOpen: true,
      defaultStep: 1,
      steps: [
        { title: "One" },
        { title: "Two", content: "Content", media: "Media", target: () => document.body },
        { title: "Three" },
      ],
    },
    props: {
      defaultStep: [0],
      step: [2],
      skippable: [false],
      mask: [false],
      interactive: [true],
      placement: ["center"],
      spotlightPadding: [40],
      indicator: ["text", "bar", "none"],
      arrow: [false],
      variant: ["solid"],
      tone: TONES,
      size: SIZES,
    },
  },
  ImageViewer: {
    base: { images: IMAGES, defaultOpen: true },
    props: {
      defaultIndex: [1],
      index: [2],
      layout: ["row", "none"],
      size: SIZES,
      aspectRatio: ["16 / 9"],
      maxVisible: [2],
      actions: [["flip"], []],
      extraActions: [() => "Extra"],
      loop: [false],
      showStrip: [false],
      showCounter: [false],
      backdrop: ["blur", "surface"],
      label: ["Photos"],
    },
    scenes: [{ maxVisible: 2 }],
    later: ["error"],
  },
  QRCode: {
    base: { value: "https://example.com" },
    props: {
      size: [...SIZES, 200],
      errorLevel: ["H"],
      shape: ["rounded", "dots"],
      cornerShape: ["dots"],
      color: ["#123456"],
      cornerColor: ["#123456"],
      background: ["#ffeedd"],
      margin: [1],
      logo: ["/logo.png", "Logo"],
      logoSize: { try: [0.3], with: { logo: "Logo" } },
      status: ["loading", "expired", "scanned"],
      onRefresh: { try: [() => undefined], with: { status: "expired" } },
      statusContent: { try: ["Wait"], with: { status: "expired" } },
      caption: ["Scan"],
      download: ["png"],
      label: ["Menu"],
      bordered: [false],
    },
    scenes: [{ logo: "Logo", status: "expired", caption: "Scan", download: "png" }],
  },
  Countdown: {
    base: { seconds: 3700, paused: true },
    props: {
      seconds: [60],
      direction: ["up"],
      units: [["minutes"]],
      variant: ["words", "boxes", "ring"],
      unitNames: { try: ["short", "narrow"], with: { variant: "words" } },
      separator: ["/"],
      label: ["Ends in"],
      labelPosition: ["start"],
      animated: [false],
      urgentBelow: [4000],
      urgentTone: { try: ["warning"], with: { urgentBelow: 4000 } },
      finishedContent: { try: ["Over"], with: { seconds: 0 } },
      locale: { try: ["de"], with: { variant: "words" } },
      tone: TONES,
      size: SIZES,
    },
    scenes: [{ label: "Ends in", variant: "boxes", separator: "/" }],
  },
  CopyButton: {
    base: { value: "text", display: "field" },
    props: {
      display: ["icon", "button"],
      label: ["Copy link"],
      copiedLabel: { try: ["Done"], with: { display: "button" } },
      children: ["Shown"],
      variant: ["solid"],
      tone: TONES,
      size: SIZES,
      fullWidth: [true],
      disabled: [true],
    },
  },
  LoadingOverlay: {
    base: { children: "Content", label: "Loading" },
    props: {
      loading: [false],
      fullPage: [true],
      label: ["Saving"],
      description: ["A minute"],
      indicator: ["dots", "bar", "Own"],
      progress: [40],
      backdrop: ["blur", "dim", "hide"],
      panel: [true],
      position: ["start"],
      onCancel: [() => undefined],
      cancelLabel: { try: ["Stop"], with: { onCancel: () => undefined } },
      delay: [500],
      tone: TONES,
      size: SIZES,
    },
    scenes: [{ description: "A minute", onCancel: () => undefined }],
  },
  Chat: {
    base: { items: MESSAGES, unreadFrom: "4", onLoadEarlier: () => undefined, typing: true },
    props: {
      label: ["Support"],
      renderMessage: [() => "Drawn"],
      renderActions: [() => "Action"],
      variant: ["plain"],
      layout: ["start"],
      tone: TONES,
      size: SIZES,
      avatars: ["none", "all"],
      names: ["none", "all"],
      groupWithin: {
        try: [60],
        with: {
          items: [
            { id: "a", from: "other", content: "1", dateTime: "2026-03-01T10:00" },
            { id: "b", from: "other", content: "2", dateTime: "2026-03-01T10:30" },
          ],
        },
      },
      showDays: [false],
      unreadFrom: ["2"],
      typing: [false, "Asha is typing"],
      typingAvatar: ["AR"],
      loading: { try: [true], with: { items: [] } },
      loadingEarlier: [true],
      empty: { try: ["Say hello"], with: { items: [], typing: false } },
      onRetry: [() => undefined],
      header: ["Header"],
      composer: ["Composer"],
      height: [300],
      contentWidth: [600],
      locale: ["de"],
    },
    scenes: [
      { header: "Header", composer: "Composer" },
      { items: [], typing: false },
    ],
  },
  ChatComposer: {
    base: { onSend: () => undefined, defaultValue: "Hello" },
    props: {
      label: ["Reply"],
      responding: [true],
      onStop: { try: [() => undefined], with: { responding: true } },
      sending: [true],
      attachable: [true],
      files: [[FILE]],
      accept: { try: [".pdf"], with: { attachable: true } },
      maxFiles: { try: [1], with: { attachable: true } },
      suggestions: [["Yes"]],
      startActions: ["Start"],
      endActions: ["End"],
      hint: ["Hint"],
      layout: ["stacked"],
      variant: ["soft", "elevated"],
      tone: TONES,
      size: SIZES,
      maxLength: [6, 3],
      disabled: [true],
      placeholder: ["Write"],
    },
    scenes: [{ suggestions: ["Yes"], files: [FILE], attachable: true, hint: "Hint", maxLength: 5 }],
    later: ["error"],
  },
  CommandPalette: {
    base: {
      display: "inline",
      items: [
        {
          id: "a",
          label: "Alpha",
          group: "Pages",
          icon: "*",
          description: "One",
          shortcut: "mod+a",
        },
        {
          id: "b",
          label: "Beta",
          items: [{ id: "c", label: "Gamma" }],
          actions: [{ id: "copy", label: "Copy" }],
        },
      ],
    },
    props: {
      query: ["gam", "alp"],
      filter: { try: [false], with: { query: "gam" } },
      searchInside: { try: [false], with: { query: "gam" } },
      maxResults: [1],
      loading: [true],
      recent: [["b"]],
      empty: { try: ["None"], with: { items: [] } },
      renderPreview: [() => "Preview"],
      footer: [null, "Foot"],
      placeholder: ["Find"],
      label: ["Find anything"],
      size: SIZES,
    },
    scenes: [{ renderPreview: () => "Preview" }, { items: [] }],
    later: ["page"],
  },
  LineChart: {
    base: {
      dataTable: "visible",
      label: "Sales",
      labels: ["A", "B", "C"],
      series: [{ label: "One", values: [1, 5, 3] }],
    },
    props: {
      dataTable: ["hidden", false],
      ...CHART,
      ...CARTESIAN,
      type: ["area"],
      curve: ["straight", "step"],
      stacked: { try: [true], with: { type: "area", series: PAIR } },
      dots: ["last", "all"],
    },
    scenes: [
      {
        series: PAIR,
        type: "area",
        dots: "all",
        valueTitle: "Euros",
        references: [{ value: 2, label: "Goal" }],
      },
      { series: [] },
    ],
    later: ["crosshair", "tooltip"],
  },
  BarChart: {
    base: {
      dataTable: "visible",
      label: "Sales",
      labels: ["A", "B", "C"],
      series: [{ label: "One", values: [1, 5, 3] }],
    },
    props: {
      dataTable: ["hidden", false],
      ...CHART,
      ...CARTESIAN,
      orientation: ["horizontal"],
      stacked: { try: [true], with: { series: PAIR } },
      gap: [0.9],
      maxBarSize: [4],
    },
    scenes: [
      {
        series: [PAIR[0], { ...PAIR[1], type: "line" }],
        dots: "all",
        valueTitle: "Euros",
        references: [{ value: 2, label: "Goal" }],
      },
      { series: [] },
    ],
    later: ["crosshair", "tooltip", "dot"],
  },
  PieChart: {
    base: {
      dataTable: "visible",
      label: "Spending",
      items: [
        { label: "Rent", value: 6 },
        { label: "Food", value: 4 },
      ],
    },
    props: {
      dataTable: ["hidden", false],
      label: ["Costs"],
      items: [[{ label: "Rent", value: 6, tone: "danger" }]],
      type: ["pie"],
      center: ["10"],
      size: [90, "50%"],
      legend: ["bottom", "none"],
      formatValue: [() => "Much"],
      animate: [false],
      empty: { try: ["Nothing"], with: { items: [] } },
      locale: ["de"],
    },
    scenes: [{ center: "10" }, { items: [] }],
    later: ["tooltip"],
  },
  ScatterChart: {
    base: {
      dataTable: "visible",
      label: "Rent",
      xTitle: "Size",
      yTitle: "Price",
      series: [{ label: "City", points: POINTS }],
    },
    props: {
      dataTable: ["hidden", false],
      ...CHART,
      xTitle: ["Room"],
      yTitle: ["Cost"],
      xMin: [-50],
      xMax: [90],
      yMin: [-900],
      yMax: [9000],
      formatX: [() => "wide"],
      formatY: [() => "high"],
      lines: [[{ from: { x: 0, y: 0 }, to: { x: 9, y: 9 }, label: "Plan" }]],
      showGrid: [false],
    },
    scenes: [
      {
        series: [
          { label: "City", points: POINTS },
          { label: "Town", points: POINTS },
        ],
        lines: [{ from: { x: 0, y: 0 }, to: { x: 9, y: 9 } }],
      },
      { series: [] },
    ],
    later: ["tooltip"],
  },
  HeatmapChart: {
    base: {
      dataTable: "visible",
      label: "Visits",
      rows: ["Mon", "Tue"],
      columns: ["9", "10"],
      values: [
        [1, -4],
        [3, null],
      ],
    },
    props: {
      dataTable: ["hidden", false],
      label: ["Orders"],
      scale: ["diverging"],
      max: [20],
      tone: TONES,
      negativeTone: { try: ["warning"], with: { scale: "diverging" } },
      showValues: [true],
      showLegend: [false],
      formatValue: { try: [() => "Many"] },
      rowTitle: ["Day"],
      columnTitle: ["Hour"],
      height: [300],
      animate: [false],
      empty: { try: ["Nothing"], with: { values: [] } },
      locale: { try: ["de"], with: { values: [[1234.5]] } },
    },
    scenes: [{ rowTitle: "Day", showValues: true }, { values: [] }],
    later: ["tooltip"],
  },
  RadarChart: {
    base: {
      dataTable: "visible",
      label: "Review",
      labels: ["A", "B", "C"],
      series: [{ label: "One", values: [1, 5, 3] }],
    },
    props: {
      dataTable: ["hidden", false],
      ...CHART,
      min: [-5],
      max: [50],
      shape: ["circle"],
      formatValue: [() => "Good"],
    },
    scenes: [{ series: PAIR }, { series: [] }],
    later: ["tooltip"],
  },
  GaugeChart: {
    base: { dataTable: "visible", label: "Score", value: 72 },
    props: {
      dataTable: ["hidden", false],
      label: ["Load"],
      value: [30],
      min: [-100],
      max: [200],
      showLabel: [false],
      formatValue: [() => "Fine"],
      zones: [[{ upTo: 100, tone: "danger", label: "Bad" }]],
      tone: TONES,
      target: [80],
      targetLabel: { try: ["Goal"], with: { target: 80 } },
      showTicks: [false],
      size: [100],
      caption: ["Under"],
      animate: [false],
      locale: { try: ["de"], with: { value: 72.5 } },
    },
    scenes: [{}, { zones: [{ upTo: 100, tone: "danger" }], target: 80, caption: "Under" }],
  },
  Sparkline: {
    base: { values: [1, 5, 3, 8], label: "Orders" },
    props: {
      label: ["Sales"],
      type: ["area", "bar"],
      curve: ["straight", "step"],
      tone: ["info", "trend"],
      lowerIsBetter: { try: [true], with: { tone: "trend" } },
      width: [200, "50%"],
      height: [60],
      fullWidth: [true],
      strokeWidth: [4],
      min: [-10],
      max: [20],
      baseline: [4],
      dots: ["last", "extremes", "all"],
      showValue: [true, () => "Eight"],
      interactive: [true],
      formatValue: [(value: number) => `€${value}`],
      animate: [false],
      locale: { try: ["de"], with: { values: [1.5, 2.5] } },
    },
    scenes: [{ type: "area", baseline: 4, dots: "all", showValue: true }, { type: "bar" }],
    later: ["tooltip"],
  },
  TrendValue: {
    base: { value: 4.25, caption: "since May" },
    props: {
      value: [-4, 0, null],
      format: { try: ["number", "currency"], with: { currency: "EUR" } },
      currency: { try: ["EUR"], with: { format: "currency" } },
      decimals: [0],
      formatValue: [() => "Four"],
      sign: ["symbol", "both"],
      lowerIsBetter: [true],
      tone: ["info"],
      variant: ["soft"],
      size: SIZES,
      caption: ["today"],
      locale: ["de"],
    },
  },
  Meter: {
    base: { label: "Storage", value: 40, target: 60 },
    props: {
      min: [20],
      max: [200],
      showLabel: [false],
      showValue: [false],
      formatValue: [(value: number) => `${value} GB`],
      variant: ["marker", "gauge"],
      zones: [
        [
          { upTo: 50, tone: "success", label: "Fine" },
          { upTo: 100, tone: "danger" },
        ],
      ],
      tone: TONES,
      target: [70],
      targetLabel: ["Goal"],
      showRange: [true],
      caption: ["Caption"],
      size: SIZES,
      locale: { try: ["de"], with: { value: 40.5 } },
    },
    scenes: [
      { zones: [{ upTo: 100, tone: "success" }], showRange: true, caption: "Caption" },
      { variant: "marker" },
    ],
  },
  CalendarHeatmap: {
    base: {
      label: "Visits",
      from: "2026-01-01",
      to: "2026-04-30",
      days: [
        { date: "2026-03-02", value: 4 },
        { date: "2026-03-03", value: -9 },
      ],
    },
    props: {
      from: ["2026-02-01"],
      to: ["2026-05-30"],
      scale: ["diverging"],
      max: [40],
      levels: [2, 3, 5],
      tone: TONES,
      negativeTone: { try: ["warning"], with: { scale: "diverging" } },
      weekStartsOn: [3],
      showMonths: [false],
      showWeekdays: [false],
      showLegend: [false],
      splitMonths: [true],
      showMonthTotals: [true],
      size: SIZES,
      formatValue: { try: [() => "Many"], with: { scale: "diverging" } },
      onDayClick: [() => undefined],
      locale: ["de"],
    },
    scenes: [{ showMonthTotals: true }],
    later: ["tooltip"],
  },
  BarList: {
    base: {
      items: [
        { id: "a", label: "A", value: 4, icon: "*", description: "One", detail: "Up" },
        { id: "b", label: "B", value: 9 },
        { id: "c", label: "C", value: 2 },
      ],
    },
    props: {
      label: ["Spending"],
      order: ["given"],
      variant: ["below"],
      max: [20],
      showShare: [true],
      total: { try: [100], with: { showShare: true } },
      limit: [1],
      formatValue: [() => "Some"],
      onItemClick: [() => undefined],
      tone: TONES,
      size: SIZES,
      empty: { try: ["Nothing"], with: { items: [] } },
      locale: { try: ["de"], with: { items: [{ id: "a", label: "A", value: 4.5 }] } },
    },
    scenes: [{ limit: 2, order: "given", showShare: true }],
  },
  RecordCard: {
    base: { title: "Savings", items: [{ label: "Interest", value: "3%" }] },
    props: {
      textValue: { try: ["Account"], with: { selected: false } },
      subtitle: ["Bank"],
      leading: ["*"],
      status: ["Open"],
      actions: ["Menu"],
      value: ["€12"],
      valueLabel: { try: ["Balance"], with: { value: "€12" } },
      columns: [3],
      children: ["More"],
      footer: ["Foot"],
      href: ["/a"],
      onClick: [() => undefined],
      selected: [true, false],
      loading: [true],
      tone: TONES,
      size: SIZES,
      titleAs: ["h2"],
    },
    scenes: [
      {
        subtitle: "Bank",
        leading: "*",
        status: "Open",
        actions: "Menu",
        value: "€12",
        children: "More",
        footer: "Foot",
      },
    ],
  },
  PeriodNavigator: {
    base: { defaultValue: "2026-03-14", units: ["week", "month"] },
    props: {
      defaultUnit: ["year"],
      unit: ["week"],
      units: [undefined],
      min: ["2026-03-01"],
      max: ["2026-03-31"],
      showToday: [false],
      weekStartsOn: { try: [3], with: { defaultUnit: "week" } },
      formatPeriod: [() => "Spring"],
      label: ["Statement"],
      size: SIZES,
      disabled: [true],
      locale: ["de"],
    },
  },
  ColorPicker: {
    base: { label: "Brand", defaultValue: "#4f46e5", inline: true, swatches: ["#ff0000"] },
    props: {
      alpha: [true],
      swatches: [[]],
      swatchesOnly: [true],
      inline: [false],
      clearable: [true],
      helperText: ["Help"],
      placeholder: { try: ["Pick"], with: { inline: false, defaultValue: null } },
      invalid: [true],
      status: ["warning", "success", "info"],
      required: [true],
      disabled: [true],
      readOnly: [true],
      fullWidth: [true],
      size: SIZES,
      name: ["brand"],
    },
    scenes: [{ helperText: "Help", alpha: true }, { inline: false }],
    later: ["popup", "eyedropper"],
  },

  /* ---- Options added to older components ---------------------------------------------- */

  Kbd: {
    base: { keys: "ctrl+k" },
    props: { size: ["sm", "lg"], keys: ["shift+k"] },
  },
  Badge: {
    parts: false,
    base: { content: "New" },
    props: { shape: ["rounded", "square"], variant: ["soft", "outline"] },
  },
  Chip: {
    parts: false,
    base: { children: "Vegan", intent: "button" },
    props: {
      shape: ["rounded", "square"],
      variant: ["outline", "solid", "status"],
      selected: [true, false],
    },
  },
  Avatar: {
    parts: false,
    base: { initials: "AR", alt: "Asha Rao" },
    props: {
      variant: ["rounded", "square"],
      tone: ["auto"],
      status: ["online", "away", "busy", "offline"],
    },
  },
  Button: {
    parts: false,
    base: { children: "Save" },
    props: { shape: ["pill", "square"], loadingText: { try: ["Saving"], with: { loading: true } } },
  },
  IconButton: {
    parts: false,
    base: { children: "x", "aria-label": "Close" },
    props: { shape: ["pill", "square"] },
  },
  ToggleButton: { parts: false, base: { children: "Bold" }, props: { shape: ["pill", "square"] } },
  ButtonGroup: {
    parts: false,
    base: { children: <library.Button>One</library.Button> },
    props: { shape: { try: ["pill", "square"], with: { attached: false } }, attached: [false] },
  },
  ToggleButtonGroup: {
    parts: false,
    base: { label: "View", children: <library.ToggleButton value="a">A</library.ToggleButton> },
    props: { shape: ["pill", "square"], fullWidth: [true] },
  },
  SplitButton: {
    parts: false,
    base: { children: "Save", items: [] },
    props: { shape: ["pill", "square"] },
  },
  Divider: {
    parts: false,
    base: { label: "or" },
    props: { variant: ["dashed", "dotted"], labelAlign: ["start", "end"] },
  },
  Spinner: { parts: false, base: {}, props: { variant: ["dots", "bars"] } },
  Skeleton: { parts: false, base: {}, props: { animation: ["pulse"], animate: [false] } },
  Loader: {
    parts: false,
    base: { value: 40 },
    props: { buffer: [60], segments: [5], striped: [true] },
  },
  Tooltip: {
    parts: false,
    base: { label: "Help", children: "?", open: true },
    props: { tone: TONES, variant: ["plain"], maxWidth: [200], arrow: [false] },
  },
  Calendar: {
    parts: false,
    base: { defaultValue: "2026-03-11" },
    props: { size: ["sm", "lg"], showWeekNumbers: [true], showToday: [true] },
  },
  DateField: {
    parts: false,
    base: { label: "Due", defaultValue: "2026-03-11" },
    props: { clearable: [true] },
  },
  RadioGroup: {
    parts: false,
    base: {
      label: "Pick",
      options: [
        { value: "a", label: "A" },
        { value: "b", label: "B" },
      ],
    },
    props: { variant: ["card", "chip"], columns: [2], invalid: [true] },
  },
  Checkbox: {
    parts: false,
    base: { label: "Agree" },
    props: { invalid: [true], status: ["warning", "success", "info"] },
  },
  Switch: {
    parts: false,
    base: { label: "Wifi" },
    props: {
      loading: [true],
      fullWidth: [true],
      helperText: ["Help"],
      invalid: [true],
      status: ["warning", "success", "info"],
      checkedIcon: { try: ["x"], with: { defaultChecked: true } },
      uncheckedIcon: ["x"],
    },
  },
  Select: {
    parts: false,
    base: {
      label: "Pick",
      defaultValue: "a",
      options: [
        { value: "a", label: "A" },
        { value: "b", label: "B" },
      ],
    },
    props: { clearable: [true], loading: [true] },
  },
  Textbox: {
    parts: false,
    base: { label: "Name", defaultValue: "x" },
    props: { clearable: [true] },
  },
  TabBar: {
    parts: false,
    base: { label: "Files", items: [{ value: "a", label: "A" }], defaultValue: "a" },
    props: { variant: ["pill", "enclosed"], actions: ["Add"], onClose: [() => undefined] },
  },
  Stepper: {
    parts: false,
    base: { steps: [{ label: "A" }, { label: "B" }] },
    props: { variant: ["dots", "bar"], size: ["sm", "lg"] },
  },
  Pagination: {
    parts: false,
    base: { pageCount: 9, page: 3 },
    props: {
      layout: ["compact"],
      variant: ["outline"],
      shape: ["pill", "square"],
      showJump: [true],
      totalItems: { try: [90], with: { pageSize: 10 } },
      getPageHref: [(page: number) => `?${page}`],
    },
  },
  Accordion: {
    parts: false,
    base: { items: [{ id: "a", title: "A", children: "x" }] },
    props: {
      variant: ["plain", "separated", "filled"],
      indicator: ["plus"],
      indicatorPosition: ["start"],
    },
  },
  Alert: {
    parts: false,
    base: { children: "Saved" },
    props: {
      variant: ["outline", "solid", "accent"],
      size: ["sm"],
      banner: [true],
      actionPlacement: { try: ["end"], with: { action: "Undo" } },
    },
  },
  Tile: {
    parts: false,
    base: { children: "Text" },
    props: {
      media: ["Picture"],
      mediaPosition: { try: ["start"], with: { media: "Picture" } },
      selected: [true],
    },
  },
  Text: {
    parts: false,
    base: { children: "Text" },
    props: {
      size: ["xs", "4xl"],
      weight: ["bold"],
      lines: [2],
      tabularNums: [true],
      tone: ["success"],
    },
  },
  Grid: {
    parts: false,
    base: { container: true, children: "x" },
    props: {
      minItemWidth: [160, "10rem"],
      spacing: [2, { xs: 1, md: 3 }],
      rowSpacing: [2, { sm: 2 }],
      columnSpacing: [2, { lg: 2 }],
    },
  },
  Stack: {
    parts: false,
    base: { children: "x" },
    props: { direction: ["row", { sm: "row" }], spacing: [1, { md: 2 }] },
  },
  Dialog: {
    parts: false,
    base: { defaultOpen: true, title: "Hi", children: "x" },
    props: { placement: ["top"], backdrop: ["blur", "clear"], fullScreenBelow: ["sm", "md"] },
  },
  Drawer: {
    parts: false,
    base: { defaultOpen: true, modal: true, title: "Hi", children: "x" },
    props: { floating: [true], backdrop: ["blur", "clear"] },
  },
};

/** What is on the page, without the ids that React counts up. */
function drawn(Component: ComponentType<Props>, props: Props): string {
  const view = render(<Component {...props} />);
  const html = document.body.innerHTML.replace(/_r_\w+?_/g, "");
  view.unmount();
  cleanup();
  return html;
}

const folderOf = (name: string): string =>
  name
    .replace("QRCode", "QrCode")
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .toLowerCase();

function partsOf(name: string): string[] {
  const read = (path: string): string => readFileSync(path, "utf8");
  const folder = folderOf(name);
  const types = read(`src/components/${folder}/${folder}.types.ts`);
  const union = (source: string, type: string): string[] =>
    [...(new RegExp(`type ${type} =([^;]*);`).exec(source)?.[1] ?? "").matchAll(/"([\w-]+)"/g)].map(
      ([, part]) => part ?? ""
    );
  const own = union(types, `${name}Part`);
  if (!types.includes("PickFieldPart")) return own;
  const shared = union(read("src/internal/pick-field.tsx"), "PickFieldPart");
  return name === "CascadeSelect"
    ? [...shared.filter((part) => part !== "chip" && part !== "more"), "column", "option"]
    : shared;
}

describe.each(Object.entries(CASES))(
  "%s",
  (name, { base, props, scenes = [{}], parts: checked, later = [] }) => {
    const Component = (library as unknown as Record<string, ComponentType<Props>>)[name];
    if (Component === undefined) throw new Error(`${name} is not exported`);
    beforeEach(() => {
      vi.spyOn(console, "error").mockImplementation(() => undefined);
      Object.defineProperty(HTMLElement.prototype, "getBoundingClientRect", {
        configurable: true,
        value: () => new DOMRect(200, 200, 100, 40),
      });
    });
    afterEach(() => {
      vi.restoreAllMocks();
      Reflect.deleteProperty(HTMLElement.prototype, "getBoundingClientRect");
    });

    it.each(Object.entries(props))("%s changes what is drawn", (prop, entry) => {
      const { try: values, with: extra = {} } = (Array.isArray(entry) ? { try: entry } : entry) as {
        try: readonly unknown[];
        with?: Props;
      };
      const before = drawn(Component, { ...base, ...extra });
      const seen = new Set([before]);
      for (const value of values) seen.add(drawn(Component, { ...base, ...extra, [prop]: value }));
      expect(seen.size, `${prop} has a value that draws the same as another`).toBe(
        values.length + 1
      );
    });

    it.skipIf(checked === false)("gives every part its class", () => {
      const parts = partsOf(name);
      expect(parts.length).toBeGreaterThan(0);
      const classNames = Object.fromEntries(parts.map((part) => [part, `x-${part}`]));
      const slots = Object.fromEntries(parts.map((part) => [part, { "data-x": part }]));
      const folder = folderOf(name);
      const hasSlots = /slotProps\?:|PickFieldOwnProps/.test(
        readFileSync(`src/components/${folder}/${folder}.types.ts`, "utf8")
      );
      let html = "";
      for (const scene of scenes) {
        html += drawn(Component, {
          ...base,
          ...scene,
          classNames,
          ...(hasSlots && { slotProps: slots }),
        });
      }
      const wanted = parts.filter((part) => !later.includes(part));
      expect(wanted.filter((part) => !new RegExp(`x-${part}[ "]`).test(html))).toEqual([]);
      if (!hasSlots) return;
      expect(wanted.filter((part) => !html.includes(`data-x="${part}"`))).toEqual([]);
    });
  }
);
