import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { DateRangeField } from "uireload/components/date-range-field";

const VALUE = { start: "2026-03-09", end: "2026-03-20" };
const start = () => screen.getByRole("textbox", { name: "Start date" });
const end = () => screen.getByRole("textbox", { name: "End date" });
const open = () => userEvent.click(screen.getByRole("button", { name: "Choose dates" }));
/** A day of March 2026, by its number. */
const day = (number: number) => {
  const month = within(screen.getByRole("dialog")).getAllByRole("grid")[0] as HTMLElement;
  return within(month)
    .getAllByRole("button")
    .find((button) => button.textContent === String(number)) as HTMLElement;
};

describe("DateRangeField", () => {
  it("shows both dates in the format", () => {
    render(<DateRangeField label="Period" defaultValue={VALUE} format="DD/MM/YYYY" />);
    expect(screen.getByRole("group", { name: "Period" })).toBeInTheDocument();
    expect(start()).toHaveValue("09/03/2026");
    expect(end()).toHaveValue("20/03/2026");
  });

  it("reports a typed range only when it is whole", async () => {
    const onValueChange = vi.fn();
    render(<DateRangeField label="Period" format="DD/MM/YYYY" onValueChange={onValueChange} />);
    await userEvent.type(start(), "09/03/2026");
    await userEvent.tab();
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.type(end(), "20/03/2026");
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(VALUE);
  });

  it("explains a range the wrong way round and does not report it", async () => {
    const onValueChange = vi.fn();
    render(<DateRangeField label="Period" format="DD/MM/YYYY" onValueChange={onValueChange} />);
    await userEvent.type(start(), "20/03/2026");
    await userEvent.type(end(), "09/03/2026");
    await userEvent.tab();
    expect(screen.getByText("The end date is before the start date")).toBeInTheDocument();
    expect(end()).toBeInvalid();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("picks a range from the calendar, in either order, and closes", async () => {
    const onValueChange = vi.fn();
    render(<DateRangeField label="Period" defaultValue={VALUE} onValueChange={onValueChange} />);
    await open();
    await userEvent.click(day(18));
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(day(11));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith({
      start: "2026-03-11",
      end: "2026-03-18",
    });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("throws away half a choice when it is closed", async () => {
    render(<DateRangeField label="Period" defaultValue={VALUE} format="DD/MM/YYYY" />);
    await open();
    await userEvent.click(day(18));
    await userEvent.keyboard("{Escape}");
    expect(start()).toHaveValue("09/03/2026");
    expect(end()).toHaveValue("20/03/2026");
  });

  it("holds the choice for the Apply button", async () => {
    const onValueChange = vi.fn();
    render(
      <DateRangeField
        label="Period"
        defaultValue={VALUE}
        months={1}
        requireApply
        onValueChange={onValueChange}
      />
    );
    await open();
    await userEvent.click(day(11));
    await userEvent.click(day(18));
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(onValueChange).toHaveBeenCalledWith({ start: "2026-03-11", end: "2026-03-18" });
  });

  it("takes a preset, worked out when it is pressed", async () => {
    const onValueChange = vi.fn();
    const range = vi.fn(() => ({ start: "2026-01-01", end: "2026-03-31" }));
    render(
      <DateRangeField
        label="Period"
        presets={[{ label: "First quarter", range }]}
        onValueChange={onValueChange}
      />
    );
    await open();
    await userEvent.click(screen.getByRole("button", { name: "First quarter" }));
    expect(onValueChange).toHaveBeenCalledWith({ start: "2026-01-01", end: "2026-03-31" });
  });

  it("does not let the length limit be broken", async () => {
    render(<DateRangeField label="Leave" defaultValue={VALUE} maxDays={3} />);
    expect(screen.getByText("Choose at most 3 days")).toBeInTheDocument();
    await open();
    await userEvent.click(day(10));
    expect(day(12)).not.toHaveAttribute("aria-disabled", "true");
    expect(day(13)).toHaveAttribute("aria-disabled", "true");
  });

  it("clears to null and submits ISO dates", async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <form>
        <DateRangeField
          label="Period"
          defaultValue={VALUE}
          startName="from"
          endName="to"
          onValueChange={onValueChange}
        />
      </form>
    );
    const data = () => new FormData(container.querySelector("form") as HTMLFormElement);
    expect([data().get("from"), data().get("to")]).toEqual(["2026-03-09", "2026-03-20"]);
    await userEvent.click(screen.getByRole("button", { name: "Clear dates" }));
    expect(onValueChange).toHaveBeenCalledWith(null);
    expect(data().get("from")).toBe("");
  });
});

describe("DateRangeField: limits", () => {
  it("allows every day of the last month when max is a month", async () => {
    const onValueChange = vi.fn();
    render(
      <DateRangeField
        label="Period"
        format="DD/MM/YYYY"
        max="2026-03"
        onValueChange={onValueChange}
      />
    );
    await userEvent.type(start(), "09/03/2026");
    await userEvent.type(end(), "20/03/2026");
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(VALUE);
  });
});

describe("DateRangeField: an input method", () => {
  it("does not commit on the Enter that accepts composed text", async () => {
    render(<DateRangeField label="Period" format="DD/MM/YYYY" />);
    await userEvent.type(start(), "99/99/2026");
    fireEvent.keyDown(start(), { key: "Enter", isComposing: true });
    expect(start()).not.toHaveAttribute("aria-invalid", "true");
    fireEvent.keyDown(start(), { key: "Enter" });
    expect(start()).toHaveAttribute("aria-invalid", "true");
  });
});

describe("DateRangeField with a saved preset", () => {
  const presets = [
    { id: "march", label: "March", range: () => ({ start: "2026-03-01", end: "2026-03-31" }) },
    { label: "April", range: { start: "2026-04-01", end: "2026-04-30" } },
  ];

  it("starts with it, and says which one is chosen", async () => {
    const onPresetChange = vi.fn();
    const { container } = render(
      <DateRangeField
        label="Period"
        locale="en-GB"
        presets={presets}
        defaultPreset="march"
        presetName="period"
        showPreset
        onPresetChange={onPresetChange}
      />
    );
    const submitted = () => container.querySelector<HTMLInputElement>("input[name=period]")?.value;
    expect(submitted()).toBe("march");
    expect(container.querySelector(".uir-date-range-field__chosen")).toHaveTextContent("March");
    await userEvent.click(screen.getAllByRole("button").at(-1) as HTMLElement);
    await userEvent.click(await screen.findByRole("button", { name: "April" }));
    expect(onPresetChange).toHaveBeenLastCalledWith("April");
    expect(submitted()).toBe("April");
  });
});

describe("DateRangeField: nights", () => {
  const stay = {
    label: "Stay",
    rangeUnit: "nights",
    defaultValue: { start: "2026-03-06", end: "2026-03-10" },
    locale: "en-GB",
  } as const;
  const day = (name: RegExp) => screen.getByRole("button", { name });

  it("counts nights, writes them, and gives the dates to the footer", async () => {
    render(
      <DateRangeField
        {...stay}
        months={1}
        showLength
        footer={(range) => (range === null ? "Choose dates" : `${range.start} to ${range.end}`)}
      />
    );
    await userEvent.click(screen.getByRole("button", { name: "Choose dates" }));
    expect(screen.getByText("4 nights")).toBeInTheDocument();
    expect(screen.getByText("2026-03-06 to 2026-03-10")).toBeInTheDocument();
    await userEvent.click(day(/ 11 March/));
    await userEvent.hover(day(/ 12 March/));
    expect(screen.getByText("1 night")).toBeInTheDocument();
  });

  it("lets people leave on a taken day, and not stay over it", async () => {
    const onValueChange = vi.fn();
    render(
      <DateRangeField
        {...stay}
        months={1}
        minDays={2}
        shouldDisableDate={(date) => date === "2026-03-14"}
        onValueChange={onValueChange}
      />
    );
    await userEvent.click(screen.getByRole("button", { name: "Choose dates" }));
    await userEvent.click(day(/ 11 March/));
    expect(day(/ 12 March/)).toHaveAttribute("aria-disabled", "true");
    expect(day(/ 15 March/)).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(day(/ 14 March/));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith({
      start: "2026-03-11",
      end: "2026-03-14",
    });
  });

  it("says how many nights are missing", () => {
    render(<DateRangeField {...stay} minDays={5} />);
    expect(screen.getByText("Choose at least 5 nights")).toBeInTheDocument();
  });
});

describe("DateRangeField: onInvalidChange", () => {
  it("tells of text that is no date once it is left, and of the end of it", async () => {
    const onInvalidChange = vi.fn();
    render(<DateRangeField label="Period" onInvalidChange={onInvalidChange} />);
    await userEvent.type(start(), "31/02/2026");
    expect(onInvalidChange).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(onInvalidChange).toHaveBeenCalledExactlyOnceWith(true, { start: "31/02/2026", end: "" });

    await userEvent.clear(start());
    expect(onInvalidChange).toHaveBeenCalledTimes(2);
    expect(onInvalidChange).toHaveBeenLastCalledWith(false, { start: "", end: "" });
  });

  it("tells of two dates that are no range, and of a preset that replaces them", async () => {
    const onInvalidChange = vi.fn();
    render(
      <DateRangeField
        label="Period"
        presets={[{ label: "March", range: VALUE }]}
        onInvalidChange={onInvalidChange}
      />
    );
    await userEvent.type(start(), "20/03/2026");
    await userEvent.type(end(), "09/03/2026");
    expect(onInvalidChange).toHaveBeenCalledExactlyOnceWith(true, {
      start: "20/03/2026",
      end: "09/03/2026",
    });
    await open();
    await userEvent.click(screen.getByRole("button", { name: "March" }));
    expect(onInvalidChange).toHaveBeenCalledTimes(2);
    expect(onInvalidChange).toHaveBeenLastCalledWith(false, {
      start: "09/03/2026",
      end: "20/03/2026",
    });
  });

  it("says nothing while the dates can be used", async () => {
    const onInvalidChange = vi.fn();
    render(<DateRangeField label="Period" onInvalidChange={onInvalidChange} />);
    await userEvent.type(start(), "09/03/2026");
    await userEvent.type(end(), "20/03/2026");
    await userEvent.tab();
    expect(onInvalidChange).not.toHaveBeenCalled();
  });
});
