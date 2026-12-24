import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CalendarHeatmap } from "uireload/components/calendar-heatmap";

const DAYS = [
  { date: "2026-03-02", value: 2 },
  { date: "2026-03-04", value: 8, label: "3 sales" },
];
const props = {
  label: "Sales",
  days: DAYS,
  from: "2026-03-01",
  to: "2026-03-14",
  locale: "en-GB",
};
const squares = (container: HTMLElement) => container.querySelectorAll("[data-day]");

describe("CalendarHeatmap", () => {
  it("draws every day from the first to the last", () => {
    const { container } = render(<CalendarHeatmap {...props} />);
    expect(squares(container)).toHaveLength(14);
    expect(screen.getByRole("group", { name: /^Sales: Days with a value: 2/ })).toBeInTheDocument();
  });

  it("is stronger where there is more", () => {
    const { container } = render(<CalendarHeatmap {...props} />);
    const level = (day: number) =>
      Number(container.querySelector(`[data-day="${day}"]`)?.getAttribute("data-level") ?? 0);
    expect(level(3)).toBe(4);
    expect(level(1)).toBe(1);
    expect(level(2)).toBe(0);
  });

  it("moves through the days with the arrow keys, and says each one", async () => {
    const user = userEvent.setup();
    const { container } = render(<CalendarHeatmap {...props} />);
    await user.tab();
    await user.keyboard("{Home}{ArrowDown}");
    const active = container.querySelector("[data-active]");
    expect(active).toHaveAttribute("data-day", "1");
    expect(screen.getAllByText(/2 March 2026/)).not.toHaveLength(0);
    await user.keyboard("{ArrowRight}");
    expect(container.querySelector("[data-active]")).toHaveAttribute("data-day", "8");
  });

  it("calls `onDayClick` with the day, from the pointer and from the keyboard", async () => {
    const user = userEvent.setup();
    const onDayClick = vi.fn();
    const { container } = render(<CalendarHeatmap {...props} onDayClick={onDayClick} />);
    await user.click(container.querySelector('[data-day="3"]')!);
    expect(onDayClick).toHaveBeenLastCalledWith("2026-03-04", DAYS[1]);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onDayClick).toHaveBeenLastCalledWith("2026-03-05", null);
  });
});

describe("CalendarHeatmap: no days", () => {
  it("goes nowhere when the range is empty", () => {
    render(<CalendarHeatmap label="Visits" days={[]} from="2026-02-01" to="2026-01-01" />);
    fireEvent.keyDown(screen.getByRole("group"), { key: "Home" });
    expect(document.querySelector(".uir-calendar-heatmap__tooltip")).toBeNull();
  });
});
