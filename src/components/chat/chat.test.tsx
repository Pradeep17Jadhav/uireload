import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Chat, type ChatMessage } from "uireload/components/chat";

const items: ChatMessage[] = [
  { id: "1", from: "other", author: "Asha", content: "Hello", dateTime: "2026-03-14T10:00" },
  {
    id: "2",
    from: "other",
    author: "Asha",
    content: "Are you there?",
    dateTime: "2026-03-14T10:01",
  },
  { id: "3", from: "me", content: "Yes", dateTime: "2026-03-14T10:20", status: "read" },
  { id: "4", from: "system", content: "Asha left", dateTime: "2026-03-15T09:00" },
];
const message = (text: string) => screen.getByText(text).closest(".uir-chat__message");

/** jsdom has no layout, so the sizes of the scroller are set by hand. */
function measure(node: HTMLElement, sizes: { scrollHeight: number; clientHeight: number }) {
  for (const [key, value] of Object.entries(sizes))
    Object.defineProperty(node, key, { value, configurable: true });
}

describe("Chat", () => {
  it("is a named region that the keyboard can scroll", () => {
    const { rerender } = render(<Chat items={items} />);
    expect(screen.getByRole("region", { name: "Conversation" })).toHaveAttribute("tabindex", "0");
    rerender(<Chat items={items} label="Support" loadingEarlier />);
    expect(screen.getByRole("region", { name: "Support" })).toHaveAttribute("aria-busy", "true");
  });

  it("groups what one writer sends in a row, and always says who it was", () => {
    render(<Chat items={items} groupWithin={5} />);
    expect(message("Hello")).toHaveAttribute("data-starts");
    expect(message("Hello")).not.toHaveAttribute("data-ends");
    expect(message("Are you there?")).not.toHaveAttribute("data-starts");
    expect(message("Are you there?")).toHaveAttribute("data-ends");
    expect(within(message("Yes") as HTMLElement).getByText("You")).toHaveClass(
      "uir-visually-hidden"
    );
    expect(within(message("Are you there?") as HTMLElement).getByText("Asha")).toHaveClass(
      "uir-visually-hidden"
    );
  });

  it("starts a new group after a pause", () => {
    render(<Chat items={items.slice(0, 2)} groupWithin={0.5} />);
    expect(message("Are you there?")).toHaveAttribute("data-starts");
  });

  it("names each day once, also when a message between has no date", () => {
    const { container, rerender } = render(
      <Chat
        locale="en-GB"
        items={[
          items[0] as ChatMessage,
          { id: "x", from: "system", content: "Ben joined" },
          items[2] as ChatMessage,
          items[3] as ChatMessage,
        ]}
      />
    );
    const days = () =>
      [...container.querySelectorAll(".uir-chat__day")].map((day) =>
        day.textContent?.replace(",", "")
      );
    expect(days()).toEqual(["Saturday 14 March 2026", "Sunday 15 March 2026"]);
    rerender(<Chat items={items} showDays={false} />);
    expect(days()).toEqual([]);
  });

  it("says how far a message has come, and offers to send a failed one again", async () => {
    const onRetry = vi.fn();
    const failed: ChatMessage = { id: "f", from: "me", content: "Lost", status: "failed" };
    render(<Chat items={[...items, failed]} onRetry={onRetry} />);
    expect(screen.getByText("Read")).toHaveClass("uir-visually-hidden");
    expect(screen.getByText("Not sent")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledWith(failed);
  });

  it("draws the content and the buttons of an app", () => {
    render(
      <Chat
        items={items.slice(0, 1)}
        renderMessage={(item) => <strong>{String(item.id)}!</strong>}
        renderActions={() => <button type="button">Copy</button>}
        header={<h2>Support</h2>}
        composer={<input aria-label="Write" />}
      />
    );
    expect(screen.getByText("1!").tagName).toBe("STRONG");
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Support" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Write" })).toBeInTheDocument();
  });

  it("shows where the unread ones start, the waiting, the emptiness and the typing", () => {
    const { container, rerender } = render(<Chat items={items} unreadFrom="3" />);
    expect(screen.getByText("New messages")).toBeInTheDocument();
    rerender(<Chat items={[]} loading />);
    expect(screen.getByText("Loading messages")).toBeInTheDocument();
    rerender(<Chat items={[]} />);
    expect(screen.getByText("No messages yet")).toBeInTheDocument();
    rerender(<Chat items={[]} empty="Say hello" />);
    expect(screen.getByText("Say hello")).toBeInTheDocument();
    rerender(<Chat items={[]} typing="Asha is typing" />);
    expect(container.querySelector(".uir-chat__dots")).toBeInTheDocument();
    expect(screen.queryByText("No messages yet")).not.toBeInTheDocument();
  });

  it("reads new messages of others out, and not the user's own", async () => {
    const { rerender } = render(<Chat items={items} />);
    const live = () =>
      [...document.querySelectorAll("[aria-live]")].map((node) => node.textContent).join(" ");
    rerender(<Chat items={[...items, { id: "5", from: "me", content: "Mine" }]} />);
    rerender(
      <Chat
        items={[
          ...items,
          { id: "5", from: "me", content: "Mine" },
          { id: "6", from: "other", author: "Ben", content: "I am here now" },
        ]}
      />
    );
    await vi.waitFor(() => expect(live()).toContain("I am here now"));
    expect(live()).not.toContain("Mine");
  });

  it("waits with reading an answer until it is whole", async () => {
    const answer = (content: string, streaming: boolean): ChatMessage[] => [
      ...items,
      { id: "9", from: "other", author: "Bot", content, streaming },
    ];
    const { container, rerender } = render(<Chat items={items} />);
    const live = () =>
      [...document.querySelectorAll("[aria-live]")].map((node) => node.textContent).join(" ");
    rerender(<Chat items={answer("It costs", true)} />);
    expect(container.querySelector(".uir-chat__cursor")).toBeInTheDocument();
    await act(() => new Promise((done) => setTimeout(done, 150)));
    expect(live()).not.toContain("It costs");
    rerender(<Chat items={answer("It costs five euros", false)} />);
    await vi.waitFor(() => expect(live()).toContain("It costs five euros"));
  });

  it("asks once for earlier messages near the top", () => {
    const onLoadEarlier = vi.fn();
    const { rerender } = render(<Chat items={items} onLoadEarlier={onLoadEarlier} />);
    const scroller = screen.getByRole("region");
    measure(scroller, { scrollHeight: 2000, clientHeight: 300 });
    scroller.scrollTop = 900;
    fireEvent.scroll(scroller);
    expect(onLoadEarlier).not.toHaveBeenCalled();
    scroller.scrollTop = 10;
    fireEvent.scroll(scroller);
    scroller.scrollTop = 5;
    fireEvent.scroll(scroller);
    expect(onLoadEarlier).toHaveBeenCalledTimes(1);
    rerender(<Chat items={items} />);
    expect(screen.queryByRole("button", { name: "Show earlier messages" })).toBeNull();
  });

  it("offers the way back to the end, and counts what came in the meantime", () => {
    const onAtLatestChange = vi.fn();
    const { rerender } = render(<Chat items={items} onAtLatestChange={onAtLatestChange} />);
    const scroller = screen.getByRole("region");
    measure(scroller, { scrollHeight: 2000, clientHeight: 300 });
    scroller.scrollTop = 1700;
    fireEvent.scroll(scroller);
    scroller.scrollTop = 400;
    fireEvent.scroll(scroller);
    expect(onAtLatestChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("button", { name: "Latest messages" })).toBeInTheDocument();
    rerender(
      <Chat
        items={[...items, { id: "7", from: "other", content: "New" }]}
        onAtLatestChange={onAtLatestChange}
      />
    );
    expect(screen.getByRole("button", { name: "1 new message" })).toBeInTheDocument();
    expect(scroller.scrollTop).toBe(400);
  });
});

describe("Chat: another conversation", () => {
  const talk = (id: string): ChatMessage[] => [
    { id: `${id}-1`, from: "other", content: `${id} first` },
    { id: `${id}-2`, from: "other", content: `${id} second` },
  ];

  it("starts at its end, with nothing read out as new", async () => {
    vi.useFakeTimers();
    try {
      const { rerender } = render(<Chat items={talk("a")} />);
      rerender(<Chat items={talk("b")} />);
      await act(() => vi.advanceTimersByTimeAsync(1000));
      expect(document.querySelector("[data-fresh]")).toBeNull();
      const said = [...document.querySelectorAll("[aria-live]")].map((node) => node.textContent);
      expect(said.join(" ")).not.toContain("b first");
      rerender(<Chat items={[...talk("b"), { id: "b-3", from: "other", content: "b third" }]} />);
      expect(document.querySelectorAll("[data-fresh]")).toHaveLength(1);
    } finally {
      vi.useRealTimers();
    }
  });
});
