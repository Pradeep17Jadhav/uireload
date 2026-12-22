import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ExpandableText } from "uireload/components/expandable-text";

/** jsdom has no layout, so the height of the text is given. */
function textOf(height: number) {
  vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(height);
  vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(60);
}
afterEach(() => vi.restoreAllMocks());

describe("ExpandableText", () => {
  it("has no button when the text fits", () => {
    textOf(60);
    render(<ExpandableText>Short</ExpandableText>);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("opens and closes", async () => {
    textOf(200);
    const onExpandedChange = vi.fn();
    const { container } = render(
      <ExpandableText lines={2} onExpandedChange={onExpandedChange}>
        Long
      </ExpandableText>
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--uir-expandable-text-lines")).toBe("2");
    const button = screen.getByRole("button", { name: "Show more" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById(button.getAttribute("aria-controls")!)).toHaveTextContent(
      "Long"
    );
    await userEvent.click(button);
    expect(root).toHaveAttribute("data-expanded");
    expect(button).toHaveTextContent("Show less");
    await userEvent.click(button);
    expect(onExpandedChange.mock.calls).toEqual([[true], [false]]);
  });

  it("can stay open", async () => {
    textOf(200);
    render(
      <ExpandableText hideLess moreLabel="Read it all">
        Long
      </ExpandableText>
    );
    await userEvent.click(screen.getByRole("button", { name: "Read it all" }));
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("opens when focus goes to a link in the hidden part", () => {
    textOf(200);
    const { container } = render(
      <ExpandableText as="p">
        Text <a href="#terms">Terms</a>
      </ExpandableText>
    );
    const link = screen.getByRole("link");
    link.getBoundingClientRect = () => ({ bottom: 120 }) as DOMRect;
    act(() => link.focus());
    expect(container.firstElementChild).toHaveAttribute("data-expanded");
  });

  it("keeps focus on the text when its only button goes away", async () => {
    const user = userEvent.setup();
    textOf(100);
    render(<ExpandableText hideLess>A long review</ExpandableText>);
    await user.click(screen.getByRole("button", { name: "Show more" }));
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("A long review")).toHaveFocus();
  });
});
