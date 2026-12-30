import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Avatar } from "uireload/components/avatar";
import { AvatarGroup } from "uireload/components/avatar-group";

const people = ["Asha Rao", "Ben Cole", "Chen Wu", "Dina Roy", "Eli Fox"].map((name) => (
  <Avatar key={name} alt={name} initials={name[0]} />
));

describe("AvatarGroup", () => {
  it("shows everyone when there is no limit", () => {
    render(<AvatarGroup label="Team">{people}</AvatarGroup>);
    expect(screen.getByRole("group", { name: "Team" })).toBeInTheDocument();
    expect(screen.getAllByRole("img")).toHaveLength(5);
    expect(screen.queryByText(/^\+/)).toBeNull();
  });

  it("counts the ones it leaves out, and says so in words", () => {
    const { rerender } = render(<AvatarGroup max={3}>{people}</AvatarGroup>);
    expect(screen.getByRole("img", { name: "2 more" })).toHaveTextContent("+2");
    rerender(<AvatarGroup max={4}>{people}</AvatarGroup>);
    expect(screen.getByRole("img", { name: "1 more" })).toHaveTextContent("+1");
  });

  it("counts people it was never given", () => {
    render(
      <AvatarGroup max={2} total={40}>
        {people}
      </AvatarGroup>
    );
    expect(screen.getByText("+38")).toBeInTheDocument();
  });

  it("passes size and shape on, and an avatar's own size wins", () => {
    const { container } = render(
      <AvatarGroup size="lg" variant="rounded">
        <Avatar alt="Asha" initials="A" />
        <Avatar alt="Ben" initials="B" size="xs" />
      </AvatarGroup>
    );
    const [first, second] = container.querySelectorAll(".uir-avatar");
    expect(first).toHaveAttribute("data-size", "lg");
    expect(first).toHaveAttribute("data-variant", "rounded");
    expect(second).toHaveAttribute("data-size", "xs");
  });

  it("opens the rest from the count", async () => {
    const onMoreClick = vi.fn();
    render(
      <AvatarGroup max={1} onMoreClick={onMoreClick} renderMore={(count) => <b>{count} others</b>}>
        {people}
      </AvatarGroup>
    );
    const more = screen.getByRole("button", { name: "4 more" });
    expect(more).toHaveTextContent("4 others");
    await userEvent.click(more);
    expect(onMoreClick).toHaveBeenCalledOnce();
  });
});

describe("AvatarGroup: shape", () => {
  it("reaches the avatars that do not set their own, under either name", () => {
    const { container } = render(
      <AvatarGroup shape="square">
        <Avatar initials="A" />
        <Avatar initials="B" variant="rounded" />
        <Avatar initials="C" shape="circular" />
      </AvatarGroup>
    );
    const shapes = [...container.querySelectorAll(".uir-avatar")].map((node) =>
      node.getAttribute("data-variant")
    );
    expect(shapes).toEqual(["square", "rounded", "circular"]);
  });
});
