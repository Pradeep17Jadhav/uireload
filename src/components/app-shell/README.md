# AppShell

The frame of an app: a top bar, a sidebar and the page.

A secondary component, built on `Drawer`, `IconButton`, `Link` and `SideNav`.

```tsx
<AppShell
  header={<Logo />}
  nav={{
    current: "home",
    items: [
      { id: "home", label: "Home", href: "/" },
      { id: "orders", label: "Orders", href: "/orders" },
    ],
  }}
>
  <Page />
</AppShell>
```

## Usage

- `nav` takes the props of `SideNav`. For a sidebar of your own, pass `sidebar`: content, or a function that is told whether it is in the drawer.
- Below `collapseBelow` the sidebar moves into a drawer, with a button for it in the top bar. Going to another page closes it.
- `span="sidebar"` runs the sidebar up to the top, beside the bar.
- `aside` is a second column at the far end. `footer` stays in view under the page.
- The page scrolls inside the frame, which is as high as the screen. `height` changes that, for a frame inside a page.
- For a website with a few links, use `Navbar`.

## Props

| Prop                 | Type                                                                            | Default    | Notes                                                                                     |
| -------------------- | ------------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------- |
| `children`           | `ReactNode`                                                                     | —          | The page.                                                                                 |
| `header`             | `ReactNode`                                                                     | —          | The bar at the top: a logo, a search, a `UserMenu`.                                       |
| `nav`                | `Omit<SideNavProps, "ref">`                                                     | —          | The sidebar, as the props of a `SideNav`. On a small screen it opens as a drawer.         |
| `sidebar`            | `ReactNode \| ((state: { inDrawer: boolean; close: () => void }) => ReactNode)` | —          | A sidebar of your own, in place of `nav`. It gets `inDrawer`, and `close` for the drawer. |
| `aside`              | `ReactNode`                                                                     | —          | A second column at the far end, such as details or help. Hidden on a small screen.        |
| `footer`             | `ReactNode`                                                                     | —          | A bar under the content that stays in view.                                               |
| `collapseBelow`      | `Exclude<Breakpoint, "xs">`                                                     | `"md"`     | The screen width under which the sidebar becomes a drawer.                                |
| `span`               | `"header" \| "sidebar"`                                                         | `"header"` | Whether the bar at the top spans the sidebar, or the sidebar runs up to the top.          |
| `padded`             | `boolean`                                                                       | `true`     | Puts space around the page.                                                               |
| `height`             | `number \| string`                                                              | `"100dvh"` | Height of the frame. The page scrolls inside it.                                          |
| `drawerOpen`         | `boolean`                                                                       | —          | Whether the drawer is open, when you control it.                                          |
| `onDrawerOpenChange` | `((open: boolean) => void)`                                                     | —          | Called when the drawer opens or closes.                                                   |
| `mainAs`             | `ElementType`                                                                   | `"main"`   | Element of the page area. Use `"div"` if the page brings its own `main`.                  |
| `messages`           | `Messages`                                                                      | —          | Replaces the built-in strings, for translation.                                           |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The layout is a grid that follows the width of the screen, so it is right before any script has run.

## CSS contract

```
.uir-app-shell                  data-collapse-below, data-span, data-padded, data-sidebar, data-aside
.uir-app-shell__skip-link
.uir-app-shell__header
.uir-app-shell__nav-toggle
.uir-app-shell__header-content
.uir-app-shell__sidebar
.uir-app-shell__main
.uir-app-shell__aside
.uir-app-shell__footer
.uir-app-shell__drawer
```

Variables (read, never declared): `--uir-app-shell-aside-width`, `--uir-app-shell-border`, `--uir-app-shell-fill`, `--uir-app-shell-header-fill`, `--uir-app-shell-header-height`, `--uir-app-shell-height`, `--uir-app-shell-pad`.

## Keyboard

- The first `Tab` shows a link that skips to the page.
- In the drawer the focus stays inside, and `Escape` closes it and goes back to the button.

## Accessibility

- The parts are a `header`, a `nav`, a `main`, an `aside` and a `footer`, so a screen reader can jump between them.
- If the page brings its own `main`, set `mainAs="div"`.
- The skip link moves the focus to the page without changing the address.

## Gaps

- The sidebar cannot be dragged wider. Put a `Splitter` in the page for that.
