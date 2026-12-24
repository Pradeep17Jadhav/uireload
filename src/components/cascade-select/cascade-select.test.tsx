import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CascadeSelect, type CascadeSelectOption } from "uireload/components/cascade-select";

const options: CascadeSelectOption[] = [
  {
    value: "mh",
    label: "Maharashtra",
    options: [
      { value: "pune", label: "Pune" },
      { value: "mumbai", label: "Mumbai", disabled: true },
    ],
  },
  { value: "ka", label: "Karnataka", options: [{ value: "blr", label: "Bengaluru" }] },
];
const field = () => screen.getByRole("button", { name: /^City/ });
const item = (name: string) => screen.getByRole("treeitem", { name });

describe("CascadeSelect", () => {
  it("opens a column for each step, and reports the path at the end", async () => {
    const onValueChange = vi.fn();
    render(
      <CascadeSelect
        label="City"
        levels={["State", "City"]}
        options={options}
        onValueChange={onValueChange}
      />
    );
    await userEvent.click(field());
    await userEvent.click(item("Maharashtra"));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("group", { name: "City" })).toBeInTheDocument();
    expect(item("Maharashtra")).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(item("Mumbai"));
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(item("Pune"));
    expect(onValueChange).toHaveBeenCalledWith(
      ["mh", "pune"],
      [options[0], options[0]?.options?.[0]]
    );
    expect(screen.queryByRole("tree")).toBeNull();
    expect(field()).toHaveAccessibleName("City Maharashtra / Pune");
    expect(field()).toHaveFocus();
  });

  it("works with the keyboard", async () => {
    render(<CascadeSelect label="City" options={options} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}");
    expect(item("Maharashtra")).toHaveFocus();
    await userEvent.keyboard("k");
    expect(item("Karnataka")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(item("Bengaluru")).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}{ArrowUp}{Enter}");
    expect(item("Pune")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(field()).toHaveAccessibleName("City Maharashtra / Pune");
    await userEvent.keyboard("{ArrowDown}");
    expect(item("Pune")).toHaveFocus();
  });

  it("goes the other way in a language from the right", async () => {
    render(
      <div dir="rtl">
        <CascadeSelect label="City" options={options} />
      </div>
    );
    await userEvent.tab();
    await userEvent.keyboard("{ArrowDown}{ArrowLeft}");
    expect(item("Pune")).toHaveFocus();
  });

  it("lets people stop at any step", async () => {
    const onValueChange = vi.fn();
    render(
      <CascadeSelect
        label="City"
        parentsSelectable
        display="last"
        options={options}
        onValueChange={onValueChange}
      />
    );
    await userEvent.click(field());
    await userEvent.click(item("Karnataka"));
    expect(onValueChange).toHaveBeenLastCalledWith(["ka"], [options[1]]);
    expect(item("Bengaluru")).toBeInTheDocument();
    expect(field()).toHaveAccessibleName("City Karnataka");
  });

  it("loads the next step, once, and tries again when that failed", async () => {
    const answers: { yes: (o: CascadeSelectOption[]) => void; no: (e: Error) => void }[] = [];
    const loadOptions = vi.fn(
      () => new Promise<CascadeSelectOption[]>((yes, no) => answers.push({ yes, no }))
    );
    render(
      <CascadeSelect
        label="City"
        options={[{ value: "in", label: "India", hasOptions: true }]}
        loadOptions={loadOptions}
      />
    );
    await userEvent.click(field());
    await userEvent.click(item("India"));
    expect(screen.getByText("Loading", { selector: ".uir-cascade-select__note" })).toBeVisible();
    await act(async () => {
      answers[0]?.no(new Error("offline"));
      await Promise.resolve();
    });
    await userEvent.click(item("India"));
    await act(async () => {
      answers[1]?.yes([{ value: "pune", label: "Pune" }]);
      await Promise.resolve();
    });
    await userEvent.click(item("India"));
    expect(loadOptions).toHaveBeenCalledTimes(2);
    await userEvent.click(item("Pune"));
    expect(field()).toHaveAccessibleName("City India / Pune");
  });

  it("finds a path by any of its words", async () => {
    render(<CascadeSelect label="City" searchable options={options} />);
    await userEvent.click(field());
    await userEvent.keyboard("beng");
    expect(screen.getByRole("option")).toHaveTextContent("Karnataka / Bengaluru");
    await userEvent.keyboard("{Enter}");
    expect(field()).toHaveAccessibleName("City Karnataka / Bengaluru");
  });

  it("sends each step with a form, and shows values it does not know", () => {
    render(
      <form data-testid="form">
        <CascadeSelect label="City" name="city" options={options} defaultValue={["mh", "nagpur"]} />
      </form>
    );
    const form = screen.getByTestId<HTMLFormElement>("form");
    expect(new FormData(form).getAll("city")).toEqual(["mh", "nagpur"]);
    expect(field()).toHaveAccessibleName("City Maharashtra / nagpur");
  });
});

