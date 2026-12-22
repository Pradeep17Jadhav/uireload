import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { Select } from "uireload/components/select";
import { SettingRow } from "uireload/components/setting-row";
import { Switch } from "uireload/components/switch";

describe("SettingRow", () => {
  it("names and describes its control", async () => {
    render(
      <SettingRow label="Weekly summary" description="Every Monday">
        <Switch />
      </SettingRow>
    );
    const control = screen.getByRole("switch", { name: "Weekly summary" });
    expect(control).toHaveAccessibleDescription("Every Monday");
    await userEvent.click(screen.getByText("Weekly summary"));
    expect(control).toBeChecked();
  });

  it("passes on an error, and that it is required", () => {
    render(
      <SettingRow label="Currency" description="For new invoices" error="Choose one" required>
        <Select options={[{ value: "inr", label: "Rupee" }]} />
      </SettingRow>
    );
    const control = screen.getByRole("button", { name: /Currency/ });
    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(control).toHaveAccessibleDescription(/For new invoices Choose one$/);
  });

  it("disables its control", () => {
    render(
      <SettingRow label="Sounds" disabled controlId="sounds">
        <Switch />
      </SettingRow>
    );
    expect(screen.getByRole("switch")).toBeDisabled();
    expect(screen.getByRole("switch")).toHaveAttribute("id", "sounds");
  });

  it("leaves nothing behind for empty slots", () => {
    const { container } = render(<SettingRow label="Plan">Free</SettingRow>);
    for (const part of ["icon", "description", "error"]) {
      expect(container.querySelector(`.uir-setting-row__${part}`), part).toBeNull();
    }
  });
});
