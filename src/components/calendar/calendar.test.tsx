import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Calendar } from "uireload/components/calendar";

/** A day button by its full name, e.g. `day("7 March 2026")`. */
function day(name: string) {
  return screen.getByRole("button", { name: new RegExp(`^\\w+, ${name}$`) });
}

describe("Calendar", () => {
  it("renders the value's month as a labelled grid with weekday headers", () => {
    render(<Calendar defaultValue="2026-03-07" locale="en-GB" weekStartsOn={1} />);
    const grid = screen.getByRole("grid");
    expect(grid).toHaveAccessibleName(/March 2026/);
    const headers = screen.getAllByRole("columnheader");
    expect(headers).toHaveLength(7);
    expect(headers[0]).toHaveAttribute("abbr", "Monday");
    expect(day("7 March 2026")).toHaveAttribute("tabindex", "0");
    expect(day("7 March 2026").closest("td")).toHaveAttribute("aria-selected", "true");
  });

  it("picks a day and reports ISO", async () => {
    const onChange = vi.fn();
    render(<Calendar defaultValue="2026-03-07" locale="en-GB" onValueChange={onChange} />);
    await userEvent.click(day("12 March 2026"));
    expect(onChange).toHaveBeenCalledWith("2026-03-12");
  });

  it("moves by keyboard: arrows, Page keys, Home/End, then selects", async () => {
    const onChange = vi.fn();
    render(
      <Calendar
        defaultValue="2026-03-07"
        locale="en-GB"
        weekStartsOn={1}
        onValueChange={onChange}
        autoFocus
      />
    );
    expect(day("7 March 2026")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(day("8 March 2026")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(day("15 March 2026")).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(day("9 March 2026")).toHaveFocus();
    await userEvent.keyboard("{End}");
    expect(day("15 March 2026")).toHaveFocus();
    await userEvent.keyboard("{PageDown}");
    expect(day("15 April 2026")).toHaveFocus();
    await userEvent.keyboard("{Shift>}{PageUp}{/Shift}");
    expect(day("15 April 2025")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("2025-04-15");
  });

  it("respects min, max and disabled days", async () => {
    const onChange = vi.fn();
    render(
      <Calendar
        defaultValue="2026-03-10"
        min="2026-03-05"
        max="2026-03-20"
        shouldDisableDate={(iso) => iso === "2026-03-12"}
        locale="en-GB"
        onValueChange={onChange}
      />
    );
    expect(day("4 March 2026")).toHaveAttribute("aria-disabled", "true");
    expect(day("12 March 2026")).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(day("4 March 2026"));
    await userEvent.click(day("12 March 2026"));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
  });

  it("navigates months with the header buttons", async () => {
    render(<Calendar defaultValue="2026-01-15" locale="en-GB" />);
    await userEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByRole("grid")).toHaveAccessibleName(/December 2025/);
    await userEvent.click(screen.getByRole("button", { name: "Next month" }));
    await userEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("grid")).toHaveAccessibleName(/February 2026/);
  });

  it("switches to years, then months, then days", async () => {
    render(<Calendar defaultValue="2026-03-07" locale="en-GB" />);
    await userEvent.click(screen.getByRole("button", { name: /March 2026, Choose year/ }));
    await userEvent.click(screen.getByRole("button", { name: "2024" }));
    await userEvent.click(screen.getByRole("button", { name: "June 2024" }));
    expect(screen.getByRole("grid")).toHaveAccessibleName(/June 2024/);
  });

  it("picks months at month granularity", async () => {
    const onChange = vi.fn();
    render(
      <Calendar
        granularity="month"
        defaultValue="2026-03"
        locale="en-GB"
        onValueChange={onChange}
      />
    );
    expect(screen.getByRole("button", { name: "March 2026" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await userEvent.click(screen.getByRole("button", { name: "July 2026" }));
    expect(onChange).toHaveBeenCalledWith("2026-07");
  });

  it("moves through months and years by keyboard", async () => {
    render(<Calendar granularity="month" defaultValue="2026-03" locale="en-GB" autoFocus />);
    expect(screen.getByRole("button", { name: "March 2026" })).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "June 2026" })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("button", { name: "May 2026" })).toHaveFocus();
    act(() => screen.getByRole("button", { name: /2026, Choose year/ }).click());
    screen.getByRole("button", { name: "2026" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "2027" })).toHaveFocus();
  });

  it("hides outside days when asked", () => {
    const { container } = render(
      <Calendar defaultValue="2026-03-07" locale="en-GB" weekStartsOn={1} showOutsideDays={false} />
    );
    expect(container.querySelector("[data-outside]")).toBeNull();
  });
});

