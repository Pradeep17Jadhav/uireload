import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Box } from "uireload/components/box";

describe("Box", () => {
  it("turns shorthands into logical inline styles", () => {
    render(
      <Box display="flex" alignItems="center" gap={1} px={2} my="4px" width="50%" data-testid="b">
        x
      </Box>
    );
    const box = screen.getByTestId("b");
    expect(box).toHaveClass("uir-box");
    expect(box.style.display).toBe("flex");
    expect(box.style.alignItems).toBe("center");
    expect(box.style.gap).toBe("calc(var(--uir-space) * 1)");
    expect(box.style.paddingInline).toBe("calc(var(--uir-space) * 2)");
    expect(box.style.marginBlock).toBe("4px");
    expect(box.style.inlineSize).toBe("50%");
  });

  it("renders the element asked for and lets style win", () => {
    render(
      <Box as="section" p={1} style={{ padding: "3px" }} data-testid="b">
        x
      </Box>
    );
    const box = screen.getByTestId("b");
    expect(box.tagName).toBe("SECTION");
    expect(box.style.padding).toBe("3px");
  });
});
