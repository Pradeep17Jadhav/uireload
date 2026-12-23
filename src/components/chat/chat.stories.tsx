import { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Avatar } from "uireload/components/avatar";
import { Chat, type ChatMessage } from "uireload/components/chat";
import { ChatComposer } from "uireload/components/chat-composer";
import { Chip } from "uireload/components/chip";
import { CopyButton } from "uireload/components/copy-button";
import { EmptyState } from "uireload/components/empty-state";
import { PageHeader } from "uireload/components/page-header";

const support: ChatMessage[] = [
  { id: "0", from: "system", content: "Asha joined the chat", dateTime: "2026-03-14T16:58" },
  {
    id: "1",
    from: "other",
    author: "Asha Rao",
    content: "Hello! How can I help?",
    time: "16:59",
    dateTime: "2026-03-14T16:59",
  },
  {
    id: "2",
    from: "me",
    content: "My order 2407 has not arrived yet.",
    time: "17:02",
    dateTime: "2026-03-14T17:02",
    status: "read",
  },
  {
    id: "3",
    from: "other",
    author: "Asha Rao",
    content: "I am sorry to hear that.",
    time: "17:03",
    dateTime: "2026-03-14T17:03",
  },
  {
    id: "4",
    from: "other",
    author: "Asha Rao",
    content: "It left our warehouse this morning, so it should be with you tomorrow.",
    time: "17:03",
    dateTime: "2026-03-14T17:03",
  },
  {
    id: "5",
    from: "me",
    content: "It is here. Thank you!",
    time: "09:12",
    dateTime: "2026-03-15T09:12",
    status: "delivered",
  },
];

const answers: ChatMessage[] = [
  { id: "a", from: "me", content: "Which plan fits a team of five?" },
  {
    id: "b",
    from: "other",
    author: "Assistant",
    content:
      "The Team plan. It has room for ten people, shared projects and one bill for everyone.\n\nThe Free plan stops at two people, and Business adds sign-in through your own company, which a team of five rarely needs.",
  },
  { id: "c", from: "me", content: "Can we change it later?" },
];

const long: ChatMessage[] = Array.from({ length: 30 }, (_, index) => ({
  id: `m${index}`,
  from: index % 3 === 0 ? "me" : "other",
  author: index % 3 === 0 ? undefined : "Ben Cole",
  content: `Message number ${index + 1}`,
}));

const states: ChatMessage[] = [
  { id: "1", from: "me", content: "This one was read", time: "10:01", status: "read" },
  { id: "2", from: "other", author: "Mia", content: "Got it", time: "10:02" },
  { id: "3", from: "me", content: "This one is there", time: "10:10", status: "delivered" },
  { id: "4", from: "system", content: "Mia left the chat" },
  { id: "5", from: "me", content: "This one was sent", time: "10:20", status: "sent" },
  { id: "6", from: "other", author: "Ben", content: "Hello", time: "10:21" },
  { id: "7", from: "me", content: "This one is on its way", status: "sending" },
  { id: "8", from: "other", author: "Ben", content: "Are you there?" },
  { id: "9", from: "me", content: "This one did not get through", status: "failed" },
];

