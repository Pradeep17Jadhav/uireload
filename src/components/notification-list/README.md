# NotificationList

A list of notifications: what happened, when, and whether it was read.

A ready-made block, built on `Avatar`, `Badge`, `Button`, `EmptyState`, `IconButton`, `List`, `Skeleton` and `Text`.

```tsx
<NotificationList
  items={[
    { id: "1", title: "Invoice 1042 was paid", time: "5 minutes ago", unread: true },
    { id: "2", title: "Your export is ready", time: "Yesterday", href: "/exports/7" },
  ]}
  onRead={markAsRead}
  onReadAll={markAllAsRead}
  onDismiss={remove}
/>
```

## Usage

- The list does not change `items`. Do that in `onRead`, `onReadAll` and `onDismiss`.
- Each callback also adds its button. Leave one out and its button is not there.
- An item is a link with `href`, and `target` and `rel`, and a button with `onSelect`. Pressing an unread one also calls `onRead`.
- `actions` hold buttons under the text, such as "Accept" and "Decline".
- `group` puts a heading where the group changes: "Today", "Earlier".
- `maxHeight` scrolls the list, for one in a `Popover`.
- For a message that goes away, use `Toaster`.

## Props

| Prop            | Type                          | Default           | Notes                                                                                          |
| --------------- | ----------------------------- | ----------------- | ---------------------------------------------------------------------------------------------- |
| `items`         | `readonly NotificationItem[]` | —                 | The notifications, newest first.                                                               |
| `title`         | `ReactNode`                   | `"Notifications"` | The heading.                                                                                   |
| `titleAs`       | `ElementType`                 | `"h2"`            | Element of the heading.                                                                        |
| `headerActions` | `ReactNode`                   | —                 | At the end of the heading's line, such as a link to the settings.                              |
| `onRead`        | `((id: string) => void)`      | —                 | Called when an unread notification is pressed or marked as read. Set `unread` to false for it. |
| `onReadAll`     | `(() => void)`                | —                 | Adds "Mark all as read", and is called by it.                                                  |
| `onDismiss`     | `((id: string) => void)`      | —                 | Adds a button that removes a notification. Take it out of `items`.                             |
| `onSelect`      | `((id: string) => void)`      | —                 | Called with the `id` of a notification that is pressed.                                        |
| `loading`       | `boolean`                     | `false`           | Shows placeholders.                                                                            |
| `emptyState`    | `ReactNode`                   | —                 | Shown when there is nothing.                                                                   |
| `footer`        | `ReactNode`                   | —                 | Under the list, such as "See all".                                                             |
| `maxHeight`     | `number \| string`            | —                 | The height after which the list scrolls.                                                       |
| `linkComponent` | `ElementType`                 | `"a"`             | Component for the links, such as your router's.                                                |
| `messages`      | `Messages`                    | —                 | Replaces the built-in strings, for translation.                                                |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-notification-list                  data-scroll
.uir-notification-list__item            data-unread
.uir-notification-list__media
.uir-notification-list__copy
.uir-notification-list__item-title
.uir-notification-list__description
.uir-notification-list__time
.uir-notification-list__row
.uir-notification-list__main
.uir-notification-list__tools
.uir-notification-list__actions
.uir-notification-list__header
.uir-notification-list__title
.uir-notification-list__header-actions
.uir-notification-list__loading
.uir-notification-list__list
.uir-notification-list__group
.uir-notification-list__footer
```

Variables (read, never declared): `--uir-notification-list-inset`, `--uir-notification-list-mark`, `--uir-notification-list-max-height`, `--uir-notification-list-unread`.

## Keyboard

- `Tab` goes through the items and their buttons.
- After an item is marked as read or removed, the focus stays at the same place in the list.

## Accessibility

- The root is a region named by the title. The number of unread items is read with it.
- An unread item says so in words, and has a dot as well as a tint.
- The buttons to mark and remove are described by the title of their item.
- New items are not announced. Send a `toast` for one that cannot wait.

## Gaps

- Items are not grouped by themselves. Give each its `group`, in the order you want.
