# PageFooter

The bottom of a site: brand, columns of links and a last row.

A secondary component: built on `List`, `Link` and `Text`.

```tsx
<PageFooter
  brand="Acme"
  description="Project planning for small teams."
  groups={[
    { title: "Help", links: [{ label: "Setup guide", href: "/guide" }] },
    { title: "Legal", links: [{ label: "Privacy", href: "/privacy" }] },
  ]}
  bottomStart="© Acme"
/>
```

## Usage

- `groups` are titled columns. Each link has a `label` and an `href`, and can have `target`, `rel`, `external`, `onClick` and an `id`.
- `linkComponent` renders every link through a router, for client-side navigation. It receives `href`, `className`, `onClick` and the children, and must pass them to an `<a>`.
- `bottomStart` and `bottomEnd` are the last row. On their own they make a one-line footer.
- The rows are held to the width of a `Container`. Set `--uir-page-footer-max-width` if your page is narrower or wider.

## Props

| Prop            | Type                         | Default    | Notes                                                                                                 |
| --------------- | ---------------------------- | ---------- | ----------------------------------------------------------------------------------------------------- |
| `brand`         | `ReactNode`                  | —          | The product's name or logo.                                                                           |
| `description`   | `ReactNode`                  | —          | A line about the product, under the brand.                                                            |
| `groups`        | `readonly PageFooterGroup[]` | —          | Columns of links.                                                                                     |
| `bottomStart`   | `ReactNode`                  | —          | The start of the last row, usually the copyright line.                                                |
| `bottomEnd`     | `ReactNode`                  | —          | The end of the last row, such as social links or a theme switch.                                      |
| `label`         | `string`                     | `"Footer"` | Accessible name of the link columns.                                                                  |
| `linkComponent` | `ElementType`                | `"a"`      | What renders each link: a router's link component, for client-side navigation.                        |
| `titleAs`       | `ElementType`                | `"h2"`     | The column headings' element.                                                                         |
| `messages`      | `Messages`                   | —          | Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. |

`className`, `classNames`, `style`, `ref` and native attributes reach the root.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-page-footer                 data-compact
.uir-page-footer__main
.uir-page-footer__about
.uir-page-footer__brand
.uir-page-footer__description
.uir-page-footer__nav
.uir-page-footer__group
.uir-page-footer__group-title
.uir-page-footer__links
.uir-page-footer__link
.uir-page-footer__bottom
.uir-page-footer__bottom-start
.uir-page-footer__bottom-end
```

Variables (read, never declared): `--uir-page-footer-border`, `--uir-page-footer-fill`, `--uir-page-footer-group-min`, `--uir-page-footer-link-color`, `--uir-page-footer-max-width`, `--uir-page-footer-pad-block`, `--uir-page-footer-pad-inline`.

## Accessibility

- A `<footer>`. It is the page's `contentinfo` landmark when it is not inside `<main>`, `<article>` or `<section>`.
- The links are in a `<nav>` named "Footer". Pass `label` to translate it.
- The column titles are headings, `h2` by default. Change the rank with `titleAs`.
