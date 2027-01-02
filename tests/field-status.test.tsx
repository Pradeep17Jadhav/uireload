/** `status`: what a field says about a value that is not wrong. */

import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import {
  CascadeSelect,
  Checkbox,
  RadioGroup,
  TreeSelect,
  ColorPicker,
  Combobox,
  DateField,
  DateRangeField,
  DateTimeField,
  FileUpload,
  FormField,
  MentionField,
  MultiCombobox,
  NumberField,
  SearchField,
  Select,
  Switch,
  Textbox,
  TimeField,
} from "../src";
import type { FieldStatus } from "../src";

interface Shared {
  status?: FieldStatus;
  helperText?: string;
  invalid?: boolean;
}

const TREE = [{ id: "a", label: "A" }];
const options = [{ value: "a", label: "A" }];
const FIELDS: Record<string, (shared: Shared) => ReactElement> = {
  Textbox: (p) => <Textbox label="Field" {...p} />,
  SearchField: (p) => <SearchField label="Field" {...p} />,
  NumberField: (p) => <NumberField label="Field" {...p} />,
  Select: (p) => <Select label="Field" options={options} {...p} />,
  Combobox: (p) => <Combobox label="Field" options={options} {...p} />,
  MultiCombobox: (p) => <MultiCombobox label="Field" options={options} {...p} />,
  DateField: (p) => <DateField label="Field" {...p} />,
  DateRangeField: (p) => <DateRangeField label="Field" {...p} />,
  TimeField: (p) => <TimeField label="Field" {...p} />,
  DateTimeField: (p) => <DateTimeField label="Field" {...p} />,
  MentionField: (p) => <MentionField label="Field" {...p} />,
  ColorPicker: (p) => <ColorPicker label="Field" {...p} />,
  FileUpload: (p) => <FileUpload label="Field" {...p} />,
  Checkbox: (p) => <Checkbox label="Field" {...p} />,
  RadioGroup: (p) => <RadioGroup label="Field" options={options} {...p} />,
  TreeSelect: (p) => <TreeSelect label="Field" items={TREE} {...p} />,
  CascadeSelect: (p) => <CascadeSelect label="Field" options={options} {...p} />,
  Switch: (p) => <Switch label="Field" {...p} />,
  FormField: (p) => (
    <FormField label="Field" {...p}>
      <Textbox />
    </FormField>
  ),
};

const NAMES = Object.keys(FIELDS);
const show = (name: string, shared: Shared) => render(FIELDS[name]!(shared)).container;

describe("status", () => {
  it.each(NAMES)("%s says it in words before its helper text", (name) => {
    const container = show(name, { status: "warning", helperText: "Looks unusual" });
    expect(container.querySelector('[data-status="warning"]')).not.toBeNull();
    expect(container.querySelectorAll(".uir-field-status")).toHaveLength(1);
    const described = [...container.querySelectorAll("[aria-describedby]")].map((node) =>
      (node.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent ?? "")
        .join(" ")
    );
    expect(described.some((text) => text.includes("Warning: Looks unusual"))).toBe(true);
    expect(container.querySelector('[aria-invalid="true"]')).toBeNull();
  });

  it.each(NAMES)("%s shows the word when there is no helper text", (name) => {
    show(name, { status: "success" });
    expect(screen.getByText("Success")).not.toHaveClass("uir-visually-hidden");
  });

  it.each(NAMES)("%s lets invalid go before it", (name) => {
    const container = show(name, { status: "success", invalid: true, helperText: "Wrong" });
    expect(container.querySelector("[data-status]")).toBeNull();
    expect(container.querySelector(".uir-field-status")).toBeNull();
    expect(container.querySelector("[data-invalid]")).not.toBeNull();
  });

  it("takes the status of the FormField around it, and says it once", () => {
    const { container } = render(
      <FormField label="Name" status="info" helperText="Shown to others">
        <Textbox />
      </FormField>
    );
    expect(container.querySelector(".uir-textbox")).toHaveAttribute("data-status", "info");
    expect(container.querySelectorAll(".uir-field-status")).toHaveLength(1);
  });

  /* These got their `status` in 1.3.0, and an app that sets one on the `FormField` keeps the look it had. */
  it.each([
    ["checkbox", <Checkbox key="field" />],
    ["switch", <Switch key="field" />],
    ["radio-group", <RadioGroup key="field" options={[{ value: "a", label: "A" }]} />],
    ["color-picker", <ColorPicker key="field" />],
    ["file-upload", <FileUpload key="field" />],
  ])("leaves a %s in a FormField with a status as it was", (name, field) => {
    const { container } = render(
      <FormField label="Name" status="info">
        {field}
      </FormField>
    );
    expect(container.querySelector(`.uir-${name}`)).not.toHaveAttribute("data-status");
  });

  it("leaves a Switch in an invalid FormField as it was", () => {
    const { container } = render(
      <FormField label="Name" invalid>
        <Switch />
      </FormField>
    );
    expect(container.querySelector(".uir-switch")).not.toHaveAttribute("data-invalid");
    expect(screen.getByRole("switch")).not.toHaveAttribute("aria-invalid");
  });
});
