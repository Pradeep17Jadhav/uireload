/** The example screens of the documentation work, and pass the same accessibility check as the components. */

import { composeStories } from "@storybook/react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { describe, expect, it } from "vitest";

import * as stories from "../.storybook/examples/screens.stories";

const Screens = composeStories(stories);

describe("the example screens", () => {
  it.each(Object.entries(Screens))("%s has no accessibility violations", async (_, Screen) => {
    const { container } = render(<Screen />);
    const { violations } = await axe.run(container, {
      rules: { region: { enabled: false }, "heading-order": { enabled: false } },
    });
    expect(violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
  });

  it("counts the price of the stay", async () => {
    render(<Screens.BookingAStay />);
    expect(screen.getByText("€550")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("radio", { name: "Garden view" }));
    expect(screen.getAllByText("€470")).toHaveLength(2);
  });
});
