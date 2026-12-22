# List

Rows of text, icons and actions on native list markup: `List`, `ListItem`, `ListItemButton`,
`ListItemIcon`, `ListItemText` and `ListSubheader`.

```tsx
<List subheader={<ListSubheader>Accounts</ListSubheader>}>
  <ListItem
    disablePadding
    secondaryAction={
      <IconButton label="More">
        <MoreIcon />
      </IconButton>
    }
  >
    <ListItemButton href="/accounts/savings" selected>
      <ListItemIcon>
        <WalletIcon />
      </ListItemIcon>
      <ListItemText primary="Savings" secondary="₹1,20,000" />
    </ListItemButton>
  </ListItem>
</List>
```

## Props

### List

| Prop             | Type                            | Default  | Notes                                   |
| ---------------- | ------------------------------- | -------- | --------------------------------------- |
| `dense`          | `boolean`                       | `false`  | Tighter rows.                           |
| `disablePadding` | `boolean`                       | `false`  | No block padding on the list.           |
| `subheader`      | `ReactNode`                     | —        | Rendered first, e.g. a `ListSubheader`. |
| `marker`         | `"none" \| "disc" \| "decimal"` | `"none"` | Bullets or numbers, for plain text.     |
| `as`             | `ElementType`                   | `"ul"`   | `"ol"` with `marker="decimal"`.         |

With a `marker` the list reads as prose: body text size and items laid out as text rather than as rows.
Use it for release notes or steps, not for items holding icons, buttons or a `secondaryAction`.

### ListItem

`secondaryAction` (content at the inline end), `disablePadding` (for an item holding a
`ListItemButton`), `divider`, `as` (`"li"`).

### ListItemButton

| Prop       | Type          | Default             | Notes                                            |
| ---------- | ------------- | ------------------- | ------------------------------------------------ |
| `selected` | `boolean`     | `false`             | Selected fill; `aria-current="page"` on a link.  |
| `disabled` | `boolean`     | `false`             | Native `disabled`, or `aria-disabled` on a link. |
| `divider`  | `boolean`     | `false`             |                                                  |
| `href`     | `string`      | —                   | Renders `<a>`.                                   |
| `as`       | `ElementType` | `"button"` or `"a"` | A router link component.                         |

### ListItemText

`primary`, `secondary`, `inset` (indent as if an icon were there). `children` stand in for
`primary`.

### ListItemIcon, ListSubheader

`ListItemIcon` is a decorative, `aria-hidden` icon slot. `ListSubheader` takes `sticky`.

## Design notes

The part names follow the familiar `List*` family so migrated navigation keeps its shape.
Provenance is in `docs/references.md`.

## CSS contract

```
.uir-list              data-dense, data-disable-padding, data-marker
.uir-list__item        data-disable-padding, data-divider, data-has-action
.uir-list__action
.uir-list__button      data-selected, data-disabled, data-divider
.uir-list__icon
.uir-list__text        data-inset
.uir-list__primary / __secondary
.uir-list__subheader   data-sticky
```

Tokens (read, never declared): `--uir-list-item-pad-block`, `--uir-list-item-pad-inline`,
`--uir-list-hover`, `--uir-list-selected`, `--uir-list-selected-text`, `--uir-list-radius`.

## Accessibility

- Native `<ul>`/`<li>`, so the item count is announced.
- Row actions are real buttons or links with visible focus.
- The current link carries `aria-current="page"`.

## Gaps

- No roving focus or `listbox` selection model: for a selectable list of options use `Select`
  or `Combobox`.
