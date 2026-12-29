import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NumberField } from "uireload/components/number-field";
import { decimalsOf } from "../../internal";
import { clampNumber, parseNumber, roundTo, snap } from "./number";

afterEach(() => vi.useRealTimers());

const field = () => screen.getByRole("spinbutton");

describe("number helpers", () => {
  it.each([
    ["1,234.5", "en", undefined, 1234.5],
    ["1.234,5", "de", undefined, 1234.5],
    ["₹12,50,000", "en-IN", { style: "currency", currency: "INR" }, 1250000],
    ["15%", "en", { style: "percent" }, 0.15],
    ["-3", "en", undefined, -3],
    ["abc", "en", undefined, null],
  ] as const)("reads %s in %s", (text, locale, format, value) => {
    expect(parseNumber(text, locale, format)).toBe(value);
  });

  it("does decimal arithmetic without drift", () => {
    expect(decimalsOf(0.25)).toBe(2);
    expect(decimalsOf(1e-7)).toBe(7);
    expect(roundTo(0.1 + 0.2, 1)).toBe(0.3);
    expect(snap(7, 5, 0)).toBe(5);
    expect(clampNumber(12, 0, 10)).toBe(10);
  });
});

describe("NumberField", () => {
  it("steps with the keyboard and stops at the limits", async () => {
    const onValueChange = vi.fn();
    render(
      <NumberField label="Seats" defaultValue={8} min={0} max={12} onValueChange={onValueChange} />
    );
    await userEvent.click(field());
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith(9);
    await userEvent.keyboard("{PageUp}");
    expect(onValueChange).toHaveBeenLastCalledWith(12);
    await userEvent.keyboard("{Home}");
    expect(onValueChange).toHaveBeenLastCalledWith(0);
    expect(field()).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByRole("button", { name: "Decrease" })).toBeDisabled();
  });

  it("does not drift with a decimal step", async () => {
    render(<NumberField aria-label="Rate" defaultValue={0} step={0.1} locale="en" />);
    await userEvent.click(field());
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
    expect(field()).toHaveValue("0.3");
  });

  it("repeats while a button is held", () => {
    vi.useFakeTimers();
    render(<NumberField aria-label="Seats" defaultValue={0} />);
    const up = screen.getByRole("button", { name: "Increase" });
    /* jsdom drops `button` from a pointer event. */
    fireEvent(up, new MouseEvent("pointerdown", { bubbles: true, button: 0 }));
    expect(field()).toHaveValue("1");
    act(() => void vi.advanceTimersByTime(600));
    fireEvent.pointerUp(up);
    const reached = Number((field() as HTMLInputElement).value);
    expect(reached).toBeGreaterThan(2);
    act(() => void vi.advanceTimersByTime(600));
    expect(field()).toHaveValue(String(reached));
  });

  it("writes the format, and shows a plain number while in use", async () => {
    const format = { style: "currency", currency: "INR", maximumFractionDigits: 0 } as const;
    render(
      <NumberField aria-label="Budget" defaultValue={1250000} locale="en-IN" format={format} />
    );
    expect(field()).toHaveValue("₹12,50,000");
    await userEvent.click(field());
    expect(field()).toHaveValue("1250000");
    await userEvent.clear(field());
    await userEvent.type(field(), "2,000");
    await userEvent.tab();
    expect(field()).toHaveValue("₹2,000");
  });

  it("brings a typed number into range on leaving", async () => {
    const onValueChange = vi.fn();
    render(<NumberField aria-label="Seats" max={10} onValueChange={onValueChange} />);
    await userEvent.type(field(), "45");
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(10);
  });

  it("says what is wrong when it does not clamp or cannot read the text", async () => {
    render(<NumberField aria-label="Seats" max={10} clamp={false} />);
    await userEvent.type(field(), "45");
    await userEvent.tab();
    expect(field()).toBeInvalid();
    expect(screen.getByText("Enter 10 or less")).toBeInTheDocument();
    await userEvent.clear(field());
    await userEvent.type(field(), "many");
    await userEvent.tab();
    expect(field()).toHaveAccessibleDescription("Enter a number");
  });

  it("follows its value and reports an empty field as null", async () => {
    function Controlled() {
      const [value, setValue] = useState<number | null>(3);
      return (
        <>
          <NumberField aria-label="Seats" value={value} onValueChange={setValue} />
          <output>{String(value)}</output>
          <button onClick={() => setValue(7)}>seven</button>
        </>
      );
    }
    render(<Controlled />);
    await userEvent.clear(field());
    expect(screen.getByText("null")).toBeInTheDocument();
    await userEvent.click(screen.getByText("seven"));
    expect(field()).toHaveValue("7");
  });

  it("submits the number and not its text", () => {
    const { container } = render(
      <form>
        <NumberField aria-label="Budget" name="budget" defaultValue={1500} locale="en" />
      </form>
    );
    const form = container.querySelector("form") as HTMLFormElement;
    expect(new FormData(form).get("budget")).toBe("1500");
  });

  it("does nothing when it is read only", async () => {
    render(<NumberField aria-label="Seats" defaultValue={3} readOnly />);
    await userEvent.click(field());
    await userEvent.keyboard("{ArrowUp}");
    expect(field()).toHaveValue("3");
    expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
  });
});

describe("NumberField: a button that reaches its limit while held", () => {
  afterEach(() => void vi.useRealTimers());

  it("stops when the pointer is let go anywhere", () => {
    vi.useFakeTimers();
    const onValueChange = vi.fn();
    render(<NumberField label="Guests" defaultValue={1} onValueChange={onValueChange} />);
    const plus = screen.getByRole("button", { name: /increase|increment/i });
    /* jsdom drops `button` from a pointer event. */
    fireEvent(plus, new MouseEvent("pointerdown", { bubbles: true, button: 0 }));
    fireEvent.pointerUp(window);
    act(() => void vi.advanceTimersByTime(3000));
    expect(onValueChange).toHaveBeenCalledTimes(1);

    // The press is over, so a click from assistive technology counts again.
    fireEvent.click(plus);
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });
});

describe("NumberField: an input method", () => {
  it("does not commit on the Enter that accepts composed text", async () => {
    const onValueChange = vi.fn();
    render(<NumberField label="Guests" onValueChange={onValueChange} />);
    const input = screen.getByRole("spinbutton", { name: "Guests" });
    await userEvent.type(input, "3");
    onValueChange.mockClear();
    fireEvent.keyDown(input, { key: "ArrowUp", isComposing: true });
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
