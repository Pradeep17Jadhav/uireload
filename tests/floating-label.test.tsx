/** `floatingLabel`: the same in every field that has a box. */

import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import {
  CascadeSelect,
  DateField,
  DateRangeField,
  DateTimeField,
  MentionField,
  MultiCombobox,
  NumberField,
  SearchField,
  TimeField,
  TreeSelect,
} from "../src";

interface Shared {
  label?: string;
  floatingLabel?: boolean;
  required?: boolean;
  disabled?: boolean;
}

const TREE = [{ id: "a", label: "A" }];
const options = [{ value: "a", label: "A" }];
const FIELDS: Record<string, { empty: (p: Shared) => ReactElement; filled: ReactElement }> = {
  DateField: {
    empty: (p) => <DateField {...p} />,
    filled: <DateField label="Field" floatingLabel defaultValue="2026-03-15" />,
  },
  DateRangeField: {
    empty: (p) => <DateRangeField {...p} />,
    filled: (
      <DateRangeField
        label="Field"
        floatingLabel
        defaultValue={{ start: "2026-03-15", end: "2026-03-20" }}
      />
    ),
  },
  TimeField: {
    empty: (p) => <TimeField {...p} />,
    filled: <TimeField label="Field" floatingLabel defaultValue="09:00" />,
  },
  DateTimeField: {
    empty: (p) => <DateTimeField {...p} />,
    filled: <DateTimeField label="Field" floatingLabel defaultValue="2026-03-15T09:00" />,
  },
  NumberField: {
    empty: (p) => <NumberField {...p} />,
    filled: <NumberField label="Field" floatingLabel defaultValue={0} />,
  },
  SearchField: {
    empty: (p) => <SearchField {...p} />,
    filled: <SearchField label="Field" floatingLabel defaultValue="tea" />,
  },
  MultiCombobox: {
    empty: (p) => <MultiCombobox options={options} {...p} />,
    filled: <MultiCombobox label="Field" floatingLabel options={options} defaultValue={options} />,
  },
  TreeSelect: {
    empty: (p) => <TreeSelect items={TREE} {...p} />,
    filled: <TreeSelect label="Field" floatingLabel items={TREE} defaultValue={["a"]} />,
  },
  CascadeSelect: {
    empty: (p) => <CascadeSelect options={options} {...p} />,
    filled: <CascadeSelect label="Field" floatingLabel options={options} defaultValue={["a"]} />,
  },
  MentionField: {
    empty: (p) => <MentionField options={options} {...p} />,
    filled: <MentionField label="Field" floatingLabel options={options} defaultValue="Hi" />,
  },
};
const NAMES = Object.keys(FIELDS);

const notch = (container: Element) => container.querySelector("[data-floating-notch]");

describe("floatingLabel", () => {
  it.each(NAMES)("%s keeps one label in the page, and its name", (name) => {
    const { container } = render(
      FIELDS[name]!.empty({ label: "Field", floatingLabel: true, required: true })
    );

    expect(container.querySelectorAll("label")).toHaveLength(1);
    expect(notch(container)).toContainElement(container.querySelector("label"));
    expect(screen.getAllByLabelText(/Field/).length).toBeGreaterThan(0);
  });

  it.each(NAMES)("%s rests its label while empty, and raises it with a value", (name) => {
    const empty = render(FIELDS[name]!.empty({ label: "Field", floatingLabel: true }));
    expect(notch(empty.container)).not.toHaveAttribute("data-notch-raised");
    empty.unmount();

    const { container } = render(FIELDS[name]!.filled);
    expect(notch(container)).toHaveAttribute("data-notch-raised");
  });

  it.each(NAMES)("%s is as before without it, or without a label", (name) => {
    const plain = render(FIELDS[name]!.empty({ label: "Field" }));
    expect(notch(plain.container)).toBeNull();
    expect(plain.container.querySelector("[data-floating-label]")).toBeNull();
    plain.unmount();

    const { container } = render(FIELDS[name]!.empty({ floatingLabel: true }));
    expect(notch(container)).toBeNull();
  });

  it.each(NAMES)("%s does not answer a pointer while disabled", (name) => {
    const { container } = render(
      FIELDS[name]!.empty({ label: "Field", floatingLabel: true, disabled: true })
    );
    expect(notch(container)).toHaveAttribute("data-notch-inert");
  });

  it("stays up beside an adornment, which it would cover", () => {
    const { container } = render(
      <NumberField label="Price" floatingLabel startAdornment="€" controls="stacked" />
    );
    expect(notch(container)).toHaveAttribute("data-notch-raised");
  });

  it("stays up in a date range while one end is wrong", () => {
    const { container } = render(<DateRangeField label="Stay" floatingLabel />);
    const start = container.querySelector("input") as HTMLInputElement;
    fireEvent.change(start, { target: { value: "99" } });
    fireEvent.blur(start);
    expect(notch(container)).toHaveAttribute("data-notch-raised");
  });
});
