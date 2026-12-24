import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StatGroup } from "uireload/components/stat-group";

describe("StatGroup", () => {
  const items = [
    { value: "18", label: "tools" },
    { value: "0", label: "accounts", description: "ever", icon: <svg data-testid="icon" /> },
    { value: "100%", label: "local" },
  ];

  it("is a definition list with each term before its figure", () => {
    const { container } = render(<StatGroup items={items} />);
    const cells = [...container.querySelectorAll("dl > div")];
    expect(cells).toHaveLength(3);
    expect(cells.map((cell) => cell.firstElementChild?.tagName)).toEqual(["DT", "DT", "DT"]);
    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual([
      "tools",
      "accounts",
      "local",
    ]);
    expect(cells[1]).toHaveTextContent("ever");
    expect(screen.getByTestId("icon").parentElement).toHaveAttribute("aria-hidden", "true");
  });

  it.each([
    [1, "1"],
    [3, "3"],
    [4, "4"],
    [5, "4"],
    [6, "3"],
    [8, "4"],
  ])("lays %i items out in %s columns by default", (count, columns) => {
    const many = Array.from({ length: count }, (_, i) => ({ value: i, label: `l${i}` }));
    render(<StatGroup data-testid="g" items={many} />);
    expect(screen.getByTestId("g")).toHaveAttribute("data-columns", columns);
  });

  it("renders with no items", () => {
    render(<StatGroup data-testid="g" items={[]} />);
    expect(screen.getByTestId("g")).toHaveAttribute("data-columns", "1");
  });

  it("exposes its props as data attributes, on a Tile that takes root props", () => {
    const ref = { current: null as HTMLElement | null };
    render(
      <StatGroup
        ref={ref}
        data-testid="g"
        items={items}
        layout="plain"
        columns={2}
        align="start"
        size="lg"
        tone="success"
        className="mine"
        classNames={{ value: "big" }}
      />
    );
    const root = screen.getByTestId("g");
    expect(ref.current).toBe(root);
    expect(root).toHaveClass("uir-tile", "uir-stat-group", "mine");
    for (const [name, value] of Object.entries({
      layout: "plain",
      columns: "2",
      align: "start",
      size: "lg",
      tone: "success",
    })) {
      expect(root).toHaveAttribute(`data-${name}`, value);
    }
    expect(screen.getByText("18")).toHaveClass("uir-stat-group__value", "big");
  });

  it("shows how a figure changed, and a chart under it", () => {
    render(
      <StatGroup
        items={[
          {
            value: "31",
            label: "costs",
            trend: 4,
            lowerIsBetter: true,
            chart: <i data-testid="chart" />,
          },
          { value: "12", label: "orders", trend: "new" },
        ]}
      />
    );
    expect(screen.getByText("Up 4%").parentElement).toHaveAttribute("data-tone", "danger");
    expect(screen.getByText("new")).toBeInTheDocument();
    expect(screen.getByTestId("chart").closest("dd")).not.toBeNull();
  });

  it("shows placeholders while it loads", () => {
    const { container } = render(<StatGroup items={items} loading />);
    expect(screen.queryByText("18")).toBeNull();
    expect(screen.getByText("tools")).toBeInTheDocument();
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
  });
});

describe("StatGroup: cards and hints", () => {
  it("explains a figure on its label, which takes the focus for it", () => {
    render(
      <StatGroup
        layout="cards"
        columns={6}
        items={[{ value: "62%", label: "Win rate", hint: "Of all closed trades" }]}
      />
    );
    expect(screen.getByText("Win rate").closest("[tabindex='0']")).not.toBeNull();
    expect(screen.getByText("Of all closed trades")).toHaveAttribute("role", "tooltip");
    const root = screen.getByText("Win rate").closest(".uir-stat-group");
    expect(root).toHaveAttribute("data-layout", "cards");
    expect(root).toHaveAttribute("data-columns", "6");
  });
});
