import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Accordion } from "uireload/components/accordion";
import { TabBar } from "uireload/components/tab-bar";

const ITEMS = [
  { id: "a", title: "Shipping", children: "Two days" },
  { id: "b", title: "Returns", children: "Thirty days" },
  { id: "c", title: "Repairs", children: "Ask us", disabled: true },
];

/** What a browser does with a match in a hidden element: says so, then shows it. */
async function find(panel: Element): Promise<void> {
  await act(async () => {
    panel.dispatchEvent(new Event("beforematch", { bubbles: true }));
    panel.removeAttribute("hidden");
    await new Promise((resolve) => setTimeout(resolve));
  });
}

describe("closed panels that find in page can open", () => {
  beforeEach(() => void vi.stubGlobal("CSS", { ...CSS, supports: () => true }));
  afterEach(() => void vi.unstubAllGlobals());

  const panels = (container: HTMLElement) => [
    ...container.querySelectorAll<HTMLElement>(".uir-accordion__panel, .uir-tab-bar__panel"),
  ];

  it("opens an accordion item, and hides the ones that closed", async () => {
    const onExpandedChange = vi.fn();
    const { container } = render(
      <Accordion items={ITEMS} defaultValue="a" onExpandedChange={onExpandedChange} />
    );
    const [first, second, third] = panels(container) as [HTMLElement, HTMLElement, HTMLElement];
    expect(first).not.toHaveAttribute("hidden");
    expect(second).toHaveAttribute("hidden", "until-found");
    expect(second).not.toHaveAttribute("role");
    /* One that cannot be opened is not offered. */
    expect(third).toHaveAttribute("hidden", "");

    await find(second);
    expect(onExpandedChange).toHaveBeenCalledExactlyOnceWith("b");
    expect(second).not.toHaveAttribute("hidden");
    expect(second).toHaveAttribute("role", "region");
    expect(first).toHaveAttribute("hidden", "until-found");
  });

  it("stays closed when its parent keeps it closed", async () => {
    const { container } = render(<Accordion items={ITEMS} value={null} />);
    const panel = panels(container)[0] as HTMLElement;
    await find(panel);
    expect(panel).toHaveAttribute("hidden", "until-found");
  });

  it("chooses a tab without taking the focus, and takes the tab stop off the ones that are closed", async () => {
    const { container } = render(
      <TabBar
        label="Product"
        items={[
          { value: "a", label: "Overview", panel: "First" },
          { value: "b", label: "Details", panel: "Second" },
        ]}
      />
    );
    const [first, second] = panels(container) as [HTMLElement, HTMLElement];
    expect(second).not.toHaveAttribute("tabindex");
    await find(second);
    expect(second).toHaveAttribute("tabindex", "0");
    expect(second).toHaveAttribute("role", "tabpanel");
    expect(first).toHaveAttribute("hidden", "until-found");
    expect(document.body).toHaveFocus();
  });
});