const meta = {
  title: "Components/Chat",
  component: Chat,
  args: { items: support, label: "Chat with support", height: 460 },
  argTypes: {
    items: { control: false },
    composer: { control: false },
    header: { control: false },
    typingAvatar: { control: false },
    empty: { control: false },
    variant: { control: "inline-radio", options: ["bubble", "outline", "assistant", "plain"] },
    layout: { control: "inline-radio", options: ["sides", "start"] },
    avatars: { control: "inline-radio", options: ["none", "others", "all"] },
    names: { control: "inline-radio", options: ["none", "others", "all"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof Chat>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Messages in groups, a line for each day, and how far your own have come. */
export const Default: Story = {};

/** Write something. The chat follows the newest message, and answers after a moment. */
export const Live: Story = {
  render: function Live(args) {
    const [items, setItems] = useState<readonly ChatMessage[]>(support);
    const [typing, setTyping] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    return (
      <Chat
        {...args}
        items={items}
        typing={typing ? "Asha is typing" : false}
        header={
          <PageHeader
            title="Support"
            size="sm"
            meta={
              <Chip variant="status" size="sm" tone="success">
                Online
              </Chip>
            }
          />
        }
        composer={
          <ChatComposer
            suggestions={["Where is my order?", "Thank you!"]}
            onSend={({ text }) => {
              const id = String(Date.now());
              setItems((now) => [...now, { id, from: "me", content: text, status: "sent" }]);
              setTyping(true);
              clearTimeout(timer.current);
              timer.current = setTimeout(() => {
                setTyping(false);
                setItems((now) => [
                  ...now.map((item) =>
                    item.id === id ? { ...item, status: "read" as const } : item
                  ),
                  {
                    id: `${id}-answer`,
                    from: "other",
                    author: "Asha Rao",
                    content: `You wrote: ${text}`,
                  },
                ]);
              }, 1600);
            }}
          />
        }
      />
    );
  },
};

/** `variant="assistant"`: answers as plain text over the whole width, arriving word by word. */
export const Assistant: Story = {
  args: { label: "Assistant", variant: "assistant", avatars: "none", names: "none" },
  render: function Assistant(args) {
    const answer =
      "Yes. You can go up or down at any time, and you only pay for the days you used. Nothing is lost when you change: your projects, files and people stay where they are.";
    const words = answer.split(" ");
    const [shown, setShown] = useState(words.length);
    useEffect(() => {
      if (shown >= words.length) return;
      const timer = setTimeout(() => setShown(shown + 1), 70);
      return () => clearTimeout(timer);
    }, [shown, words.length]);
    const busy = shown < words.length;
    return (
      <Chat
        {...args}
        contentWidth={560}
        items={[
          ...answers,
          {
            id: "d",
            from: "other",
            author: "Assistant",
            content: words.slice(0, shown).join(" "),
            streaming: busy,
          },
        ]}
        renderActions={(message) =>
          message.from === "other" ? (
            <CopyButton
              size="sm"
              value={typeof message.content === "string" ? message.content : ""}
            />
          ) : null
        }
        composer={
          <ChatComposer
            variant="elevated"
            layout="stacked"
            placeholder="Ask anything"
            responding={busy}
            onStop={() => setShown(words.length)}
            onSend={() => setShown(1)}
            hint="Answers can be wrong. Check what matters."
          />
        }
      />
    );
  },
};

/** The same messages in a frame, and with no shapes at all, one under the other. */
export const Variants: Story = {
  render: (args) => (
    <div
      style={{
        display: "grid",
        gap: "1rem",
        gridTemplateColumns: "repeat(auto-fit, minmax(16rem, 1fr))",
      }}
    >
      <Chat {...args} label="Outline" variant="outline" />
      <Chat {...args} label="Plain" variant="plain" layout="start" avatars="all" names="all" />
    </div>
  ),
};

/** Sending, sent, delivered, read and failed. A message that failed can be sent again. */
export const States: Story = {
  args: { items: states, label: "States", size: "sm", height: 560, onRetry: () => undefined },
};

/** Scroll up for earlier messages. What is on the screen stays where it is. */
export const EarlierMessages: Story = {
  args: { label: "Long chat", variant: "outline" },
  render: function EarlierMessages(args) {
    const [from, setFrom] = useState(15);
    const [loading, setLoading] = useState(false);
    return (
      <Chat
        {...args}
        items={long.slice(from)}
        unreadFrom="m27"
        loadingEarlier={loading}
        onLoadEarlier={
          from === 0
            ? undefined
            : () => {
                setLoading(true);
                setTimeout(() => {
                  setFrom((now) => Math.max(0, now - 5));
                  setLoading(false);
                }, 900);
              }
        }
      />
    );
  },
};

const files: ChatMessage[] = [
  {
    id: "1",
    from: "other",
    author: "Mia Lang",
    avatar: <Avatar alt="" initials="ML" size="sm" tone="info" />,
    content: "Here is the plan for March.",
    attachments: <Chip size="sm">plan-march.pdf</Chip>,
    footer: (
      <Chip size="sm" variant="outlined">
        Two people liked this
      </Chip>
    ),
  },
  {
    id: "2",
    from: "me",
    content: "Looks good to me.",
    tone: "success",
    status: "read",
    time: "11:20",
  },
];

/** Files inside a message, a note under it, a picture and a colour of its own. */
export const FilesAndReactions: Story = { args: { items: files, height: 260 } };

/** Dots while somebody is writing. */
export const Typing: Story = {
  args: {
    items: files,
    height: 300,
    typing: "Mia is typing",
    typingAvatar: <Avatar alt="" initials="ML" size="sm" tone="info" />,
  },
};

/** Before the first messages are there. */
export const Loading: Story = { args: { items: [], loading: true, height: 320 } };

/** With no messages, `empty` says what to do. */
export const Empty: Story = {
  args: {
    items: [],
    height: 320,
    empty: (
      <EmptyState title="Say hello" description="Most questions are answered in a few minutes." />
    ),
    composer: <ChatComposer onSend={() => undefined} />,
  },
};

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  globals: { scheme: "dark", direction: "rtl" },
};

/** The high contrast scheme. */
export const HighContrast: Story = {
  args: { typing: true },
  globals: { scheme: "high-contrast" },
};
