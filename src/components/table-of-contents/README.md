# TableOfContents

Links to the headings of a long page, with the one in view marked.

A secondary component, built on `Link`, `List` and `Text`.

```tsx
const article = useRef<HTMLElement>(null);

<TableOfContents content={article} sticky />;
<article ref={article}>...</article>;
```

## Usage

- Pass `items`, or a ref to the text as `content`. Its headings that have an `id` are then listed, and again when the text changes.
- `selector` picks the headings. `h2` and `h3` by default.
- With a fixed top bar, set `scroll-margin-top` on the headings, and `offset` to its height and a little more.
- `onActiveChange` reports the heading people have come to.
- It shows nothing when there are no headings.
- For the pages of a site, use `SideNav`.

## Props

| Prop             | Type                             | Default          | Notes                                                                                 |
| ---------------- | -------------------------------- | ---------------- | ------------------------------------------------------------------------------------- |
| `items`          | `readonly TableOfContentsItem[]` | —                | The headings, in order. Leave it out to read them from `content`.                     |
| `content`        | `RefObject<HTMLElement \| null>` | —                | A ref to the element with the page's text. Its headings that have an `id` are listed. |
| `selector`       | `string`                         | `"h2, h3"`       | Which headings to read from `content`. The first kind in the page is level 1.         |
| `title`          | `ReactNode`                      | `"On this page"` | The title above the list.                                                             |
| `hideTitle`      | `boolean`                        | `false`          | Hides the title. It is still the list's name.                                         |
| `active`         | `string`                         | —                | `id` of the heading people are at, when you follow it yourself.                       |
| `onActiveChange` | `((id: string) => void)`         | —                | Called with the `id` of the heading people have come to.                              |
| `offset`         | `number`                         | `96`             | How far under the top of the screen a heading counts as reached, in pixels.           |
| `line`           | `boolean`                        | `true`           | Draws a line along the list, with a mark at the current heading.                      |
| `size`           | `Size`                           | `"sm"`           | Text size.                                                                            |
| `sticky`         | `boolean`                        | `false`          | Keeps it in view while the page scrolls.                                              |
| `titleAs`        | `ElementType`                    | `"div"`          | Element of the title.                                                                 |
| `messages`       | `Messages`                       | —                | Replaces the built-in strings, for translation.                                       |

`className`, `style`, `ref` and native attributes reach the root. `classNames` takes a class for each inner part.

## Design notes

Provenance is in `docs/references.md`.

- Pressing a link marks its heading at once, and the page scrolls past the others without marking them.
- Headings read from `content` are not there on a server. Pass `items` for that.

## CSS contract

```
.uir-table-of-contents         data-size, data-line, data-sticky
.uir-table-of-contents__title
.uir-table-of-contents__list
.uir-table-of-contents__item   data-level
.uir-table-of-contents__link
```

Variables (read, never declared): `--uir-table-of-contents-current`, `--uir-table-of-contents-line`, `--uir-table-of-contents-mark`, `--uir-table-of-contents-max-height`, `--uir-table-of-contents-offset`, `--uir-table-of-contents-text`.

## Keyboard

- `Tab` goes through the links, and `Enter` goes to a heading.

## Accessibility

- The root is a `nav` named by its title, "On this page". `hideTitle` keeps the name.
- The link of the current heading has `aria-current="location"`, and a line as well as a colour.
