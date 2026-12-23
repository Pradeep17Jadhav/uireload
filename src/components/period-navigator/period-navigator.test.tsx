import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PeriodNavigator } from "uireload/components/period-navigator";

const props = { label: "Statement", locale: "en-GB", defaultValue: "2026-03-14" };
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));

describe("PeriodNavigator", () => {
  it("goes to the next and the previous month", async () => {
    const onValueChange = vi.fn();
    render(<PeriodNavigator {...props} onValueChange={onValueChange} />);
    expect(screen.getByRole("group", { name: "Statement" })).toHaveTextContent("March 2026");
    await press("Next month");
    expect(onValueChange).toHaveBeenLastCalledWith("2026-04-01", {
      unit: "month",
      from: "2026-04-01",
      to: "2026-04-30",
    });
    await press("Previous month");
    await press("Previous month");
    expect(screen.getByText("February 2026")).toBeInTheDocument();
  });

  it.each([
    ["day", "2026-03-15", "2026-03-15"],
    ["week", "2026-03-16", "2026-03-22"],
    ["quarter", "2026-04-01", "2026-06-30"],
    ["year", "2027-01-01", "2027-12-31"],
  ] as const)("knows where the next %s starts and ends", async (unit, from, to) => {
    const onValueChange = vi.fn();
    render(<PeriodNavigator {...props} defaultUnit={unit} onValueChange={onValueChange} />);
    await press(`Next ${unit}`);
    expect(onValueChange).toHaveBeenLastCalledWith(from, { unit, from, to });
  });

  it("stops at the first and the last period", () => {
    render(<PeriodNavigator {...props} min="2026-03-05" max="2026-03-20" />);
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Now" })).toBeDisabled();
  });

  it("lets the user choose the length", async () => {
    const onUnitChange = vi.fn();
    render(<PeriodNavigator {...props} units={["month", "year"]} onUnitChange={onUnitChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "Year" }));
    expect(onUnitChange).toHaveBeenCalledWith("year", {
      unit: "year",
      from: "2026-01-01",
      to: "2026-12-31",
    });
    expect(screen.getByText("2026")).toBeInTheDocument();
  });

  it("goes back to the period of today", async () => {
    render(<PeriodNavigator {...props} defaultValue="2020-01-10" />);
    await press("Now");
    expect(screen.queryByText("January 2020")).toBeNull();
    expect(screen.getByRole("button", { name: "Now" })).toBeDisabled();
  });
});
