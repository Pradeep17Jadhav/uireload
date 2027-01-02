# Navbar

A `navigation` landmark holding the primary destinations of a page or application.

This is deliberately the least clever component in the library. It has no widget pattern, because none exists.

## Design notes

The provenance for this component — which reference implementation backed each non-obvious choice — is
recorded in `docs/references.md`, which is not published.

## Props

| Prop            | Type                              | Default             | Notes                                                                                                 |
| --------------- | --------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------- |
| `items`         | `readonly NavbarItem[]`           | —                   | Required.                                                                                             |
| `label`         | `string`                          | `"Main"`            | The landmark's name.                                                                                  |
| `current`       | `string`                          | —                   | Current item's id. Overrides `item.current`.                                                          |
| `onNavigate`    | `(id: string) => void`            | —                   |                                                                                                       |
| `orientation`   | `"horizontal" \| "vertical"`      | `"horizontal"`      |                                                                                                       |
| `position`      | `"static" \| "sticky" \| "fixed"` | `"static"`          |                                                                                                       |
| `brand`         | `ReactNode`                       | —                   | Before the items.                                                                                     |
| `actions`       | `ReactNode`                       | —                   | After the items.                                                                                      |
| `variant`       | `"line" \| "soft" \| "solid"`     | `"line"`            | How the current link is marked: a line, a tint or a full colour.                                      |
| `tone`          | `Tone`                            | `"primary"`         | Colour of the current link.                                                                           |
| `size`          | `Size`                            | `"md"`              |                                                                                                       |
| `disabled`      | `boolean`                         | `false`             | All items.                                                                                            |
| `collapseBelow` | `"sm" \| "md" \| "lg" \| "xl"`    | —                   | Menu button below this breakpoint. Horizontal bars only.                                              |
| `toggleLabel`   | `string`                          | `"Navigation menu"` | The menu button's name.                                                                               |
| `linkComponent` | `ElementType`                     | `"a"`               | Renders items with an `href`, such as a router's link.                                                |
| `className`     | `string`                          | —                   |                                                                                                       |
| `ref`           | `Ref<HTMLElement>`                | —                   |                                                                                                       |
| `messages`      | `Messages`                        | —                   | Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. |

`NavbarItem` is `{ id, label, href?, target?, rel?, onSelect?, current?, disabled?, icon?, description?, items?, columns? }`.

## The whole accessibility contract is three things

1. **A named landmark.** A `<nav>` with no accessible name is announced as "navigation" and nothing else, so
   a page with a primary and a secondary bar gives the user no way to tell them apart. `label` defaults to
   `"Main"`, which is right more often than not — but a page with two bars must pass a distinct name for each.
   `aria-label` is used rather than `aria-labelledby`, because a navigation bar has no visible heading of its
   own and the product name beside it names the _site_, not this list of destinations.

2. **`aria-current="page"`** on exactly one item, so "where am I?" is answerable without reading every link.
   `current` takes the id centrally, so a consumer holding one piece of state does not have to copy it into
   every item on every render. **Zero** current items is a legitimate state, not a bug — a navbar on a page
   that is not in the list. Marking one arbitrarily would be a lie.

3. **An honest element per item.** See below.

The items are a `<ul>`, because a navigation bar is a list of places and jumping it as a list is the fastest
route through it for a screen reader user.

## An honest element per item

| Item                  | Rendered as | Why                                                   |
| --------------------- | ----------- | ----------------------------------------------------- |
| `href`                | `<a href>`  | Navigates. Can be middle-clicked, copied and crawled. |
| no `href`, `onSelect` | `<button>`  | Performs an action. "Sign out" is not a link.         |
| neither               | `<span>`    | A section name that is not yet a page.                |

The third case matters: rendered as a link with no `href` it would be a focusable, activatable element that
does nothing; rendered as a button it would announce a control that performs no action.

## Destinations inside another

