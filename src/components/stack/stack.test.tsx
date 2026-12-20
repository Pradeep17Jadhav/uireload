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
