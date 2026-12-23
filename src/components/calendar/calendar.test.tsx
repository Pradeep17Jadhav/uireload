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