describe("Calendar with more than one day", () => {
  const day = (name: RegExp) => screen.getByRole("button", { name });
  const start = { defaultValue: "2026-03-07", locale: "en-GB" } as const;

  it("chooses several days, takes one away again, and stops at the most", async () => {
    const onDatesChange = vi.fn();
    render(
      <Calendar
        {...start}
        defaultValue={undefined}
        selectionMode="multiple"
        defaultDates={["2026-03-12"]}
        maxDates={2}
        onDatesChange={onDatesChange}
      />
    );
    expect(day(/\b12 March/).closest("td")).toHaveAttribute("aria-selected", "true");
    await userEvent.click(day(/\b3 March/));
    expect(onDatesChange).toHaveBeenLastCalledWith(["2026-03-03", "2026-03-12"]);
    await userEvent.click(day(/\b20 March/));
    expect(onDatesChange).toHaveBeenCalledTimes(1);
    await userEvent.click(day(/\b12 March/));
    expect(onDatesChange).toHaveBeenLastCalledWith(["2026-03-03"]);
  });

  it("chooses a period with two presses, in either order", async () => {
    const onRangeChange = vi.fn();
    render(
      <Calendar
        locale="en-GB"
        selectionMode="range"
        defaultRange={{ start: "2026-03-01", end: "2026-03-02" }}
        onRangeChange={onRangeChange}
      />
    );
    await userEvent.click(day(/\b20 March/));
    expect(onRangeChange).not.toHaveBeenCalled();
    await userEvent.click(day(/\b10 March/));
    expect(onRangeChange).toHaveBeenCalledExactlyOnceWith({
      start: "2026-03-10",
      end: "2026-03-20",
    });
  });

  it("marks days, says what the marks mean, and says it with the day", () => {
    const { rerender } = render(
      <Calendar
        {...start}
        marks={[
          { label: "Holiday", look: "fill", dates: ["2026-03-04"] },
          { label: "Bills due", dates: [{ date: "2026-03-10", note: "Rent" }] },
          { label: "Weekend", look: "ring", dates: (date) => date === "2026-03-14" },
        ]}
      />
    );
    expect(day(/\b4 March.*Holiday/)).toBeInTheDocument();
    expect(day(/\b10 March.*Rent/)).toBeInTheDocument();
    expect(day(/\b14 March.*Weekend/)).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "What the marks mean" })).toHaveTextContent(
      "HolidayBills dueWeekend"
    );
    rerender(
      <Calendar
        {...start}
        showLegend={false}
        marks={[{ label: "Holiday", dates: ["2026-03-04"] }]}
      />
    );
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("draws something in each day, and after each week", () => {
    const renderWeek = vi.fn(({ start, end }: { start: string; end: string }) => `${start} ${end}`);
    render(
      <Calendar
        layout="board"
        locale="en-GB"
        weekStartsOn={1}
        defaultValue="2026-03-07"
        renderDay={(date) => (date === "2026-03-10" ? "€20" : null)}
        renderWeek={renderWeek}
        weekLabel="Total"
      />
    );
    expect(day(/, 10 March 2026/)).toHaveAccessibleDescription("€20");
    expect(day(/, 11 March 2026/)).not.toHaveAccessibleDescription();
    expect(screen.getByRole("columnheader", { name: "Total" })).toBeInTheDocument();
    expect(screen.getByText("2026-03-09 2026-03-15")).toBeInTheDocument();
  });

  it("says when another month comes into view", async () => {
    const onMonthChange = vi.fn();
    render(<Calendar locale="en-GB" defaultValue="2026-03-07" onMonthChange={onMonthChange} />);
    expect(onMonthChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: /next month/i }));
    expect(onMonthChange).toHaveBeenCalledExactlyOnceWith("2026-04-01");
  });
});

