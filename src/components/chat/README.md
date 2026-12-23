# Chat

A conversation that stays at its newest message, from people or from an assistant.

```tsx
<Chat
  label="Chat with support"
  height={480}
  items={[
    { id: "1", from: "other", author: "Asha", content: "How can I help?", time: "14:30" },
    { id: "2", from: "me", content: "Where is my order?", time: "14:31", status: "read" },
  ]}
  typing="Asha is typing"
  composer={<ChatComposer onSend={({ text }) => send(text)} />}
/>
```

## Usage

- `items` are the messages, oldest first, and each needs an `id` that lasts. The words of the component itself are `messages`, as everywhere.
- `from` says whose side a message is on: `me`, `other`, or `system` for a line in the middle.
- `renderMessage` draws the content your way, such as Markdown with a library of your own. `renderActions` adds buttons to each message.
- It follows the newest message while the reader is at the end. Once they scroll up it stays where they are, and a button takes them back and counts what came in.
- `onLoadEarlier` is called near the top, and what is on the screen stays where it is. Leave it out when there is nothing earlier.
- `typing` draws moving dots, with your words beside them. For an answer that arrives word by word, set `streaming` on its message instead.
- `variant="assistant"` draws answers as plain text over the whole width, and `contentWidth` keeps the lines short.
- `unreadFrom` puts a line above the first message that was not read, and `onAtLatestChange` says when the reader has seen the end.
- It fills its container. Give it a `height`, or a container that has one.

## Props

| Prop               | Type                                    | Default     | Notes                                                                                                                                                           |
| ------------------ | --------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`            | `readonly ChatMessage[]`                | —           | The messages, oldest first.                                                                                                                                     |
| `label`            | `string`                                | —           | What the conversation is: "Chat with support". Its accessible name. "Conversation" by default.                                                                  |
| `renderMessage`    | `((message: ChatMessage) => ReactNode)` | —           | Draws the content of a message, such as Markdown with a library of your own.                                                                                    |
| `renderActions`    | `((message: ChatMessage) => ReactNode)` | —           | Buttons for each message, when it has no `actions` of its own.                                                                                                  |
| `variant`          | `ChatVariant`                           | `"bubble"`  | What the messages look like.                                                                                                                                    |
| `layout`           | `"sides" \| "start"`                    | `"sides"`   | `sides` puts the user's messages at the end. `start` puts all of them at the start.                                                                             |
| `tone`             | `Tone`                                  | `"primary"` | Colour of the user's messages.                                                                                                                                  |
| `size`             | `Size`                                  | `"md"`      | Text size and space.                                                                                                                                            |
| `avatars`          | `"none" \| "others" \| "all"`           | `"others"`  | Whose pictures show.                                                                                                                                            |
| `names`            | `"none" \| "others" \| "all"`           | `"others"`  | Whose names show, over the first message of a group.                                                                                                            |
| `groupWithin`      | `number`                                | `5`         | Minutes between two messages of one writer that still are a group.                                                                                              |
| `showDays`         | `boolean`                               | `true`      | A line for each new day, from `dateTime`.                                                                                                                       |
| `unreadFrom`       | `string`                                | —           | The `id` of the first message that was not read. A line goes above it.                                                                                          |
| `typing`           | `ReactNode`                             | `false`     | Somebody is writing. `true` draws moving dots, and a text goes beside them: "Asha is typing", "Thinking".                                                       |
| `typingAvatar`     | `ReactNode`                             | —           | The picture beside the dots.                                                                                                                                    |
| `loading`          | `boolean`                               | `false`     | The first messages are on their way: draws placeholders while `items` is empty.                                                                                 |
| `onLoadEarlier`    | `(() => void)`                          | —           | There are earlier messages, and this fetches them. Called when the reader comes near the top, and by the button there. What is on the screen stays where it is. |
| `loadingEarlier`   | `boolean`                               | `false`     | Earlier messages are being fetched.                                                                                                                             |
| `empty`            | `ReactNode`                             | —           | Shown while there are no messages. An `EmptyState` fits.                                                                                                        |
| `onRetry`          | `((message: ChatMessage) => void)`      | —           | Called by "Try again" under a message with `status: "failed"`. Without it there is no button.                                                                   |
| `followLatest`     | `boolean`                               | `true`      | Stays at the newest message while the reader is there.                                                                                                          |
| `onAtLatestChange` | `((atLatest: boolean) => void)`         | —           | Called when the reader comes to the end, or leaves it. For marking messages as read.                                                                            |
| `header`           | `ReactNode`                             | —           | Above the messages, and always in view.                                                                                                                         |
| `composer`         | `ReactNode`                             | —           | Under the messages, and always in view. A `ChatComposer` fits.                                                                                                  |
| `height`           | `number \| string`                      | —           | Height of the whole chat. A number is pixels. It fills its container when left out.                                                                             |
| `contentWidth`     | `number \| string`                      | —           | Widest the messages and the composer get, in the middle of the chat. A number is pixels.                                                                        |
| `locale`           | `string`                                | —           | Language of the days. The browser's by default.                                                                                                                 |
| `messages`         | `Messages`                              | —           | Replaces the built-in strings, for translation. The messages of the chat are `items`.                                                                           |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- Messages of one writer within `groupWithin` minutes are drawn as a group: one name, one picture and one time.
- The day at the top stays in view, and the next one pushes it out.
- A message that failed stays in its place with `status: "failed"`, and `onRetry` adds a button under it.

## CSS contract

```
.uir-chat__day
.uir-chat__unread
.uir-chat__system         data-fresh, data-tone
.uir-chat__meta
.uir-chat__message        data-ends, data-fresh, data-from, data-starts, data-status, data-tone
.uir-chat__avatar
.uir-chat__column
.uir-chat__author
.uir-chat__line
.uir-chat__bubble
.uir-chat__text           data-plain, data-streaming
.uir-chat__cursor
.uir-chat__attachments
.uir-chat__actions
.uir-chat__footer
.uir-chat__error
.uir-chat__status         data-status
.uir-chat__waiting
.uir-chat                 data-layout, data-size, data-uir-said, data-uir-value, data-variant
.uir-chat__header
.uir-chat__frame
.uir-chat__scroller
.uir-chat__list
.uir-chat__earlier
.uir-chat__empty
.uir-chat__section
.uir-chat__typing         data-ends, data-from, data-starts
.uir-chat__dots
.uir-chat__typing-text
.uir-chat__latest-place   data-shown
.uir-chat__latest
.uir-chat__composer
```

Variables (read, never declared): `--uir-chat-bubble-border`, `--uir-chat-content-width`, `--uir-chat-fill`, `--uir-chat-message-width`, `--uir-chat-other-fill`, `--uir-chat-other-text`, `--uir-chat-own-fill`, `--uir-chat-own-text`, `--uir-chat-radius`.

## Keyboard

- `Tab` reaches the messages, and the arrow keys, `Page Up`, `Page Down`, `Home` and `End` scroll them.
- The buttons of a message show when `Tab` reaches them.

## Accessibility

- The messages are a region with the name in `label`.
- New messages of others are read out, and so are the dots, by name. The user's own are not. A message with `streaming` is read once it is whole.
- Who wrote a message is always there to hear, also where the side alone shows it.
- How far a message has come is a word as well as a sign.

## Gaps

- Every message is in the page. Load long conversations in parts with `onLoadEarlier`.
- A `dateTime` with a time zone is counted in the zone of the computer. A page drawn on a server in another zone can place a message on another day at first. Write local times without a zone to avoid it.
