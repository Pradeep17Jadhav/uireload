# ActionCard

A card that leads somewhere, or does one thing. The whole card is clickable.

A secondary component: built on `Tile`, `Avatar`, `Text` and `Link`.

```tsx
<ActionCard
  href="/guide"
  icon={<BoltOutlined />}
  title="Read the setup guide"
  description="Create a project, add tasks and invite the first person."
/>
```

## Usage

- With `href` the title is a link. Without it the title is a `<button>`, and `onClick` says what it does.
- `linkComponent` renders the link through a router, for client-side navigation. It receives `href`, `className`, `onClick` and the children, and must pass them to an `<a>`.
- `target` and `rel` apply with `href`. `rel` is never defaulted.
- `orientation="vertical"` puts the icon above the text. `arrow={false}` hides the corner arrow.
- `children` go under the description. A button or link in there stays clickable, above the card's own hit area.
- `className`, `style`, `ref` and native attributes reach the card, not the link. Use `classNames.link` for the link.

## Props

| Prop            | Type                               | Default        | Notes                                                                         |
| --------------- | ---------------------------------- | -------------- | ----------------------------------------------------------------------------- |
| `title`         | `ReactNode`                        | required       | Where the card leads, or what it does.                                        |
| `description`   | `ReactNode`                        | —              | A sentence of detail under the title.                                         |
| `icon`          | `ReactNode`                        | —              | A decorative icon.                                                            |
| `children`      | `ReactNode`                        | —              | More content under the description, such as a price or a `Chip`.              |
| `href`          | `string`                           | —              | Where the card leads.                                                         |
| `target`        | `string`                           | —              | Where the link opens.                                                         |
| `rel`           | `string`                           | —              | The link's `rel`.                                                             |
| `onClick`       | `MouseEventHandler<HTMLElement>`   | —              | Called when the card is activated.                                            |
| `linkComponent` | `ElementType`                      | `"a"`          | What renders the link: a router's link component, for client-side navigation. |
| `orientation`   | `"horizontal" \| "vertical"`       | `"horizontal"` | `vertical` puts the icon above the text.                                      |
| `arrow`         | `boolean`                          | `true`         | Show the arrow in the corner.                                                 |
| `tone`          | `Tone`                             | `"primary"`    | Colour of the icon, and of the border on hover.                               |
| `elevation`     | `"flat" \| "raised" \| "floating"` | `"flat"`       | How far the card seems to be above the page.                                  |
| `titleAs`       | `ElementType`                      | `"h3"`         | The title's element.                                                          |

`className`, `classNames`, `style`, `ref` and native attributes reach the root.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-action-card                data-orientation, data-tone
.uir-action-card__body
.uir-action-card__icon
.uir-action-card__copy
.uir-action-card__title
.uir-action-card__link
.uir-action-card__description
.uir-action-card__content
.uir-action-card__arrow
```

Variables (read, never declared): `--uir-action-card-hover-border`.

## Keyboard

- `Tab` reaches the title's link or button. One stop, plus any control in `children`.
- `Enter` follows a link. `Enter` and `Space` press a button. Native.

## Accessibility

- Only the title is the link or button, so its name is short. The hit area is stretched over the card with CSS. A `Tile` with `href` puts all of its text in the name.
- The focus ring is drawn round the whole card.
- The title is inside a heading, `h3` by default. Change the rank with `titleAs`.
- The icon and the arrow are `aria-hidden`. The arrow mirrors in right-to-left.
