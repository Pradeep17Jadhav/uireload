import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { RecordCard } from "uireload/components/record-card";

describe("RecordCard", () => {
  it("is a heading, a figure and facts with their names", () => {
    render(
      <RecordCard
        title="Everyday"
        value="€20"
        valueLabel="Balance"
        items={[{ label: "Opened", value: "2024" }]}
      />
    );
    expect(screen.getByRole("heading", { level: 3, name: "Everyday" })).toBeInTheDocument();
    expect(screen.getByText("Opened").tagName).toBe("DT");
    expect(screen.getByText("2024").tagName).toBe("DD");
  });

  it("is one link, and its buttons keep working", async () => {
    const user = userEvent.setup();
    const onMore = vi.fn();
    render(
      <RecordCard
        title="Everyday"
        href="#everyday"
        actions={
          <button type="button" onClick={onMore}>
            More
          </button>
        }
      />
    );
    expect(screen.getByRole("link", { name: "Everyday" })).toHaveAttribute("href", "#everyday");
    await user.click(screen.getByRole("button", { name: "More" }));
    expect(onMore).toHaveBeenCalledOnce();
  });

  it("is a button with `onClick`", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<RecordCard title="Everyday" onClick={onClick} />);
    await user.click(screen.getByRole("button", { name: "Everyday" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("can be ticked without being opened", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    const onClick = vi.fn();
    render(
      <RecordCard
        title="Everyday"
        selected={false}
        onSelectedChange={onSelectedChange}
        onClick={onClick}
      />
    );
    await user.click(screen.getByRole("checkbox", { name: "Select Everyday" }));
    expect(onSelectedChange).toHaveBeenCalledWith(true);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("keeps its shape while it loads", () => {
    const { container } = render(<RecordCard title="Everyday" value="€20" loading />);
    expect(screen.queryByText("€20")).toBeNull();
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
  });
});