describe("CascadeSelect: opening", () => {
  const options = [
    { value: "p", label: "Papa", options: [{ value: "x", label: "Xray" }] },
    { value: "q", label: "Quebec", options: [{ value: "y", label: "Yoke" }] },
  ];

  it("loads the options that lead to the value", async () => {
    const loadOptions = vi.fn(() => Promise.resolve([{ value: "x", label: "Xray" }]));
    render(
      <CascadeSelect
        label="City"
        options={[{ value: "p", label: "Papa", hasOptions: true }]}
        loadOptions={loadOptions}
        defaultValue={["p", "x"]}
      />
    );
    await userEvent.click(screen.getByRole("button", { name: /^City / }));
    expect(await screen.findByRole("treeitem", { name: "Xray" })).toBeInTheDocument();
    expect(loadOptions).toHaveBeenCalledOnce();
  });

  it("does not ask again by itself after loading failed", async () => {
    const loadOptions = vi.fn(() => Promise.reject(new Error("offline")));
    render(
      <CascadeSelect
        label="City"
        options={[{ value: "p", label: "Papa", hasOptions: true }]}
        loadOptions={loadOptions}
        defaultValue={["p", "x"]}
        defaultOpen
      />
    );
    await screen.findByText("Something went wrong", { exact: false });
    expect(loadOptions).toHaveBeenCalledOnce();
  });

  it("shows the error when loadOptions throws before it returns a promise", async () => {
    render(
      <CascadeSelect
        label="City"
        options={[{ value: "p", label: "Papa", hasOptions: true }]}
        loadOptions={() => {
          throw new Error("offline");
        }}
        defaultOpen
      />
    );
    await userEvent.click(screen.getByRole("treeitem", { name: "Papa" }));
    expect(await screen.findByText("Something went wrong", { exact: false })).toBeInTheDocument();
  });

  it("opens at the value when the page opens it", () => {
    const { rerender } = render(
      <CascadeSelect label="City" options={options} value={["p", "x"]} open={false} />
    );
    rerender(<CascadeSelect label="City" options={options} value={["q", "y"]} open />);
    expect(screen.getByRole("treeitem", { name: "Yoke" })).toBeInTheDocument();
  });

  it('opens the next step under the pointer with expandOn="hover"', () => {
    render(<CascadeSelect label="City" options={options} defaultOpen expandOn="hover" />);
    const papa = screen.getByRole("treeitem", { name: "Papa" });
    const enter = new MouseEvent("pointerover", { bubbles: true });
    Object.defineProperty(enter, "pointerType", { value: "mouse" });
    fireEvent(papa, enter);
    expect(screen.getByRole("treeitem", { name: "Xray" })).toBeInTheDocument();
  });

  it("gives its popup the attributes of slotProps", () => {
    render(
      <CascadeSelect label="City" options={options} open slotProps={{ popup: { lang: "en" } }} />
    );
    expect(document.querySelector(".uir-cascade-select__popup")).toHaveAttribute("lang", "en");
  });
});
