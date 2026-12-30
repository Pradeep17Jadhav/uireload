/**
 * What the fields do inside a form: which values they send, which ones stop it, and what a reset does.
 *
 * One suite for all of them, so that a new field that takes a `name` has one place to be added to.
 */

import { act, createRef, useState, type ReactElement } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Checkbox,
  ColorPicker,
  Combobox,
  DateField,
  DateRangeField,
  DateTimeField,
  EditableText,
  FileUpload,
  MonthPicker,
  MultiCombobox,
  NumberField,
  PresetSlider,
  RadioGroup,
  Rating,
  SearchField,
  Select,
  Slider,
  Switch,
  Textbox,
  TimeField,
  TreeSelect,
} from "uireload";

const COUNTRIES = [
  { value: "in", label: "India" },
  { value: "no", label: "Norway" },
];

const values = (form: HTMLFormElement): [string, FormDataEntryValue][] => [
  ...new FormData(form).entries(),
];

function setup(field: ReactElement): HTMLFormElement {
  render(<form data-testid="form">{field}</form>);
  return screen.getByTestId<HTMLFormElement>("form");
}

const typeInto = (name: string | RegExp, text: string) => async (): Promise<void> => {
  const input = screen.getByLabelText(name);
  await userEvent.clear(input);
  await userEvent.type(input, text);
  await userEvent.tab();
};
const press = (role: string, name: string | RegExp) => async (): Promise<void> => {
  await userEvent.click(screen.getByRole(role, { name }));
};
const pressKey = (role: string, key: string) => (): Promise<void> => {
  fireEvent.keyDown(screen.getByRole(role), { key });
  return Promise.resolve();
};

/** A field with a default value, how a user changes it, and what it sends before and after that. */
const FIELDS: [string, ReactElement, () => Promise<void>, string | null, string | null][] = [
  [
    "Textbox",
    <Textbox key="" label="A" name="a" defaultValue="one" />,
    typeInto("A", "two"),
    "one",
    "two",
  ],
  [
    "Textbox multiline",
    <Textbox key="" multiline label="A" name="a" defaultValue="one" />,
    typeInto("A", "two"),
    "one",
    "two",
  ],
  [
    "SearchField",
    <SearchField key="" label="A" name="a" defaultValue="one" />,
    typeInto("A", "two"),
    "one",
    "two",
  ],
  [
    "NumberField",
    <NumberField key="" label="A" name="a" defaultValue={3} />,
    typeInto("A", "7"),
    "3",
    "7",
  ],
  [
    "Select",
    <Select key="" label="A" name="a" options={COUNTRIES} defaultValue="in" />,
    async () => {
      await press("button", "A")();
      await press("option", "Norway")();
    },
    "in",
    "no",
  ],
  [
    "Combobox",
    <Combobox key="" label="A" name="a" options={COUNTRIES} defaultValue={COUNTRIES[0]!} />,
    async () => {
      await userEvent.click(screen.getByRole("combobox"));
      await press("option", "Norway")();
    },
    "in",
    "no",
  ],
  [
    "MultiCombobox",
    <MultiCombobox key="" label="A" name="a" options={COUNTRIES} defaultValue={[COUNTRIES[0]!]} />,
    press("button", /remove india/i),
    "in",
    null,
  ],
  [
    "DateField",
    <DateField key="" label="A" name="a" defaultValue="2026-01-02" />,
    typeInto("A", "05/06/2026"),
    "2026-01-02",
    "2026-06-05",
  ],
  [
    "MonthPicker",
    <MonthPicker key="" label="A" name="a" defaultValue="2026-01" />,
    typeInto("A", "June 2026"),
    "2026-01",
    "2026-06",
  ],
  [
    "DateRangeField",
    <DateRangeField
      key=""
      label="A"
      startName="a"
      defaultValue={{ start: "2026-01-02", end: "2026-01-09" }}
    />,
    typeInto("Start date", "05/01/2026"),
    "2026-01-02",
    "2026-01-05",
  ],
  [
    "TimeField",
    <TimeField key="" label="A" name="a" defaultValue="09:30" />,
    typeInto("A", "10:45"),
    "09:30",
    "10:45",
  ],
  [
    "DateTimeField",
    <DateTimeField key="" label="A" name="a" defaultValue="2026-01-02T09:30" />,
    typeInto("A", "05/06/2026 10:45"),
    "2026-01-02T09:30",
    "2026-06-05T10:45",
  ],
  [
    "Checkbox",
    <Checkbox key="" label="A" name="a" value="yes" defaultChecked />,
    press("checkbox", "A"),
    "yes",
    null,
  ],
  ["Switch", <Switch key="" label="A" name="a" value="yes" />, press("switch", "A"), null, "yes"],
  [
    "RadioGroup",
    <RadioGroup key="" label="A" name="a" options={COUNTRIES} defaultValue="in" />,
    press("radio", "Norway"),
    "in",
    "no",
  ],
  [
    "Slider",
    <Slider key="" label="A" name="a" defaultValue={[20]} />,
    () => {
      fireEvent.change(screen.getByRole("slider"), { target: { value: "60" } });
      return Promise.resolve();
    },
    "20",
    "60",
  ],
  [
    "PresetSlider",
    <PresetSlider key="" label="A" name="a" defaultValue={20} presets={[60]} />,
    press("button", "60"),
    "20",
    "60",
  ],
  [
    "Rating",
    <Rating key="" label="A" name="a" defaultValue={2} />,
    pressKey("slider", "5"),
    "2",
    "5",
  ],
  [
    "ColorPicker",
    <ColorPicker
      key=""
      inline
      swatchesOnly
      label="A"
      name="a"
      defaultValue="#ff0000"
      swatches={["#ff0000", "#0000ff"]}
    />,
    async () => {
      await userEvent.click(screen.getByRole("button", { name: /0000ff/i }));
    },
    "#ff0000",
    "#0000ff",
  ],
];

