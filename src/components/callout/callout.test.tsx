import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Callout } from "uireload/components/callout";

describe("Callout", () => {
  it("is a note named by its title, and no live region", () => {
    render(
      <Callout title="Tip" titleAs="h3" actions={<a href="#more">More</a>}>
        Save often
      </Callout>
    );
    const note = screen.getByRole("note", { name: "Tip" });
    expect(note).toHaveTextContent("TipSave oftenMore");
    expect(note).not.toHaveAttribute("aria-live");
    expect(screen.getByRole("heading", { level: 3 })).toBeInTheDocument();
  });

  it("has an icon for each tone, one of your own, or none", () => {
    const { container, rerender } = render(<Callout tone="danger">Stop</Callout>);
    const icon = () => container.querySelector(".uir-callout__icon");
    expect(icon()?.querySelector("svg")).not.toBeNull();
    rerender(<Callout tone="neutral">Aside</Callout>);
    expect(icon()).toBeNull();
    rerender(<Callout icon="*">Aside</Callout>);
    expect(icon()).toHaveTextContent("*");
    rerender(<Callout icon={null}>Aside</Callout>);
    expect(icon()).toBeNull();
  });
});
