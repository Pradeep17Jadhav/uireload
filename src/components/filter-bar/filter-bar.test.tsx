import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FilterBar } from "uireload/components/filter-bar";

describe("FilterBar", () => {
  const options = [
    { value: "all", label: "All" },
    { value: "guides", label: "Guides" },
    { value: "old", label: "Old", disabled: true },
  ];

  it("is a search landmark with a named field and named options", () => {
    render(<FilterBar options={options} defaultValue="all" searchPlaceholder="Search articles" />);
    expect(screen.getByRole("search")).toHaveClass("uir-filter-bar");
    const field = screen.getByRole("searchbox", { name: "Search" });
    expect(field).toHaveAttribute("placeholder", "Search articles");
    expect(screen.getByRole("radiogroup", { name: "Filter" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "All" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Old" })).toBeDisabled();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("reports typing and choosing when uncontrolled", async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn();
    const onValueChange = vi.fn();
    render(
      <FilterBar
        options={options}
        defaultValue="all"
        defaultSearchValue="a"
        onSearchChange={onSearchChange}
        onValueChange={onValueChange}
      />
    );
    await user.type(screen.getByRole("searchbox"), "b");
    expect(onSearchChange).toHaveBeenLastCalledWith("ab");
    await user.click(screen.getByRole("radio", { name: "Guides" }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("guides");
    expect(screen.getByRole("radio", { name: "Guides" })).toHaveAttribute("aria-checked", "true");
  });

  it("follows controlled values, and translated names", async () => {
    const user = userEvent.setup();
    render(
      <FilterBar
        options={options}
        value={null}
        searchValue="fixed"
        searchLabel="Suche"
        optionsLabel="Kategorie"
      />
    );
    await user.type(screen.getByRole("searchbox", { name: "Suche" }), "x");
    expect(screen.getByRole("searchbox")).toHaveValue("fixed");
    await user.click(screen.getByRole("radio", { name: "Guides" }));
    expect(screen.getByRole("radio", { name: "Guides" })).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("radiogroup", { name: "Kategorie" })).toBeInTheDocument();
  });

  it("keeps the status region in place while it is empty", () => {
    const { rerender } = render(<FilterBar status={null} actions={<button>Sort</button>} />);
    const region = screen.getByRole("status");
    expect(region).toBeEmptyDOMElement();
    expect(screen.queryByRole("radiogroup")).toBeNull();
    rerender(<FilterBar status="3 articles" actions={<button>Sort</button>} />);
    expect(screen.getByRole("status")).toBe(region);
    expect(region).toHaveTextContent("3 articles");
    expect(screen.getByRole("button", { name: "Sort" })).toBeInTheDocument();
  });

  it("puts finer filters in a panel, and counts them on its button", async () => {
    const user = userEvent.setup();
    const onFiltersReset = vi.fn();
    render(
      <FilterBar
        filters={<input aria-label="City" />}
        activeFilters={2}
        onFiltersReset={onFiltersReset}
      />
    );
    const button = screen.getByRole("button", { name: /Filters.*2 set/ });
    expect(button).toHaveAttribute("aria-expanded", "false");
    await user.click(button);
    expect(await screen.findByRole("dialog", { name: "Filters" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "City" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(onFiltersReset).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("has nothing to reset when no filter is set", async () => {
    const user = userEvent.setup();
    render(<FilterBar filters="Fields" onFiltersReset={() => undefined} filtersLabel="More" />);
    await user.click(screen.getByRole("button", { name: "More" }));
    expect(await screen.findByRole("button", { name: "Reset" })).toBeDisabled();
  });
});
