/**
 * Surfaces inside surfaces.
 *
 * Every overlay shares one stack, so these cases belong to no single component: Escape closes the top
 * surface only, and a press in an upper surface is not a press outside the ones below.
 */

import { useRef, useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ColorPicker } from "uireload/components/color-picker";
import { Combobox } from "uireload/components/combobox";
import { DateTimeField } from "uireload/components/date-time-field";
import { Dialog } from "uireload/components/dialog";
import { Drawer } from "uireload/components/drawer";
import { Menu } from "uireload/components/menu";
import { Popover } from "uireload/components/popover";
import { SearchField } from "uireload/components/search-field";
import { Select } from "uireload/components/select";
import { Slider } from "uireload/components/slider";
import { SplitButton } from "uireload/components/split-button";
import { TimeField } from "uireload/components/time-field";
import { Tooltip } from "uireload/components/tooltip";
import { UserMenu } from "uireload/components/user-menu";

const OPTIONS = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];

function dialog(): HTMLElement | null {
  return screen.queryByRole("dialog", { name: "Settings" });
}

describe("Escape closes one surface at a time", () => {
  it("closes a Select list, then the Dialog around it", async () => {
    const user = userEvent.setup();
    render(
      <Dialog defaultOpen title="Settings">
        <Select label="Plan" options={OPTIONS} />
      </Dialog>
    );
    await user.click(await screen.findByRole("button", { name: "Plan" }));
    expect(await screen.findByRole("listbox")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(dialog()).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Plan" })).toHaveFocus();

    await user.keyboard("{Escape}");
    await waitFor(() => expect(dialog()).toBeNull());
  });

  it("closes a Combobox list, then the Dialog", async () => {
    const user = userEvent.setup();
    render(
      <Dialog defaultOpen title="Settings">
        <Combobox label="Owner" options={OPTIONS} />
      </Dialog>
    );
    await user.click(await screen.findByRole("combobox", { name: "Owner" }));
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(dialog()).toBeInTheDocument();
  });

  it("closes a Menu opened in a Dialog, and keeps the Dialog", async () => {
    const user = userEvent.setup();
    function Harness() {
      const anchor = useRef<HTMLButtonElement>(null);
      const [open, setOpen] = useState(false);
      return (
        <Dialog defaultOpen title="Settings">
          <button type="button" ref={anchor} onClick={() => setOpen(true)}>
            More
          </button>
          <Menu
            anchor={anchor}
            open={open}
            onOpenChange={setOpen}
            label="More"
            items={[{ id: "copy", label: "Copy" }]}
          />
        </Dialog>
      );
    }
    render(<Harness />);
    await user.click(await screen.findByRole("button", { name: "More" }));
    expect(await screen.findByRole("menu")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(dialog()).toBeInTheDocument();
  });

  it.each([
    ["TimeField", <TimeField label="Starts" />],
    ["DateTimeField", <DateTimeField label="Starts" />],
    ["ColorPicker", <ColorPicker label="Brand" />],
    ["SplitButton", <SplitButton items={[{ id: "draft", label: "Draft" }]}>Save</SplitButton>],
    [
      "UserMenu",
      <UserMenu user={{ name: "Asha Rao" }} items={[{ id: "profile", label: "Profile" }]} />,
    ],
  ])("closes the surface of a %s, then the Dialog", async (_, element) => {
    const user = userEvent.setup();
    render(
      <Dialog defaultOpen title="Settings">
        {element}
      </Dialog>
    );
    await waitFor(() => expect(dialog()).toBeInTheDocument());
    const trigger = document.querySelector<HTMLElement>("[aria-haspopup]");
    if (trigger === null) throw new Error("nothing opens a surface");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(dialog()).toBeInTheDocument();
    expect(trigger).toHaveFocus();

    await user.keyboard("{Escape}");
    await waitFor(() => expect(dialog()).toBeNull());
  });

  it("closes a Dialog opened over a Drawer, and keeps the Drawer", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <>
        <Drawer open title="Filters" onClose={onClose}>
          Body
        </Drawer>
        <Dialog defaultOpen title="Settings">
          <button type="button">Inside</button>
        </Dialog>
      </>
    );
    await waitFor(() => expect(dialog()).toBeInTheDocument());

    await user.keyboard("{Escape}");
    await waitFor(() => expect(dialog()).toBeNull());
    expect(onClose).not.toHaveBeenCalled();
  });

  it("hides a Tooltip first", async () => {
    render(
      <Dialog defaultOpen title="Settings">
        <Tooltip label="Explains" delay={0}>
          <button type="button">Help</button>
        </Tooltip>
      </Dialog>
    );
    const help = await screen.findByRole("button", { name: "Help" });
    act(() => help.focus());
    await waitFor(() =>
      expect(document.querySelector(".uir-tooltip")).not.toHaveAttribute("hidden")
    );

    fireEvent.keyDown(help, { key: "Escape" });
    await waitFor(() => expect(document.querySelector(".uir-tooltip")).toHaveAttribute("hidden"));
    expect(dialog()).toBeInTheDocument();
  });

  it("leaves the Dialog open while a field uses Escape, and closes it when the field does not", async () => {
    const user = userEvent.setup();
    render(
      <Dialog defaultOpen title="Settings">
        <SearchField label="Find" defaultValue="invoice" />
        <Slider label="Volume" defaultValue={[50]} />
      </Dialog>
    );
    const find = await screen.findByRole("searchbox", { name: "Find" });
    await user.click(find);
    await user.keyboard("{Escape}");
    expect(find).toHaveValue("");
    expect(dialog()).toBeInTheDocument();

    const volume = screen.getByRole("slider", { name: "Volume" });
    act(() => volume.focus());
    await user.keyboard("{PageUp}{Escape}");
    expect(volume).toHaveValue("50");
    expect(dialog()).toBeInTheDocument();

    // Nothing left to restore, so the key is the dialog's.
    await user.keyboard("{Escape}");
    await waitFor(() => expect(dialog()).toBeNull());
  });
});

describe("a press in an upper surface", () => {
  it("is not outside the popover below it", async () => {
    const user = userEvent.setup();
    function Harness() {
      const anchor = useRef<HTMLButtonElement>(null);
      return (
        <>
          <button type="button" ref={anchor}>
            Open
          </button>
          <Popover defaultOpen anchor={anchor} title="Filter">
            <Select label="Plan" options={OPTIONS} />
          </Popover>
        </>
      );
    }
    render(<Harness />);
    await user.click(await screen.findByRole("button", { name: "Plan" }));
    await user.click(await screen.findByRole("option", { name: "Beta" }));

    expect(screen.getByRole("dialog", { name: "Filter" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Plan" })).toHaveTextContent("Beta");
  });
});
