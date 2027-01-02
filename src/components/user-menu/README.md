# UserMenu

The signed-in user's picture, which opens their account links and "Sign out".

A ready-made block, built on `Avatar`, `Button`, `List`, `Popover` and `Text`.

```tsx
<UserMenu
  user={{ name: "Asha Rao", detail: "asha@example.com", src: "/asha.jpg" }}
  items={[
    { id: "profile", label: "Your profile", href: "/profile" },
    { id: "billing", label: "Billing", href: "/billing" },
  ]}
  onSignOut={signOut}
/>
```

## Usage

- `items` are links with `href`, and `target` and `rel`, or actions with `onSelect`. `onAction` reports the `id` of each, and `"sign-out"` for the last row.
- "Sign out" is there only when `onSignOut` is set.
- `children` go above it, for a `ThemeSwitch` or a list of workspaces.
- `showName` puts the name beside the picture.
- `linkComponent` takes your router's link.
- For actions on something else than the account, use `Menu`.

## Props

| Prop            | Type                        | Default      | Notes                                                               |
| --------------- | --------------------------- | ------------ | ------------------------------------------------------------------- |
| `user`          | `UserMenuUser`              | —            | Who is signed in.                                                   |
| `items`         | `readonly UserMenuItem[]`   | —            | The rows: profile, settings, billing.                               |
| `children`      | `ReactNode`                 | —            | Between the rows and the way out, such as a `ThemeSwitch`.          |
| `onSignOut`     | `(() => void)`              | —            | Called by the "Sign out" row, which is only shown when this is set. |
| `signOutLabel`  | `ReactNode`                 | `"Sign out"` | Text of the last row.                                               |
| `footer`        | `ReactNode`                 | —            | At the very bottom, in small type: a version, links to the terms.   |
| `showName`      | `boolean`                   | `false`      | Shows the name beside the picture.                                  |
| `size`          | `Size`                      | `"md"`       | Size of the button.                                                 |
| `align`         | `"start" \| "end"`          | `"end"`      | Where the panel lines up with the button.                           |
| `open`          | `boolean`                   | —            | Whether the panel is open, when you control it.                     |
| `defaultOpen`   | `boolean`                   | `false`      | Whether it starts open.                                             |
| `onOpenChange`  | `((open: boolean) => void)` | —            | Called when it opens or closes.                                     |
| `onAction`      | `((id: string) => void)`    | —            | Called with the `id` of the row that was chosen.                    |
| `linkComponent` | `ElementType`               | `"a"`        | Component for the links, such as your router's.                     |
| `messages`      | `Messages`                  | —            | Replaces the built-in strings, for translation.                     |

`className`, `style`, `ref` and native attributes reach the button. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-user-menu               data-size, data-named
.uir-user-menu__row          data-group
.uir-user-menu__item         data-tone
.uir-user-menu__avatar
.uir-user-menu__name
.uir-user-menu__panel
.uir-user-menu__header
.uir-user-menu__who
.uir-user-menu__header-name
.uir-user-menu__detail
.uir-user-menu__list
.uir-user-menu__content
.uir-user-menu__sign-out
.uir-user-menu__footer
```

Variables (read, never declared): `--uir-user-menu-radius`, `--uir-user-menu-width`.

## Keyboard

- `Enter` or `Space` opens the panel and moves the focus into it. `Tab` goes through the rows.
- `Escape` closes it and goes back to the picture. So does choosing a row.

## Accessibility

- The button is named "Account: Asha Rao". The panel is a dialog that does not block the page.
- The rows are lists of links and buttons and not a `menu`, because the panel can hold other controls.
- Without a picture, the initials stand in. They are not read out.
