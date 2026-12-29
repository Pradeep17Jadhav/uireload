/**
 * Keys pressed together with Alt, Control or Command belong to the browser: Alt+Left goes back a page, and
 * Control with `+` makes the page larger. A component that moves with the arrow keys must let them pass.
 */

import type { ReactElement } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  BarChart,
  Calendar,
  CalendarHeatmap,
  HeatmapChart,
  RadioGroup,
  Slider,
  Sparkline,
  TabBar,
} from "uireload";

const group = (): HTMLElement =>
  document.querySelector<HTMLElement>("[tabindex='0'][aria-roledescription]") as HTMLElement;

const cases: [name: string, element: ReactElement, target: () => HTMLElement, key: string][] = [
  [
    "RadioGroup",
    <RadioGroup
      key="r"
      label="Size"
      defaultValue="a"
      options={[
        { value: "a", label: "A" },
        { value: "b", label: "B" },
      ]}
    />,
    () => screen.getByRole("radio", { name: "A" }),
    "ArrowRight",
  ],
  [
    "TabBar",
    <TabBar
      key="t"
      label="Views"
      defaultValue="a"
      items={[
        { value: "a", label: "A" },
        { value: "b", label: "B" },
      ]}
    />,
    () => screen.getByRole("tab", { name: "A" }),
    "ArrowRight",
  ],
  [
    "Slider",
    <Slider key="s" label="Zoom" defaultValue={[50]} />,
    () => screen.getByRole("slider"),
    "+",
  ],
  [
    "Calendar",
    <Calendar key="c" defaultValue="2026-03-10" />,
    () => document.querySelector<HTMLElement>("[data-cursor]") as HTMLElement,
    "ArrowLeft",
  ],
  [
    "Sparkline",
    <Sparkline key="p" label="Sales" interactive values={[1, 2, 3]} />,
    () => document.querySelector<HTMLElement>("[tabindex='0']") as HTMLElement,
    "ArrowLeft",
  ],
  [
    "CalendarHeatmap",
    <CalendarHeatmap key="h" label="Days" days={[{ date: "2026-03-10", value: 1 }]} />,
    group,
    "ArrowLeft",
  ],
  [
    "BarChart",
    <BarChart
      key="b"
      label="Sales"
      labels={["a", "b"]}
      series={[{ label: "x", values: [1, 2] }]}
    />,
    group,
    "ArrowLeft",
  ],
  [
    "HeatmapChart",
    <HeatmapChart key="m" label="Hours" rows={["a"]} columns={["b", "c"]} values={[[1, 2]]} />,
    group,
    "ArrowUp",
  ],
];

describe("keys that belong to the browser", () => {
  it.each(cases)("%s lets them pass", (_, element, target, key) => {
    render(element);
    const node = target();
    node.focus();
    for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
      /* `true` when nothing called `preventDefault`. */
      expect(fireEvent.keyDown(node, { key, [modifier]: true }), modifier).toBe(true);
    }
    /* On its own the key is the component's, or the lines above prove nothing. */
    expect(fireEvent.keyDown(node, { key })).toBe(false);
  });
});