describe("Calendar: a stay", () => {
  const day = (name: RegExp) => screen.getByRole("button", { name });

  it("ends on a taken day with nights, but not beyond it", async () => {
    const onRangeChange = vi.fn();
    render(
      <Calendar
        selectionMode="range"
        rangeUnit="nights"
        minDays={2}
        allowDisabledInside={false}
        defaultRange={{ start: "2026-03-01", end: "2026-03-03" }}
        shouldDisableDate={(date) => date === "2026-03-14"}
        onRangeChange={onRangeChange}
        locale="en-GB"
      />
    );
    expect(day(/ 14 March/)).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(day(/ 11 March/));
    expect(day(/ 12 March/)).toHaveAttribute("aria-disabled", "true");
    expect(day(/ 13 March/)).not.toHaveAttribute("aria-disabled");
    expect(day(/ 14 March/)).not.toHaveAttribute("aria-disabled");
    expect(day(/ 15 March/)).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(day(/ 14 March/));
    expect(onRangeChange).toHaveBeenCalledExactlyOnceWith({
      start: "2026-03-11",
      end: "2026-03-14",
    });
  });

  it("numbers the weeks as ISO 8601 does, also around the new year", () => {
    const numbers = () =>
      screen.getAllByRole("rowheader").map((node) => Number(/\d+/.exec(node.textContent)?.[0]));
    const { unmount } = render(
      <Calendar showWeekNumbers weekStartsOn={1} defaultValue="2027-01-10" />
    );
    expect(numbers()).toEqual([53, 1, 2, 3, 4]);
    unmount();
    render(<Calendar showWeekNumbers weekStartsOn={1} defaultValue="2026-12-10" />);
    expect(numbers()).toEqual([49, 50, 51, 52, 53]);
  });

  it("goes back to today without choosing it", async () => {
    const onValueChange = vi.fn();
    render(<Calendar showToday defaultValue="2020-01-10" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(document.querySelector("[aria-current=date]")).toHaveFocus();
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("Calendar: strength of a mark", () => {
  it("gives a filled day the share of its tone, within limits", () => {
    render(
      <Calendar
        defaultValue="2026-03-20"
        marks={[
          {
            label: "Profit",
            look: "fill",
            dates: [
              { date: "2026-03-02", strength: 0 },
              { date: "2026-03-03", strength: 4 },
              "2026-03-04",
            ],
          },
        ]}
      />
    );
    const strength = (day: string): string =>
      screen
        .getByRole("button", { name: new RegExp(`\\b${day}\\b.*Profit`) })
        .style.getPropertyValue("--uir-calendar-day-strength");
    expect([strength("2"), strength("3"), strength("4")]).toEqual(["10%", "55%", ""]);
  });
});

describe("Calendar: PageUp and PageDown among months and years", () => {
  it("goes to the next page of years, and to the same month of another year", async () => {
    render(<Calendar defaultValue="2026-03-20" />);
    await userEvent.click(screen.getByText("March 2026"));
    screen.getByRole("button", { name: "2026" }).focus();
    await userEvent.keyboard("{PageDown}");
    expect(screen.getByRole("button", { name: "2038" })).toHaveFocus();
    await userEvent.keyboard("{PageUp}{Enter}");
    screen.getByRole("button", { name: "March 2026" }).focus();
    await userEvent.keyboard("{PageDown}");
    expect(screen.getByRole("button", { name: "March 2027" })).toHaveFocus();
    await userEvent.keyboard("{PageUp}{PageUp}");
    expect(screen.getByRole("button", { name: "March 2025" })).toHaveFocus();
  });

  it("marks the new day in a calendar that stays open past midnight", () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 2, 20, 23, 59) });
    try {
      const { rerender } = render(<Calendar defaultValue="2026-03-02" />);
      const marked = () => document.querySelector("[aria-current=date]")?.textContent;
      expect(marked()).toBe("20");
      vi.setSystemTime(new Date(2026, 2, 21, 0, 1));
      rerender(<Calendar defaultValue="2026-03-02" />);
      expect(marked()).toBe("21");
    } finally {
      vi.useRealTimers();
    }
  });
});