```tsx
<Navbar
  items={[
    { id: "home", label: "Home", href: "/" },
    { id: "products", label: "Products", columns: 2, items: products },
  ]}
/>
```

An item with `items` is a button that opens a panel with them. It is a disclosure and not a `menu`: what it opens
are links, reached with `Tab`, and a screen reader hears a list of them. `Escape`, a choice, or a press or focus
outside closes it. In a vertical bar, and in the menu of a small screen, the list opens in place, and in a vertical
bar it starts open around the current page and stays as people left it.

The panel shows each `description`. One level is all there is: a second would hide places too deep to find.

## Collapsing on narrow screens

```tsx
<Navbar items={items} brand="Acme" actions={<SignIn />} collapseBelow="md" />
```

Below the breakpoint (`sm` 600px, `md` 900px, `lg` 1200px, `xl` 1536px) the items and `actions` move
into a panel under the bar, opened by a menu button. `brand` stays in the bar.

- The switch is a media query, so server-rendered markup is right at every width and nothing moves on
  hydration.
- The button is a disclosure: it carries `aria-expanded` and `aria-controls`, and the panel is still a
  list of links reached with `Tab`. `toggleLabel` names it.
- `Escape`, following a link, choosing an item, or moving focus or pressing outside the bar closes it. The
  first three return focus to the button.

The threshold is yours to pick, because only the page knows how much its bar holds. Without
`collapseBelow`, a bar too narrow for its content wraps onto more lines rather than overlapping.

## Router links

```tsx
import NextLink from "next/link";

<Navbar items={items} linkComponent={NextLink} />;
```

`linkComponent` renders every item that has an `href`, so navigation stays client-side while the item
remains a real link that opens in a new tab. It must pass its props to an `<a>`. Set it once for the whole
application with `UIReloadConfigProvider defaults={{ Navbar: { linkComponent: NextLink } }}`.

## A disabled link keeps its `href`

```html
<a href="/billing" aria-disabled="true">Billing</a>
```

An `<a>` with **no** `href` has no implicit link role. Dropping it would take the entry out of the
accessibility tree entirely rather than marking it unavailable — a screen reader user would not hear that it
exists at all, and it would leave the tab sequence so a user walking the bar with `Tab` would silently skip
a visibly present entry.

So the destination stays and `aria-disabled` says "present but not now". Navigation is stopped with
`preventDefault()` in the handler, which is what a consumer vetoing a link has to do anyway.

This is the **opposite** of a disabled `<button>`, which uses the native `disabled` attribute and is removed
from the tab sequence. The difference is not an inconsistency: a button has an attribute that means this, and
a link does not.

## Keyboard

`Tab` and `Shift + Tab`, through the links in order. That is the entire contract, plus `Escape` to close an
open collapsed panel.

There is deliberately **no arrow-key navigation**. The authoring practices define no widget pattern for
navigation, and adding Up/Down would turn a list of links into a toolbar — making `Tab` mean something
different on this component than on every other list of links on the page. A `role="menubar"` with Left/Right
and a roving tabindex is a different widget with a different contract; if that is what you want, build a
menubar.

## `position: "fixed"` removes the bar's space

`sticky` keeps its space in the flow; `fixed` does not, so whatever follows slides underneath it. Padding to
keep content clear is the consumer's to add — the bar cannot know what is below it, and guessing would add a
gap to every page that does not need one.

## CSS contract

```
.uir-navbar            the <nav>; data-orientation, data-position, data-size, data-variant, data-tone,
                       data-collapse-below, data-expanded
.uir-navbar__brand     before the items
.uir-navbar__toggle    the menu button, with collapseBelow; aria-expanded
.uir-navbar__panel     around the list and actions, with collapseBelow
.uir-navbar__list      the <ul>
.uir-navbar__item      one <li>; data-group on one that holds others
.uir-navbar__link      the <a>, <button> or <span>; data-current, data-disabled
.uir-navbar__link--static  modifier for the inert entry
.uir-navbar__icon      leading adornment; aria-hidden
.uir-navbar__label     the label
.uir-navbar__description  secondary text; horizontal bars hide it
.uir-navbar__caret     the arrow of an item that holds others
.uir-navbar__submenu   the list inside it; data-columns, data-align
.uir-navbar__actions   after the items
```

