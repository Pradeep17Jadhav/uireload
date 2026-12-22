import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Container } from "uireload/components/container";

describe("Container", () => {
  it("caps at lg with gutters by default", () => {
    render(<Container data-testid="c">x</Container>);
    const container = screen.getByTestId("c");
    expect(container.tagName).toBe("DIV");
    expect(container).toHaveClass("uir-container");
    expect(container).toHaveAttribute("data-max-width", "lg");
    expect(container).not.toHaveAttribute("data-disable-gutters");
  });

  it("takes a width, no gutters, another element, and the root props", () => {
    const ref = { current: null as HTMLElement | null };
    render(
      <Container as="main" maxWidth="none" disableGutters className="mine" ref={ref}>
        x
      </Container>
    );
    const container = screen.getByRole("main");
    expect(container).toHaveAttribute("data-max-width", "none");
    expect(container).toHaveAttribute("data-disable-gutters", "");
    expect(container).toHaveClass("uir-container", "mine");
    expect(ref.current).toBe(container);
  });
});
