import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ThemeSwitch } from "uireload/components/theme-switch";

const scheme = () => document.documentElement.getAttribute("data-uir-scheme");
let stored = 0;
/** A key of its own for each test, because choices are kept for the whole page. */
const storageKey = () => `theme-test-${(stored += 1)}`;

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-uir-scheme");
});

describe("ThemeSwitch", () => {
  it("shows the choice and applies a new one to the page", async () => {
    const onValueChange = vi.fn();
    const key = storageKey();
    render(<ThemeSwitch storageKey={key} onValueChange={onValueChange} />);
    expect(screen.getByRole("radiogroup", { name: "Theme" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "System" })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "Dark" }));
    expect(screen.getByRole("radio", { name: "Dark" })).toBeChecked();
    expect(scheme()).toBe("dark");
    expect(localStorage.getItem(key)).toBe("dark");
    await userEvent.click(screen.getByRole("radio", { name: "Dark" }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("dark");
  });

  it("offers the choices it is given, with their names", () => {
    render(
      <ThemeSwitch storageKey={storageKey()} options={["light", "high-contrast"]} showLabels />
    );
    expect(screen.getAllByRole("radio").map((node) => node.textContent)).toEqual([
      "Light",
      "High contrast",
    ]);
  });

  it("puts the choices in a menu", async () => {
    render(<ThemeSwitch storageKey={storageKey()} appearance="menu" />);
    const button = screen.getByRole("button", { name: "Theme: System" });
    await userEvent.click(button);
    expect(await screen.findByRole("menuitemradio", { name: "System" })).toBeChecked();
    await userEvent.click(screen.getByRole("menuitemradio", { name: "Light" }));
    expect(scheme()).toBe("light");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(button).toHaveAccessibleName("Theme: Light");
  });

  it("goes between light and dark, and says which comes next", async () => {
    render(<ThemeSwitch storageKey={storageKey()} appearance="toggle" />);
    await userEvent.click(screen.getByRole("button", { name: "Switch to dark" }));
    expect(scheme()).toBe("dark");
    await userEvent.click(screen.getByRole("button", { name: "Switch to light" }));
    expect(scheme()).toBe("light");
  });
});
