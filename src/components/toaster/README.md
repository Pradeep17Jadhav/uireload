# Toaster

Short messages about something that just happened, shown in a corner and sent from anywhere with `toast`.

```tsx
// Once, near the root of the app.
<Toaster />;

// Anywhere, inside or outside a component.
toast.success("Report saved");
toast("Report archived", { action: { label: "Undo", onClick: restore } });
void toast.promise(save(), {
  loading: "Saving",
  success: "Saved",
  error: "Could not save",
});
```

## Usage

- `toast(message, options)` returns an id. `toast.success`, `toast.error`, `toast.warning`, `toast.info` and `toast.loading` set the tone. `toast.dismiss(id)` closes one, and without an id all of them.
- Calling `toast` with an `id` that is on screen updates it in place. `toast.promise` does that for you.
- `max` are on screen at once and the rest wait their turn, so nothing is lost.
- A toast closes after 7 seconds. `duration` changes that, on the `Toaster` or on one toast, down to 5 seconds. `null` keeps it until it is closed.
- For a second place on the page, give a `Toaster` a `toasterId` and pass the same one to `toast`.
- Do not put anything in a toast that people must act on or read later. Use `Alert` on the page or `ConfirmDialog` for that. To place one message by hand, use `Snackbar`.

## Props

| Prop             | Type              | Default           | Notes                                                                                       |
| ---------------- | ----------------- | ----------------- | ------------------------------------------------------------------------------------------- |
| `placement`      | `ToastPlacement`  | `"bottom-end"`    | Corner or edge of the screen that the stack sits on.                                        |
| `max`            | `number`          | `3`               | Most toasts on screen at once. The rest wait their turn.                                    |
| `duration`       | `number \| null`  | `7000`            | Milliseconds before a toast closes, unless it sets its own. At least 5000. `null` keeps it. |
| `closable`       | `boolean`         | `true`            | Shows a close button on every toast.                                                        |
| `tinted`         | `boolean`         | `false`           | Paints the whole toast in a soft shade of its tone.                                         |
| `showProgress`   | `boolean`         | `false`           | Shows how long is left as a line along the edge.                                            |
| `pauseOnHover`   | `boolean`         | `true`            | Stops the countdown while the pointer or the focus is on the stack.                         |
| `swipeToDismiss` | `boolean`         | `true`            | Lets a finger swipe a toast away.                                                           |
| `hotkey`         | `string \| null`  | `"F8"`            | Key that moves the focus to the newest toast. `null` for none.                              |
| `toasterId`      | `string`          | —                 | Name for this toaster, when the page has more than one. Matched against `toasterId`.        |
| `label`          | `string`          | `"Notifications"` | Accessible name of the region.                                                              |
| `container`      | `Element \| null` | —                 | Where to render the stack. The end of the page by default.                                  |
| `messages`       | `Messages`        | —                 | Replaces the built-in strings, by key.                                                      |

`className`, `style`, `ref` and native attributes reach the region. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The queue is shared by every copy of the package on the page, so a micro front end can send to the host's `Toaster`.
- A message sent before the `Toaster` is there waits for it.

## CSS contract

```
.uir-toaster               data-placement
.uir-toaster__toast        data-id, data-tone, data-tinted, data-swiping
.uir-toaster__list
.uir-toaster__glyph
.uir-toaster__icon
.uir-toaster__copy
.uir-toaster__message
.uir-toaster__description
.uir-toaster__action
.uir-toaster__close
.uir-toaster__progress     data-paused
```

Variables (read, never declared): `--uir-toaster-border`, `--uir-toaster-fill`, `--uir-toaster-gap`, `--uir-toaster-inset`, `--uir-toaster-radius`, `--uir-toaster-swipe`, `--uir-toaster-text`, `--uir-toaster-width`, `--uir-toaster-z-index`.

## Keyboard

- `F8` moves the focus to the newest toast, from anywhere. `hotkey` changes the key.
- `Escape` closes the toast that has the focus, and `Tab` goes through its buttons.
- The focus returns to where it was when the last toast is left.

## On phones and tablets

- Under 600px messages take the whole width, whatever the `placement`. Top and bottom still count.
- They stay clear of the notch and the home bar.

## Accessibility

- The region is always on the page and is named "Notifications". New toasts are read out without moving the focus.
- A danger toast interrupts. The others wait for the screen reader to finish. `live` changes that for one toast.
- The countdown stops while the pointer or the focus is on the stack, and while the tab is in the background.
- An action such as "Undo" should also be possible elsewhere, because a toast goes away.