describe("a form", () => {
  it.each(FIELDS)(
    "puts %s back to its default when it is reset",
    async (_, field, change, before, after) => {
      const form = setup(field);
      const sent = (): FormDataEntryValue | null => new FormData(form).get("a");
      expect(sent()).toBe(before);
      const shown = form.textContent;

      await change();
      expect(sent()).toBe(after);

      act(() => form.reset());
      expect(sent()).toBe(before);
      expect(form.textContent).toBe(shown);
    }
  );

  it("clears the files of a FileUpload when it is reset", async () => {
    const form = setup(<FileUpload label="A" name="a" />);
    await userEvent.upload(screen.getByLabelText(/^A/), new File(["x"], "x.txt"));
    expect(screen.getByText("x.txt")).toBeInTheDocument();
    act(() => form.reset());
    expect(screen.queryByText("x.txt")).not.toBeInTheDocument();
  });

  it("reports a reset, and only when the value changes by it", async () => {
    const onValueChange = vi.fn();
    const form = setup(<Textbox label="A" defaultValue="one" onValueChange={onValueChange} />);
    act(() => form.reset());
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.type(screen.getByLabelText("A"), "!");
    act(() => form.reset());
    expect(onValueChange).toHaveBeenLastCalledWith("one");
  });

  it("leaves a controlled field to its parent", () => {
    const onValueChange = vi.fn();
    const form = setup(
      <>
        <Textbox label="A" name="a" value="kept" onValueChange={onValueChange} />
        <Combobox label="B" name="b" options={COUNTRIES} value={COUNTRIES[1]!} />
      </>
    );
    act(() => form.reset());
    expect(values(form)).toEqual([
      ["a", "kept"],
      ["b", "no"],
    ]);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("shows a controlled box and radio as their parent says after a reset", async () => {
    function Page(): ReactElement {
      const [on, setOn] = useState(false);
      const [country, setCountry] = useState<string | null>("in");
      return (
        <form data-testid="form">
          <Checkbox label="Box" checked={on} onCheckedChange={setOn} />
          <Switch label="Switch" checked={on} />
          <RadioGroup label="C" options={COUNTRIES} value={country} onValueChange={setCountry} />
        </form>
      );
    }
    render(<Page />);
    await userEvent.click(screen.getByLabelText("Box"));
    await userEvent.click(screen.getByLabelText("Norway"));
    await act(async () => {
      screen.getByTestId<HTMLFormElement>("form").reset();
      await Promise.resolve();
    });
    expect(screen.getByLabelText("Box")).toBeChecked();
    expect(screen.getByLabelText("Switch")).toBeChecked();
    expect(screen.getByLabelText("Norway")).toBeChecked();
  });

  it("does nothing when a handler stops the reset, or when another form is reset", async () => {
    render(
      <>
        <form data-testid="form" onReset={(event) => event.preventDefault()}>
          <Textbox label="A" />
        </form>
        <form data-testid="other" />
      </>
    );
    await userEvent.type(screen.getByLabelText("A"), "typed");
    act(() => screen.getByTestId<HTMLFormElement>("form").reset());
    act(() => screen.getByTestId<HTMLFormElement>("other").reset());
    expect(screen.getByLabelText("A")).toHaveValue("typed");
  });

  it("goes back to the latest default, which a saved form passes in", async () => {
    const page = (name: string): ReactElement => (
      <form data-testid="form">
        <Textbox label="A" defaultValue={name} />
      </form>
    );
    const { rerender } = render(page("old"));
    await userEvent.type(screen.getByLabelText("A"), "er");
    rerender(page("saved"));
    act(() => screen.getByTestId<HTMLFormElement>("form").reset());
    expect(screen.getByLabelText("A")).toHaveValue("saved");
  });

  it("clears what is wrong with a field, even when its value never changed", async () => {
    const form = setup(
      <>
        <DateField label="A" />
        <NumberField label="B" />
        <TimeField label="C" />
      </>
    );
    for (const name of ["A", "B", "C"]) await typeInto(name, "nonsense")();
    act(() => form.reset());
    for (const name of ["A", "B", "C"]) {
      expect(screen.getByLabelText(name)).toHaveValue("");
      expect(screen.getByLabelText(name)).not.toHaveAttribute("aria-invalid", "true");
    }
  });
});

describe("a required Select", () => {
  it("stops the form until something is chosen", async () => {
    const form = setup(<Select label="A" name="a" required options={COUNTRIES} />);
    expect(form.checkValidity()).toBe(false);
    await press("button", /^A/)();
    await press("option", "India")();
    expect(form.checkValidity()).toBe(true);
    expect(values(form)).toEqual([["a", "in"]]);
  });

  it("stops the form with several choices too, and not when it is disabled", () => {
    expect(setup(<Select label="A" multiple required options={COUNTRIES} />).checkValidity()).toBe(
      false
    );
  });

  it("is not in the way when it is disabled", () => {
    expect(setup(<Select label="A" disabled required options={COUNTRIES} />).checkValidity()).toBe(
      true
    );
  });

  it("opens from the field that the browser has put the focus on", async () => {
    const ref = createRef<HTMLButtonElement>();
    const form = setup(<Select ref={ref} label="A" required options={COUNTRIES} />);
    act(() => void form.reportValidity());
    const stand = form.querySelector<HTMLElement>(".uir-select__validity")!;
    act(() => stand.focus());
    expect(stand).not.toHaveAttribute("aria-hidden");
    expect(stand).toHaveAccessibleName(/^A/);
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(form.querySelector(".uir-select__validity")).toHaveAttribute("aria-hidden", "true");
  });

  it("says that it is required when it has no visible label to say it", () => {
    setup(<Select aria-label="A" required options={COUNTRIES} />);
    expect(screen.getByRole("button", { name: "A" })).toHaveAccessibleDescription(/Required/);
  });
});

describe("a Combobox in a form", () => {
  it("sends the value of the option, and not its label", () => {
    const form = setup(
      <Combobox label="A" name="a" options={COUNTRIES} defaultValue={COUNTRIES[0]!} />
    );
    expect(values(form)).toEqual([["a", "in"]]);
  });

  it("sends free text as it was typed", async () => {
    const form = setup(<Combobox label="A" name="a" allowCustomValue options={COUNTRIES} />);
    await userEvent.type(screen.getByRole("combobox"), "Peru");
    await userEvent.tab();
    expect(values(form)).toEqual([["a", "Peru"]]);
  });
});

/* A field can belong to a form that it is not inside of: `<input form="…">`. */
describe("a field outside its form", () => {
  it.each<[string, ReactElement, string]>([
    ["Textbox", <Textbox key="" label="A" name="a" form="far" defaultValue="one" />, "one"],
    [
      "Combobox",
      <Combobox
        key=""
        label="A"
        name="a"
        form="far"
        options={COUNTRIES}
        defaultValue={COUNTRIES[0]}
      />,
      "in",
    ],
    [
      "MultiCombobox",
      <MultiCombobox
        key=""
        label="A"
        name="a"
        form="far"
        options={COUNTRIES}
        defaultValue={[COUNTRIES[0]!]}
      />,
      "in",
    ],
    [
      "Select",
      <Select key="" label="A" name="a" form="far" options={COUNTRIES} defaultValue="in" />,
      "in",
    ],
    ["NumberField", <NumberField key="" label="A" name="a" form="far" defaultValue={3} />, "3"],
    [
      "DateField",
      <DateField key="" label="A" name="a" form="far" defaultValue="2026-03-15" />,
      "2026-03-15",
    ],
    ["TimeField", <TimeField key="" label="A" name="a" form="far" defaultValue="14:30" />, "14:30"],
    ["Rating", <Rating key="" label="A" name="a" form="far" defaultValue={3} />, "3"],
    [
      "ColorPicker",
      <ColorPicker key="" label="A" name="a" form="far" defaultValue="#ff0000" />,
      "#ff0000",
    ],
    [
      "DateRangeField",
      <DateRangeField
        key=""
        label="A"
        startName="a"
        form="far"
        defaultValue={{ start: "2026-03-15", end: "2026-03-20" }}
      />,
      "2026-03-15",
    ],
    [
      "EditableText",
      <EditableText key="" label="A" name="a" form="far" defaultValue="one" />,
      "one",
    ],
    [
      "TreeSelect",
      <TreeSelect
        key=""
        label="A"
        name="a"
        form="far"
        items={[{ id: "x", label: "X" }]}
        defaultValue={["x"]}
      />,
      "x",
    ],
  ])("%s sends its value with the form it names", (_name, field, sent) => {
    render(
      <>
        <form id="far" data-testid="form" />
        {field}
      </>
    );
    expect(new FormData(screen.getByTestId<HTMLFormElement>("form")).get("a")).toBe(sent);
  });

  it("goes back to its default when the form it names is reset", () => {
    const onValueChange = vi.fn();
    render(
      <>
        <form id="far" data-testid="form" />
        <Rating label="A" name="a" form="far" defaultValue={3} onValueChange={onValueChange} />
      </>
    );
    fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    act(() => screen.getByTestId<HTMLFormElement>("form").reset());
    expect(onValueChange).toHaveBeenLastCalledWith(3);
  });
});
