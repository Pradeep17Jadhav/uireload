# SideNav

The main navigation down the side of an app, with groups, nested items and a mode that shows only icons.

```tsx
<SideNav
  collapsible
  current="invoices"
  items={[
    { id: "home", label: "Home", icon: <HomeOutlined />, href: "/" },
    {
      id: "money",
      label: "Money",
      icon: <FolderOutlined />,
      items: [{ id: "invoices", label: "Invoices", href: "/invoices" }],
    },
  ]}
/>
```

## Usage

- `items` are items, groups under a heading (`type: "group"`) and lines (`type: "separator"`). `footerItems` stay at the bottom while the rest scrolls.
- `current` is the id of the page. The items above it open by themselves.
- An item with `items` opens and closes them. With an `href` as well, its name is a link and a small button beside it opens the list.
- `collapsed` shows only icons. Names move into tooltips, and nested items open beside the nav. `collapsible` adds the button for it.
- `header` and `footer` take content, or a function that is told whether the nav is collapsed.
- `linkComponent` takes your router's link. It gets `href`, `className`, `onClick` and the content.
- It takes the height of what it is in. On a phone, put it in a `Drawer`.

## Props

| Prop                | Type                                               | Default     | Notes                                                                                                   |
| ------------------- | -------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------- |
| `items`             | `readonly SideNavEntry[]`                          | —           | The destinations, in order. Nest them with `items`, or put them under a heading with a group.           |
| `footerItems`       | `readonly SideNavEntry[]`                          | —           | Items pinned to the bottom, such as settings and help.                                                  |
| `current`           | `string`                                           | —           | Id of the item for the page being shown. Its parents open by themselves.                                |
| `onNavigate`        | `((id: string) => void)`                           | —           | Called with the id of the item that was chosen, links included.                                         |
| `expanded`          | `readonly string[]`                                | —           | Ids of the open parents and groups, when controlled.                                                    |
| `defaultExpanded`   | `readonly string[]`                                | —           | Ids of the parents and groups that start open, when uncontrolled. Collapsible groups all do by default. |
| `onExpandedChange`  | `((expanded: string[]) => void)`                   | —           | Called with the ids of the open parents and groups.                                                     |
| `singleExpand`      | `boolean`                                          | `false`     | Keeps at most one parent open per level.                                                                |
| `collapsed`         | `boolean`                                          | —           | Shows icons only, when controlled.                                                                      |
| `defaultCollapsed`  | `boolean`                                          | `false`     | Whether it starts with icons only, when uncontrolled.                                                   |
| `onCollapsedChange` | `((collapsed: boolean) => void)`                   | —           | Called with the new state when the collapse button is pressed.                                          |
| `collapsible`       | `boolean`                                          | `false`     | Shows the button that collapses it to icons.                                                            |
| `header`            | `ReactNode \| ((collapsed: boolean) => ReactNode)` | —           | Content above the items, such as a logo. A function is told whether the nav is collapsed.               |
| `footer`            | `ReactNode \| ((collapsed: boolean) => ReactNode)` | —           | Content below the items, such as the account. A function is told whether the nav is collapsed.          |
| `variant`           | `"soft" \| "solid" \| "line"`                      | `"soft"`    | How the current item is marked.                                                                         |
| `tone`              | `Tone`                                             | `"primary"` | Colour of the current item.                                                                             |
| `size`              | `Size`                                             | `"md"`      | Height of the items.                                                                                    |
| `guides`            | `boolean`                                          | `true`      | Draws a line down the side of nested items.                                                             |
| `label`             | `string`                                           | `"Main"`    | Accessible name of the landmark.                                                                        |
| `linkComponent`     | `ElementType`                                      | `"a"`       | Component to render links with, such as a router's `Link`.                                              |
| `messages`          | `Messages`                                         | —           | Replaces the built-in strings, by key.                                                                  |
| `slotProps`         | `PartSlotProps<SideNavPart>`                       | —           | Extra props per inner part.                                                                             |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- The parent of the current item is marked with `data-within`, so that a closed nav still shows where the page is.

## CSS contract

```
.uir-side-nav                   data-collapsed, data-variant, data-tone, data-size, data-guides
.uir-side-nav__icon             data-letter
.uir-side-nav__label
.uir-side-nav__badge
.uir-side-nav__link             data-current, data-within, data-disabled
.uir-side-nav__caret            data-open
.uir-side-nav__item
.uir-side-nav__row
.uir-side-nav__toggle
.uir-side-nav__sub-list
.uir-side-nav__flyout
.uir-side-nav__flyout-body
.uir-side-nav__group-label
.uir-side-nav__list
.uir-side-nav__separator
.uir-side-nav__group
.uir-side-nav__header
.uir-side-nav__content
.uir-side-nav__footer
.uir-side-nav__collapse-button
.uir-side-nav__tip
```

Variables (read, never declared): `--uir-side-nav-border`, `--uir-side-nav-collapsed-width`, `--uir-side-nav-current-fill`, `--uir-side-nav-current-text`, `--uir-side-nav-fill`, `--uir-side-nav-gap`, `--uir-side-nav-icon`, `--uir-side-nav-indent`, `--uir-side-nav-item-hover`, `--uir-side-nav-item-radius`, `--uir-side-nav-text`, `--uir-side-nav-text-muted`, `--uir-side-nav-tip-fill`, `--uir-side-nav-tip-text`, `--uir-side-nav-width`.

## Keyboard

- `Tab` goes through the items. `Enter` follows a link, and `Enter` or `Space` opens a parent.
- In the icon mode a parent opens a panel, and `Escape` closes it and goes back to the icon.

## Search engines

- The links of closed items, of closed groups and of the icon-only mode are in the HTML, hidden.
- `target` and `rel` on an item reach its link.
- In a `Drawer` the links are only there while it is open. Set `prerender` on the drawer, or have them in the page too.

## Accessibility

- The root is a `nav`, and the items are lists inside lists. The current item has `aria-current="page"`.
- Parents are buttons with `aria-expanded`. It is not a `tree` or a `menu`, whose keys would take over from the browser's own.
- In the icon mode every item keeps its name for a screen reader. The tooltip is for sight, and shows on focus too.
- An item without an icon shows its first letter in the icon mode.