Component-local tokens: `--uir-navbar-surface`, `--uir-navbar-border`, `--uir-navbar-text`,
`--uir-navbar-muted`, `--uir-navbar-accent`, `--uir-navbar-accent-wash`, `--uir-navbar-gap`,
`--uir-navbar-item-padding-block`, `--uir-navbar-item-padding-inline`, `--uir-navbar-font-size`,
`--uir-navbar-min-block`. Read, never declared: `--uir-navbar-panel-surface`, the collapsed panel's
background, which stays opaque when the bar is made translucent, and `--uir-navbar-submenu-width`, the widest the
panel of an item gets.

**The current item is a filled block plus a weight change, never a colour alone.** A subtle foreground tint is
the first thing a monochrome print and a high-contrast theme both discard, and "which page am I on" is the
single most important thing on the bar.

`description` is only rendered in a vertical bar and inside another item — a horizontal one has no room for it — so the prop's effect
depends on `orientation`.

### Frosted glass is opt-in

The bar is opaque by default, with no backdrop filter, because a filter repaints the content
scrolling beneath it on every frame. To get the translucent look, set both tokens:

```css
.uir-navbar {
  --uir-navbar-surface: color-mix(in srgb, var(--uir-background) 85%, transparent);
  --uir-navbar-backdrop-filter: saturate(180%) blur(12px);
}
```

## Search engines

- The links of a closed item are in the HTML, hidden, so a crawler finds every page from the bar.
- Give each destination an `href`. An item with only `onSelect` is a button, which a crawler does not press.
- `target` and `rel` on an item reach its link: `rel="nofollow"` for one that you do not vouch for.

## Accessibility

- `<nav>` with an accessible name.
- `aria-current="page"` on the current item, and `data-current` alongside so CSS owns the styling.
- Links, buttons and inert text, chosen per item rather than uniformly.
- Icons are `aria-hidden`; `label` is the accessible name. Otherwise the two are announced as one string with
  an unexplained glyph in it.
- One focus rule for both `<a>` and `<button>`, using `:focus-visible` and `outline`.
- In forced colours the current item's wash becomes `Highlight`, because a translucent accent can resolve to
  nothing and would leave the current page marked by nothing at all.

## Gaps

- **A menubar.** `role="menubar"` is a different widget: `Tab` moves _into_ it and Left/Right move between its
  items. Not this component, and not a `variant` of it.
- **Overflow.** Items that do not fit wrap, or collapse together with `collapseBelow`. There is no "more"
  menu that takes them one at a time.
- **A split of `actions`.** All of them collapse with the items. Put a control that must stay in the bar in
  `brand`.
- **A secondary or breadcrumb variant.** A breadcrumb is an ordered path, not a set of destinations, and it
  belongs in a `<nav>` with its own label rather than as a mode of this one.

## Styling parts

Pass `classNames` to add a class to any part. It is added next to the stable class, never instead
of it, so the library's own rules still apply and yours win by coming later or being more specific.

| `classNames` key | Stable class               |
| ---------------- | -------------------------- |
| `root`           | `.uir-navbar`              |
| `caret`          | `.uir-navbar__caret`       |
| `submenu`        | `.uir-navbar__submenu`     |
| `actions`        | `.uir-navbar__actions`     |
| `brand`          | `.uir-navbar__brand`       |
| `description`    | `.uir-navbar__description` |
| `icon`           | `.uir-navbar__icon`        |
| `item`           | `.uir-navbar__item`        |
| `label`          | `.uir-navbar__label`       |
| `list`           | `.uir-navbar__list`        |

State is exposed as `data-*` attributes on these elements (see above), so style states with
selectors such as `.my-class[data-disabled]` rather than extra props.
