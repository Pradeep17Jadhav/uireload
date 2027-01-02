import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Grid } from "uireload/components/grid";

describe("Grid", () => {
  it("lays out a container with gaps from spacing", () => {
    render(
      <Grid container spacing={2} data-testid="c">
        <Grid xs={12} sm={6} data-testid="a">
          A
        </Grid>
      </Grid>
    );
    const container = screen.getByTestId("c");
    expect(container).toHaveAttribute("data-container", "");
    expect(container.style.columnGap).toBe("calc(var(--uir-space) * 2)");
    const item = screen.getByTestId("a");
    expect(item).toHaveAttribute("data-item", "");
    expect(item).toHaveAttribute("data-xs", "span");
    expect(item).toHaveAttribute("data-sm", "span");
    expect(item.style.getPropertyValue("--uir-grid-xs")).toBe("12");
    expect(item.style.getPropertyValue("--uir-grid-sm")).toBe("6");
    expect(item.style.getPropertyValue("--uir-grid-parent-columns")).toBe("12");
    expect(item.style.getPropertyValue("--uir-grid-parent-gap")).toBe("calc(var(--uir-space) * 2)");
  });

  it("takes responsive size objects, auto, grow, and true for grow", () => {
    render(
      <Grid container columns={8}>
        <Grid size={{ xs: "auto", md: 4 }} data-testid="a" />
        <Grid xs data-testid="b" />
        <Grid size="grow" offset={{ md: 2 }} data-testid="c" />
      </Grid>
    );
    const a = screen.getByTestId("a");
    expect(a).toHaveAttribute("data-xs", "auto");
    expect(a).toHaveAttribute("data-md", "span");
    expect(a.style.getPropertyValue("--uir-grid-parent-columns")).toBe("8");
    expect(screen.getByTestId("b")).toHaveAttribute("data-xs", "grow");
    const c = screen.getByTestId("c");
    expect(c).toHaveAttribute("data-offset-md", "");
    expect(c.style.getPropertyValue("--uir-grid-offset-md")).toBe("2");
  });

  it("is not an item outside a container, and renders the element asked for", () => {
    render(
      <Grid as="section" item xs={6} data-testid="x">
        x
      </Grid>
    );
    const node = screen.getByTestId("x");
    expect(node.tagName).toBe("SECTION");
    expect(node).not.toHaveAttribute("data-item");
    expect(node).not.toHaveAttribute("item");
  });

  it("takes a spacing per breakpoint, which the next ones up keep", () => {
    render(
      <Grid container spacing={{ xs: 1, md: 3 }} rowSpacing="4px" data-testid="c">
        <Grid container size={6} spacing={5} data-testid="a" />
      </Grid>
    );
    const style = (id: string) => screen.getByTestId(id).style;
    const gap = (times: number) => `calc(var(--uir-space) * ${times})`;

    expect(screen.getByTestId("c")).toHaveAttribute("data-spacing", "responsive");
    expect(style("c").columnGap).toBe("");
    expect(style("c").getPropertyValue("--uir-grid-column-gap-sm")).toBe(gap(1));
    expect(style("c").getPropertyValue("--uir-grid-column-gap-xl")).toBe(gap(3));
    expect(style("c").getPropertyValue("--uir-grid-row-gap-md")).toBe("4px");

    // An item that is a container too measures with the gap around it, and has its own inside.
    expect(screen.getByTestId("a")).toHaveAttribute("data-parent-spacing", "responsive");
    expect(style("a").getPropertyValue("--uir-grid-parent-gap-md")).toBe(gap(3));
    expect(style("a").columnGap).toBe(gap(5));
  });
});
