import { createRef } from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Icon, createIcon } from "uireload/components/icon";

describe("Icon", () => {
  it("renders content on the shared grid, decorative by default", () => {
    const { container } = render(
      <Icon>
        <path d="M4 12h16" />
      </Icon>
    );
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveClass("uir-icon");
    expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("fill", "currentColor");
    expect(svg).toHaveAttribute("data-variant", "filled");
    expect(svg.querySelector("path")).toHaveAttribute("d", "M4 12h16");
  });

  it("takes a custom viewBox, a title and a size", () => {
    const { container } = render(
      <Icon viewBox="0 0 16 16" title="Logo" size="lg">
        <circle cx="8" cy="8" r="6" />
      </Icon>
    );
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("viewBox", "0 0 16 16");
    expect(svg).toHaveAttribute("role", "img");
    expect(svg.querySelector("title")?.textContent).toBe("Logo");
    expect(svg).toHaveAttribute("data-size", "lg");
  });

  it("uses the set's line tuning when outlined", () => {
    const { container } = render(
      <Icon variant="outlined">
        <path d="M4 12h16" />
      </Icon>
    );
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("fill", "none");
    expect(svg).toHaveAttribute("stroke", "currentColor");
    expect(svg).toHaveAttribute("stroke-width", "1.75");
  });

  it("forwards the ref and extra attributes", () => {
    const ref = createRef<SVGSVGElement>();
    const { container } = render(
      <Icon ref={ref} className="mine" data-testid="x">
        <path d="M4 12h16" />
      </Icon>
    );
    expect(ref.current).toBe(container.querySelector("svg"));
    expect(ref.current).toHaveClass("uir-icon", "mine");
    expect(ref.current).toHaveAttribute("data-testid", "x");
  });
});

describe("createIcon", () => {
  it("makes a named, reusable icon component", () => {
    const Candle = createIcon("Candle", <path d="M11 4h2v16h-2z" />);
    expect(Candle.displayName).toBe("Candle");
    const { container } = render(<Candle size="2rem" title="Candles" />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("role", "img");
    expect(svg.getAttribute("style")).toContain("inline-size: 2rem");
  });

  it("supports the outlined variant and a viewBox", () => {
    const Ring = createIcon("Ring", <circle cx="8" cy="8" r="6" />, {
      variant: "outlined",
      viewBox: "0 0 16 16",
    });
    const { container } = render(<Ring />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("viewBox", "0 0 16 16");
    expect(svg).toHaveAttribute("stroke-width", "1.75");
  });
});
