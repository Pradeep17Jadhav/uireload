import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CheckList } from "uireload/components/check-list";

describe("CheckList", () => {
  it("lists strings and objects, each with a hidden tick", () => {
    const { container } = render(
      <CheckList items={["Offline", { id: "s", content: "Support", description: "By email" }]} />
    );
    const items = screen.getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual(["Offline", "SupportBy email"]);
    expect(container.querySelectorAll('[aria-hidden="true"].uir-check-list__icon')).toHaveLength(2);
    expect(screen.getByRole("list")).toHaveAttribute("data-tone", "success");
  });

  it("takes an icon for the list and one for an item", () => {
    render(
      <CheckList
        icon={<svg data-testid="all" />}
        items={["a", { content: "b", icon: <svg data-testid="one" /> }]}
      />
    );
    expect(screen.getAllByTestId("all")).toHaveLength(1);
    expect(screen.getAllByTestId("one")).toHaveLength(1);
  });

  it("has columns only when vertical", () => {
    const { rerender } = render(<CheckList items={["a"]} columns={2} />);
    expect(screen.getByRole("list")).toHaveAttribute("data-columns", "2");
    rerender(<CheckList items={["a"]} columns={2} orientation="horizontal" />);
    expect(screen.getByRole("list")).not.toHaveAttribute("data-columns");
  });
});
