import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Stack } from "uireload/components/stack";

describe("Stack", () => {
  it("stacks with a gap in space units", () => {
    render(
      <Stack direction="row" spacing={1.5} alignItems="center" wrap data-testid="s">
        <span>a</span>
        <span>b</span>
      </Stack>
    );
    const stack = screen.getByTestId("s");
    expect(stack).toHaveAttribute("data-direction", "row");
    expect(stack.style.gap).toBe("calc(var(--uir-space) * 1.5)");
    expect(stack.style.alignItems).toBe("center");
    expect(stack).toHaveAttribute("data-wrap", "");
  });

  it("puts a divider between children, and renders the element asked for", () => {
    render(
      <Stack as="ul" divider={<hr />} stackBelowSm data-testid="s">
        <li>a</li>
        {null}
        <li>b</li>
        <li>c</li>
      </Stack>
    );
    const stack = screen.getByTestId("s");
    expect(stack.tagName).toBe("UL");
    expect(stack.querySelectorAll("hr")).toHaveLength(2);
    expect(stack).toHaveAttribute("data-stack-below-sm", "");
  });
});

describe("Stack: a value for each width", () => {
  it("fills the widths that are left out from the one before", () => {
    render(
      <Stack data-testid="stack" direction={{ sm: "row" }} spacing={{ xs: 1, md: "2px" }}>
        a
      </Stack>
    );
    const { style } = screen.getByTestId("stack");
    expect(style.getPropertyValue("--uir-stack-direction-xs")).toBe("column");
    expect(style.getPropertyValue("--uir-stack-direction-xl")).toBe("row");
    expect(style.getPropertyValue("--uir-stack-gap-sm")).toBe("calc(var(--uir-space) * 1)");
    expect(style.getPropertyValue("--uir-stack-gap-lg")).toBe("2px");
    expect(style.gap).toBe("");
  });
});
