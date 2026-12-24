import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Countdown } from "uireload/components/countdown";
import { neededUnits, splitTime } from "./split-time";

const NOW = new Date("2026-01-01T00:00:00Z");
beforeEach(() => vi.useFakeTimers({ now: NOW }));
afterEach(() => vi.useRealTimers());
const pass = (seconds: number) =>
  act(() => {
    vi.advanceTimersByTime(seconds * 1000);
  });
const drawn = () => document.querySelector(".uir-countdown__time")?.textContent;
const inSeconds = (seconds: number) => new Date(NOW.getTime() + seconds * 1000);

describe("Countdown", () => {
  it("counts down to a moment, and says so once", () => {
    const onFinish = vi.fn();
    render(<Countdown to={inSeconds(65)} onFinish={onFinish} finishedContent="Over" />);
    expect(drawn()).toBe("1:05");
    expect(screen.getByRole("timer")).toHaveTextContent("1 minute 5 seconds");
    pass(6);
    expect(drawn()).toBe("0:59");
    pass(59);
    expect(screen.getByText("Over", { selector: ".uir-countdown__finished" })).toBeInTheDocument();
    pass(5);
    expect(onFinish).toHaveBeenCalledOnce();
  });

  it("does not report a moment that had passed before", () => {
    const onFinish = vi.fn();
    render(<Countdown to={inSeconds(-5)} onFinish={onFinish} />);
    pass(3);
    expect(drawn()).toBe("0:00");
    expect(onFinish).not.toHaveBeenCalled();
  });

  it("counts a length of time, and stands still while it is paused", () => {
    const { rerender } = render(<Countdown seconds={10} />);
    pass(3);
    expect(drawn()).toBe("0:07");
    rerender(<Countdown seconds={10} paused />);
    pass(10);
    expect(drawn()).toBe("0:07");
    rerender(<Countdown seconds={10} />);
    pass(2);
    expect(drawn()).toBe("0:05");
  });

  it("counts up", () => {
    render(<Countdown direction="up" to={inSeconds(-3600)} />);
    pass(1);
    expect(drawn()).toBe("1:00:01");
  });

  it("names the units, in the language it is given", () => {
    render(<Countdown variant="words" seconds={3661} locale="de" />);
    expect(drawn()).toBe("1Stunde1Minute1Sekunde");
  });

  it("shows the units it is asked for, turns urgent, and is named by its label", () => {
    const { container } = render(
      <Countdown label="Ends in" seconds={90} units={["seconds"]} urgentBelow={60} />
    );
    expect(drawn()).toBe("90");
    expect(screen.getByRole("timer", { name: "Ends in" })).toBeInTheDocument();
    expect(container.firstElementChild).not.toHaveAttribute("data-urgent");
    pass(30);
    expect(container.firstElementChild).toHaveAttribute("data-urgent");
    expect(container.firstElementChild).toHaveAttribute("data-tone", "danger");
  });

  it("splits a time", () => {
    expect(neededUnits(5)).toEqual(["minutes", "seconds"]);
    expect(neededUnits(90000)).toEqual(["days", "hours", "minutes", "seconds"]);
    expect(splitTime(90061, ["hours", "minutes"])).toEqual([
      { unit: "hours", amount: 25 },
      { unit: "minutes", amount: 1 },
    ]);
  });
});

describe("Countdown: another time", () => {
  it("measures the ring from the new time", () => {
    const { rerender } = render(<Countdown variant="ring" seconds={10} paused />);
    const ring = () => document.querySelector("[role=progressbar]");
    expect(ring()).toHaveAttribute("aria-valuemax", "10");
    rerender(<Countdown variant="ring" seconds={60} paused />);
    expect(ring()).toHaveAttribute("aria-valuemax", "60");
    expect(ring()).toHaveAttribute("aria-valuenow", "60");
  });

  it("drops the units that only the time before needed", () => {
    const { rerender } = render(<Countdown seconds={7200} paused />);
    expect(document.querySelectorAll("[data-unit]")).toHaveLength(3);
    rerender(<Countdown seconds={60} paused />);
    expect(document.querySelectorAll("[data-unit]")).toHaveLength(2);
  });
});
