import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";

import { AllComponents } from "./overview.stories";
import { docsPath, GROUPS } from "./previews";

// Every component is on this page, which takes a busy machine a while.
vi.setConfig({ testTimeout: 30_000 });

const ITEMS = GROUPS.flatMap((group) => group.items);
const COMPONENTS = join(process.cwd(), "src", "components");

/** Each component's page, from the title of its stories. */
function publishedPages(): string[] {
  return readdirSync(COMPONENTS, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
    .map(({ name }) => {
      const stories = readFileSync(join(COMPONENTS, name, `${name}.stories.tsx`), "utf8");
      const title = stories.match(/^ {2}title: "([^"]+)"/m)?.[1] ?? `${name} has no title`;
      return `?path=/docs/${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}--docs`;
    })
    .sort();
}

const renderPage = () => render(<>{AllComponents.render?.({} as never, {} as never)}</>);

describe("the overview page", () => {
  it("links to the page of every component, once", () => {
    expect(ITEMS.map(docsPath).sort()).toEqual(publishedPages());
  });

  it("finds a component by a name used elsewhere", () => {
    renderPage();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "autocomplete" } });

    const names = screen.getAllByRole("heading", { level: 3 }).map((node) => node.textContent);
    expect(names).toEqual(["Combobox", "MultiCombobox"]);
    expect(screen.getByRole("status")).toHaveTextContent(`2 of ${ITEMS.length} components`);
  });

  it("offers a way back when nothing matches", () => {
    renderPage();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
    fireEvent.click(screen.getByRole("button", { name: "Show all" }));

    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(ITEMS.length);
  });

  it("opens a page inside Storybook, and leaves a new tab to the browser", () => {
    const emit = vi.fn();
    vi.stubGlobal("__STORYBOOK_ADDONS_CHANNEL__", { emit });
    renderPage();
    const link = within(screen.getByRole("region", { name: "Actions" })).getByRole("link", {
      name: /^IconButton/,
    });

    fireEvent.click(link, { ctrlKey: true });
    expect(emit).not.toHaveBeenCalled();
    fireEvent.click(link);
    expect(emit).toHaveBeenCalledWith("navigateUrl", "?path=/docs/components-iconbutton--docs");
    vi.unstubAllGlobals();
  });

  it("logs no error and has no axe violation", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { container } = renderPage();
    const logged = consoleError.mock.calls.map((call) => call.map(String).join(" "));
    consoleError.mockRestore();

    // jsdom computes no colors, and the story is a part of a page.
    const { violations } = await axe.run(container, {
      rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    });

    expect(logged).toEqual([]);
    expect(violations.map((violation) => violation.id)).toEqual([]);
  }, 60_000);
});
