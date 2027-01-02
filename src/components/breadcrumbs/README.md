# Breadcrumbs

The path from the top of the site to this page.

```tsx
<Breadcrumbs
  maxItems="auto"
  items={[
    { id: "home", label: "Home", href: "/" },
    { id: "reports", label: "Reports", href: "/reports" },
    { id: "march", label: "March" },
  ]}
/>
```

## Usage

- The last item is the current page. Set `current` on another when the path goes on below it.
- An item with `href` is a link, one with `onSelect` is a button, and one with neither is text.
- `maxItems` puts the middle steps behind a button once there are more. `"auto"` does so when they do not fit, and measures again when the width changes.
- `collapseTo="menu"` lists the hidden steps in a popover. `"expand"` opens the path in place.
- `linkComponent` takes your router's link. It gets `href`, `className`, `onClick` and the content.
- `separator` takes text or an icon. A direction-aware chevron by default.

## Props

| Prop                  | Type                              | Default        | Notes                                                                                                                                                 |
| --------------------- | --------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`               | `readonly BreadcrumbItem[]`       | —              | The path, from the top of the site down to the current page.                                                                                          |
| `separator`           | `ReactNode`                       | —              | Mark between the steps: any text or icon. A chevron by default.                                                                                       |
| `maxItems`            | `number \| "auto"`                | —              | Most steps to show before the middle ones collapse. `"auto"` collapses as many as it takes to stay on one line. Leave it out to always show them all. |
| `itemsBeforeCollapse` | `number`                          | `1`            | Steps kept at the start when collapsed.                                                                                                               |
| `itemsAfterCollapse`  | `number`                          | `1`            | Steps kept at the end when collapsed.                                                                                                                 |
| `collapseTo`          | `"menu" \| "expand"`              | `"menu"`       | What the collapsed steps do when pressed: open in a `menu`, or `expand` in place.                                                                     |
| `structuredData`      | `boolean \| { baseUrl?: string }` | `false`        | Adds the path as structured data (`BreadcrumbList`) for search engines.                                                                               |
| `wrap`                | `boolean`                         | `true`         | Lets the path run on to a second line. Has no effect with `maxItems="auto"`.                                                                          |
| `underline`           | `"always" \| "hover" \| "none"`   | `"hover"`      | When links are underlined.                                                                                                                            |
| `size`                | `Size`                            | `"md"`         | Size of the text.                                                                                                                                     |
| `label`               | `string`                          | `"Breadcrumb"` | Accessible name of the landmark.                                                                                                                      |
| `linkComponent`       | `ElementType`                     | `"a"`          | Component to render links with, such as a router's `Link`.                                                                                            |
| `onNavigate`          | `((id: string) => void)`          | —              | Called with the id of any step that was followed, links included.                                                                                     |
| `messages`            | `Messages`                        | —              | Replaces the built-in strings, by key.                                                                                                                |
| `slotProps`           | `PartSlotProps<BreadcrumbsPart>`  | —              | Extra props per inner part.                                                                                                                           |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- The measuring for `maxItems="auto"` hides one more step at a time until the path fits. On a server, and in the first paint, the whole path is there.

## CSS contract

```
.uir-breadcrumbs             data-size, data-underline, data-nowrap
.uir-breadcrumbs__icon
.uir-breadcrumbs__label
.uir-breadcrumbs__link       data-current, data-static
.uir-breadcrumbs__separator  data-custom
.uir-breadcrumbs__list
.uir-breadcrumbs__item
.uir-breadcrumbs__more
.uir-breadcrumbs__popup
.uir-breadcrumbs__menu
```

Variables (read, never declared): `--uir-breadcrumbs-current`, `--uir-breadcrumbs-gap`, `--uir-breadcrumbs-item-max`, `--uir-breadcrumbs-link`, `--uir-breadcrumbs-link-hover`, `--uir-breadcrumbs-radius`, `--uir-breadcrumbs-separator`.

## Keyboard

- `Tab` goes through the links and the button for the hidden steps.
- `Enter` or `Space` on that button opens the list, and `Escape` closes it.

## Search engines

- The steps behind the button stay in the HTML, hidden, so a crawler follows them.
- `structuredData` adds the path as `BreadcrumbList`, which a search engine can show in its results in place of the address. Pass `{ baseUrl }` when each `href` is a path. Use it once on a page.
- A step without an `href` is left out of it, unless it is the current page, and so is one whose `label` is not text and that has no `textValue`.

## Accessibility

- The root is a `nav` named "Breadcrumb". Pass `label` if the page has more than one.
- The current page has `aria-current="page"` and is not a link.
- Separators are hidden from screen readers. The list says how many steps there are.
- After `collapseTo="expand"` the focus moves to the first step, because the button that had it is gone.
