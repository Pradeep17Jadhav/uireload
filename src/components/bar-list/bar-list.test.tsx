import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { BarList } from "uireload/components/bar-list";

const ITEMS = [
  { id: "food", label: "Food", value: 25 },
  { id: "rent", label: "Rent", value: 75 },
  { id: "books", label: "Books", value: 0 },
];
const names = () =>
  within(screen.getByRole("list", { name: "Spending" }))
    .getAllByRole("listitem")
    .map((item) => item.textContent);

describe("BarList", () => {
  it("puts the largest first, or keeps the order", () => {
    const { rerender } = render(<BarList label="Spending" items={ITEMS} />);
    expect(names()[0]).toContain("Rent");
    rerender(<BarList label="Spending" items={ITEMS} order="none" />);
    expect(names()[0]).toContain("Food");
  });

  it("writes amounts and shares", () => {
    render(<BarList label="Spending" items={ITEMS} showShare formatValue={(v) => `€${v}`} />);
    expect(names()[0]).toContain("€75");
    expect(names()[0]).toContain("75%");
  });

  it("shows the rest at a press", async () => {
    const user = userEvent.setup();
    render(<BarList label="Spending" items={ITEMS} limit={1} />);
    expect(names()).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Show 2 more" }));
    expect(names()).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "Show less" }));
    expect(names()).toHaveLength(1);
  });

  it("has buttons and links", async () => {
    const user = userEvent.setup();
    const onItemClick = vi.fn();
    render(
      <BarList
        label="Spending"
        items={[...ITEMS, { id: "fuel", label: "Fuel", value: 5, href: "/fuel" }]}
        onItemClick={onItemClick}
      />
    );
    await user.click(screen.getByRole("button", { name: "Rent" }));
    expect(onItemClick).toHaveBeenCalledWith("rent");
    expect(screen.getByRole("link", { name: "Fuel" })).toHaveAttribute("href", "/fuel");
  });

  it("shows `empty` without items", () => {
    render(<BarList label="Spending" items={[]} empty="Nothing spent" />);
    expect(screen.getByText("Nothing spent")).toBeInTheDocument();
  });
});
