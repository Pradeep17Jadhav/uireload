# BottomNav

A bar at the bottom of the screen with the three to five main places of an app.

```tsx
<BottomNav
  current="home"
  items={[
    { id: "home", label: "Home", icon: <HomeOutlined />, href: "/" },
    { id: "search", label: "Search", icon: <Search />, href: "/search" },
    { id: "you", label: "You", icon: <PersonOutlined />, href: "/you" },
  ]}
/>
```

## Usage

- `position="fixed"` covers the end of the page. Leave room for it with padding of the same height.
- `currentIcon` is shown for the current place, such as the filled version of the icon.
- `badge` puts a number on the icon, or a dot with `true`. Say what it means in `badgeLabel`: "3 unread".
- `labels` shows every name, only the current one, or none.
- `inline` puts the name beside the icon when there is room.
- `linkComponent` takes your router's link.
- For a wide screen or more places, use `SideNav`. For parts of one page, use `TabBar`.

## Props

| Prop             | Type                               | Default     | Notes                                                                                                                                       |
| ---------------- | ---------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`          | `readonly BottomNavItem[]`         | —           | Three to five destinations. One with `onSelect` is an action, such as "More", and never the current one.                                    |
| `current`        | `string`                           | —           | `id` of the destination people are on, when you control it.                                                                                 |
| `defaultCurrent` | `string`                           | —           | `id` it starts on.                                                                                                                          |
| `onNavigate`     | `((id: string) => void)`           | —           | Called with the `id` of the destination that is pressed.                                                                                    |
| `label`          | `string`                           | `"Main"`    | Name of the navigation.                                                                                                                     |
| `labels`         | `"always" \| "current" \| "never"` | `"always"`  | Which names are shown. The hidden ones are still read out.                                                                                  |
| `position`       | `"fixed" \| "sticky" \| "static"`  | `"fixed"`   | `fixed` holds it at the bottom of the screen, over the page. `sticky` at the bottom of its container, and `static` leaves it where it is. * |
| `variant`        | `"soft" \| "solid" \| "line"`      | `"soft"`    | How the current destination is marked: a tint, a full colour, or a line at the top of the bar.                                              |
| `tone`           | `Tone`                             | `"primary"` | Colour of the current destination.                                                                                                          |
| `inline`         | `boolean`                          | `false`     | Puts the icon beside the name when there is room.                                                                                           |
| `linkComponent`  | `ElementType`                      | `"a"`       | Component for the links, such as your router's.                                                                                             |
| `messages`       | `Messages`                         | —           | Replaces the built-in strings, for translation.                                                                                             |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- It leaves room for the bar that some phones draw at the bottom of the screen.

## CSS contract

```
.uir-bottom-nav         data-position, data-variant, data-labels, data-tone, data-inline
.uir-bottom-nav__list
.uir-bottom-nav__item
.uir-bottom-nav__link
.uir-bottom-nav__icon
.uir-bottom-nav__badge  data-dot
.uir-bottom-nav__label
```

Variables (read, never declared): `--uir-bottom-nav-border`, `--uir-bottom-nav-current`, `--uir-bottom-nav-fill`, `--uir-bottom-nav-height`, `--uir-bottom-nav-item-max`, `--uir-bottom-nav-mark`.

## Keyboard

- `Tab` goes through the places, and `Enter` follows one.

## On phones and tablets

- Under 600px the names are under the icons, also with `inline`.

## Accessibility

- The root is a `nav` with a list. The current place has `aria-current="page"`.
- Names that are hidden are still read out.
- The current place has a mark behind its icon, and not only a colour.
