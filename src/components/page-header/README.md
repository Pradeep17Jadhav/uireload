# PageHeader

The title of a page, with the path to it, its status and its actions.

A ready-made block, built on `Breadcrumbs`, `IconButton` and `Text`.

```tsx
<PageHeader
  breadcrumbs={[
    { id: "orders", label: "Orders", href: "/orders" },
    { id: "1042", label: "Order 1042" },
  ]}
  title="Order 1042"
  status={<Chip tone="success">Paid</Chip>}
  description="Placed on 15 March by Asha Rao"
  actions={<Button variant="solid">Refund</Button>}
/>
```

## Usage

- `breadcrumbs` or `back` lead out of the page. One of them is enough.
- `status` sits beside the title. `description` and `meta` go under it.
- `actions` go under the title when there is no room beside it.
- `children` go under everything, for a `TabBar`.
- `sticky` keeps it in view while the page scrolls.
- `linkComponent` takes your router's link.
- For a part of a page, use `SectionHeader`.

## Props

| Prop             | Type                              | Default | Notes                                                                             |
| ---------------- | --------------------------------- | ------- | --------------------------------------------------------------------------------- |
| `title`          | `ReactNode`                       | —       | The title of the page.                                                            |
| `eyebrow`        | `ReactNode`                       | —       | Small text above the title, such as the section it belongs to.                    |
| `breadcrumbs`    | `readonly BreadcrumbItem[]`       | —       | The path to the page, as in `Breadcrumbs`.                                        |
| `structuredData` | `boolean \| { baseUrl?: string }` | `false` | Adds the path as structured data for search engines, as in `Breadcrumbs`.         |
| `back`           | `PageHeaderBack`                  | —       | An arrow before the title that leads back.                                        |
| `media`          | `ReactNode`                       | —       | An avatar, a logo or an icon before the title.                                    |
| `status`         | `ReactNode`                       | —       | Beside the title, such as a `Chip` with "Draft".                                  |
| `description`    | `ReactNode`                       | —       | A sentence under the title.                                                       |
| `meta`           | `ReactNode`                       | —       | Small facts under the description: an owner, a date.                              |
| `actions`        | `ReactNode`                       | —       | The buttons of the page. They go under the title when there is no room beside it. |
| `children`       | `ReactNode`                       | —       | Under everything else, such as a `TabBar`.                                        |
| `size`           | `Size`                            | `"md"`  | Size of the title and the space around it.                                        |
| `divider`        | `boolean`                         | `false` | Draws a line under the header.                                                    |
| `sticky`         | `boolean`                         | `false` | Keeps the header in view while the page scrolls.                                  |
| `titleAs`        | `ElementType`                     | `"h1"`  | Element of the title. A page has one `h1`.                                        |
| `linkComponent`  | `ElementType`                     | `"a"`   | Component for the links, such as your router's.                                   |
| `messages`       | `Messages`                        | —       | Replaces the built-in strings, for translation.                                   |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- The middle of a long path goes behind a button, so the breadcrumbs stay on one line.

## CSS contract

```
.uir-page-header               data-size, data-divider, data-sticky
.uir-page-header__breadcrumbs
.uir-page-header__main
.uir-page-header__back
.uir-page-header__media
.uir-page-header__copy
.uir-page-header__eyebrow
.uir-page-header__heading
.uir-page-header__title
.uir-page-header__status
.uir-page-header__description
.uir-page-header__meta
.uir-page-header__actions
.uir-page-header__content
```

Variables (read, never declared): `--uir-page-header-border`, `--uir-page-header-fill`, `--uir-page-header-measure`, `--uir-page-header-offset`, `--uir-page-header-pad`, `--uir-page-header-title-size`.

## Keyboard

- None of its own. The links and the actions are in the order they are seen.

## Search engines

- The title is the `h1` of the page, and the way back has its name as text.
- `structuredData` adds the path of `breadcrumbs` as `BreadcrumbList`, as in `Breadcrumbs`.

## Accessibility

- The title is an `h1`. Set `titleAs` if the page has one already.
- The breadcrumbs are a `nav`. The arrow is named by `back.label`: "Back to orders".
