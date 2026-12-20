import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { FormField, HelperText, Label } from "uireload/components/form-field";
import { Select } from "uireload/components/select";
import { Textbox } from "uireload/components/textbox";

describe("FormField", () => {
  it("wires a label and description to a custom control through the render function", () => {
    render(
      <FormField id="c" label="Colour" helperText="Any CSS colour" invalid required>
        {(field) => <input {...field} />}
      </FormField>
    );
    const input = screen.getByRole("textbox", { name: /Colour/ });
    expect(input).toHaveAttribute("id", "c");
    expect(input).toHaveAttribute("aria-describedby", "c-helper");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toBeRequired();
    expect(screen.getByText("Any CSS colour")).toHaveAttribute("data-invalid", "");
  });

  it("generates a selector-safe id when none is given", () => {
    const { container } = render(
      <FormField label="Name">{(field) => <input {...field} />}</FormField>
    );
    const id = container.querySelector("input")!.id;
    expect(id).toMatch(/^uir-field-[\w-]+$/);
    expect(container.querySelector(`#${id}`)).not.toBeNull();
  });

  it("passes its flags to a Textbox, whose own props win", () => {
    render(
      <FormField id="e" label="Email" helperText="Work address" required disabled>
        <Textbox disabled={false} />
      </FormField>
    );
    const input = screen.getByRole("textbox", { name: /Email/ });
    expect(input).toBeRequired();
    expect(input).toBeEnabled();
    expect(input).toHaveAttribute("aria-describedby", "e-helper");
  });

  it("names a Select from its label", async () => {
    render(
      <FormField id="s" label="Status">
        <Select options={[{ value: "a", label: "Active" }]} />
      </FormField>
    );
    const trigger = screen.getByRole("button", { name: /Status/ });
    await userEvent.click(screen.getByText("Status"));
    expect(trigger).toHaveAttribute("id", "s");
  });

  it("reserves the helper row and lays out inline", () => {
    const { container } = render(
      <FormField label="X" layout="inline" reserveHelperSpace classNames={{ root: "mine" }}>
        <input />
      </FormField>
    );
    const root = container.querySelector(".uir-form-field")!;
    expect(root).toHaveAttribute("data-layout", "inline");
    expect(root).toHaveClass("mine");
    expect(container.querySelector("[data-reserved]")).toHaveAttribute("aria-hidden", "true");
  });

  it("renders standalone Label and HelperText", () => {
    render(
      <>
        <Label htmlFor="z" required disabled>
          Zip
        </Label>
        <input id="z" />
        <HelperText id="zh" invalid>
          Bad
        </HelperText>
      </>
    );
    expect(screen.getByRole("textbox", { name: /Zip/ })).toBeInTheDocument();
    expect(screen.getByText("Zip").closest("label")).toHaveAttribute("data-disabled", "");
    expect(screen.getByText("Bad")).toHaveAttribute("id", "zh");
  });
});
