import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { NotificationList, type NotificationItem } from "uireload/components/notification-list";

const items: NotificationItem[] = [
  { id: "a", title: "Paid", unread: true, group: "Today", time: "Now", dateTime: "2026-03-15" },
  { id: "b", title: "Exported", unread: true, group: "Today", description: "Ready to download" },
  { id: "c", title: "Welcome", group: "Earlier", href: "#welcome" },
];

describe("NotificationList", () => {
  it("counts what is new, in groups", () => {
    const { container, rerender } = render(<NotificationList items={items} />);
    expect(screen.getByRole("region", { name: "Notifications" })).toBeInTheDocument();
    expect(screen.getByText("2 unread")).toBeInTheDocument();
    expect(
      [...container.querySelectorAll(".uir-notification-list__group")].map((n) => n.textContent)
    ).toEqual(["Today", "Earlier"]);
    expect(screen.getByText("Paid")).toHaveTextContent("Unread: Paid");
    expect(container.querySelector("time")).toHaveAttribute("datetime", "2026-03-15");
    rerender(<NotificationList items={items.slice(1)} />);
    expect(screen.getByText("1 unread")).toBeInTheDocument();
  });

  it("reports a press, and reads it once", async () => {
    const onRead = vi.fn();
    const onSelect = vi.fn();
    render(<NotificationList items={items} onRead={onRead} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole("button", { name: /Unread: Paid/ }));
    await userEvent.click(screen.getByRole("link", { name: "Welcome" }));
    expect(onSelect.mock.calls).toEqual([["a"], ["c"]]);
    expect(onRead).toHaveBeenCalledExactlyOnceWith("a");
  });

  it("keeps focus in the list when a notification goes", async () => {
    const Inbox = () => {
      const [shown, setShown] = useState(items);
      return (
        <NotificationList
          items={shown}
          onDismiss={(id) => setShown(shown.filter((item) => item.id !== id))}
        />
      );
    };
    render(<Inbox />);
    const dismiss = () => screen.getAllByRole("button", { name: "Dismiss" });
    expect(dismiss()[0]).toHaveAccessibleDescription("Unread: Paid");
    await userEvent.click(dismiss()[0]!);
    expect(dismiss()[0]).toHaveFocus();
    expect(dismiss()[0]).toHaveAccessibleDescription("Unread: Exported");
    await userEvent.click(dismiss()[0]!);
    expect(screen.getByRole("link", { name: "Welcome" })).toHaveFocus();
    await userEvent.click(dismiss()[0]!);
    expect(screen.getByRole("region")).toHaveFocus();
    expect(screen.getByText("Nothing new")).toBeInTheDocument();
  });

  it("marks everything as read", async () => {
    const onReadAll = vi.fn();
    const { rerender } = render(<NotificationList items={items} onReadAll={onReadAll} />);
    await userEvent.click(screen.getByRole("button", { name: "Mark all as read" }));
    expect(onReadAll).toHaveBeenCalledOnce();
    rerender(<NotificationList items={[items[2]!]} onReadAll={onReadAll} />);
    expect(screen.getByRole("button", { name: "Mark all as read" })).toBeDisabled();
  });

  it("shows placeholders while loading, and your own empty state", () => {
    const { rerender } = render(<NotificationList items={items} loading />);
    expect(screen.getByRole("region")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("Paid")).toBeNull();
    rerender(
      <NotificationList items={[]} emptyState="All clear" footer="See all" maxHeight={300} />
    );
    expect(screen.getByText("All clear")).toBeInTheDocument();
    expect(screen.getByText("See all")).toBeInTheDocument();
  });
});
