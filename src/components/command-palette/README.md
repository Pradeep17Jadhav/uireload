# CommandPalette

A search over the page for things to do and places to go, opened with Ctrl or Command and K.

```tsx
<CommandPalette
  items={[
    { id: "orders", label: "Orders", group: "Pages", href: "/orders" },
    { id: "new", label: "New invoice", group: "Actions", shortcut: "mod+i", onSelect: create },
    {
      id: "theme",
      label: "Change theme",
      group: "Actions",
      items: [
        { id: "light", label: "Light" },
        { id: "dark", label: "Dark" },
      ],
    },
  ]}
/>
```

## Usage

- Put it in the page once. It listens for its key by itself. `hotkey` sets another, and `null` none.
- Show a button for it too, with `open` and `onOpenChange`, because nobody guesses a key.
- An item with `href` is a link. In `onSelect` of the palette, `event.preventDefault()` lets your router take over.
- An item with `items` opens a list of its own. Search finds what is inside it as well, unless `searchInside` is `false`.
- An item with `actions` has more to do at the end of its row, such as opening it in another view. `onSelect` of the palette gets the action as its third argument.
- `shortcut` shows a key at the end of a row. `bindShortcuts` makes it work on the page, for items with an `onSelect` or `href` of their own.
- For results from a server, set `filter={false}`, fetch on `onQueryChange`, and pass `loading` meanwhile.
- `recent` takes ids to show first. Save the ones from `onSelect`, for example with `useStoredState`.
- `display="inline"` draws it where it stands, for a start page.

## Props

| Prop            | Type                                                                                    | Default    | Notes                                                                                                                                                                                   |
| --------------- | --------------------------------------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`         | `readonly CommandItem[]`                                                                | —          | What there is to do, in order.                                                                                                                                                          |
| `display`       | `"dialog" \| "inline"`                                                                  | `"dialog"` | `dialog` opens over the page. `inline` draws it where it stands, and it is always open.                                                                                                 |
| `open`          | `boolean`                                                                               | —          | Whether it is open, when controlled.                                                                                                                                                    |
| `defaultOpen`   | `boolean`                                                                               | `false`    | Whether it is open at first, when it is not controlled.                                                                                                                                 |
| `onOpenChange`  | `((open: boolean) => void)`                                                             | —          | Called with the new state when it opens or closes.                                                                                                                                      |
| `hotkey`        | `string \| null`                                                                        | `"mod+k"`  | The key that opens and closes it. `null` for none.                                                                                                                                      |
| `bindShortcuts` | `boolean`                                                                               | `false`    | Makes the `shortcut` of each item with an `onSelect` or `href` of its own work on the page, while this is closed.                                                                       |
| `onSelect`      | `((item: CommandItem, event: MouseEvent<HTMLElement>, action?: CommandAction) => void)` | —          | Called with any item that is chosen, after its own `onSelect`. For a link, `event.preventDefault()` lets your router take over. `action` is there when one of its `actions` was chosen. |
| `query`         | `string`                                                                                | —          | What is searched for, when controlled.                                                                                                                                                  |
| `onQueryChange` | `((query: string) => void)`                                                             | —          | Called as the user types. For results from a server, with `filter={false}`.                                                                                                             |
| `filter`        | `boolean \| ((item: CommandItem, query: string) => boolean)`                            | `true`     | `false` shows `items` as they are, because they are the results already. A function decides whether an item fits.                                                                       |
| `searchInside`  | `boolean`                                                                               | `true`     | Finds items inside other items too, and shows where they are.                                                                                                                           |
| `maxResults`    | `number`                                                                                | `100`      | Most results shown at once.                                                                                                                                                             |
| `loading`       | `boolean`                                                                               | `false`    | Results are on their way.                                                                                                                                                               |
| `recent`        | `readonly string[]`                                                                     | —          | Ids of items shown first, under "Recent", while nothing is searched for.                                                                                                                |
| `empty`         | `ReactNode \| ((query: string) => ReactNode)`                                           | —          | In place of "Nothing found". A function gets what was searched for.                                                                                                                     |
| `renderPreview` | `((item: CommandItem) => ReactNode)`                                                    | —          | Draws more about the highlighted item, beside the list where there is room.                                                                                                             |
| `footer`        | `ReactNode`                                                                             | —          | Under the list. The keys that work there by default, and `null` for nothing.                                                                                                            |
| `placeholder`   | `string`                                                                                | —          | The words in the empty field.                                                                                                                                                           |
| `label`         | `string`                                                                                | —          | Its accessible name. "Commands" by default.                                                                                                                                             |
| `size`          | `Size`                                                                                  | `"md"`     | Size of the component.                                                                                                                                                                  |
| `messages`      | `Messages`                                                                              | —          | Replaces the built-in strings, for translation.                                                                                                                                         |

`className`, `style`, `ref` and native attributes reach the root, which is the `dialog` or a `div`. `classNames` takes a class for each inner part, and `slotProps` its attributes.

## Design notes

Provenance is in `docs/references.md`.

- What starts with the words comes first, then words inside the label, then `keywords`, the description and the group. From three letters on, letters can be left out: "nwin" finds "New invoice".
- It hangs from the top, so that the field stays where it is as the list gets shorter.

## CSS contract

```
.uir-command-palette__key
.uir-command-palette__option        data-active, data-destructive, data-disabled
.uir-command-palette__icon
.uir-command-palette__text
.uir-command-palette__label
.uir-command-palette__path
.uir-command-palette__description
.uir-command-palette__end
.uir-command-palette__shortcut
.uir-command-palette__more
.uir-command-palette__row
.uir-command-palette__actions
.uir-command-palette__action         data-active, data-current, data-disabled
.uir-command-palette__header
.uir-command-palette__search
.uir-command-palette__page
.uir-command-palette__input
.uir-command-palette__body
.uir-command-palette__results
.uir-command-palette__listbox       data-depth
.uir-command-palette__group
.uir-command-palette__heading
.uir-command-palette__empty
.uir-command-palette__preview
.uir-command-palette__footer
.uir-command-palette__surface
.uir-command-palette                data-display, data-preview, data-size
```

Variables (read, never declared): `--uir-command-palette-active`, `--uir-command-palette-active-text`, `--uir-command-palette-list-height`, `--uir-command-palette-radius`, `--uir-command-palette-shadow`, `--uir-command-palette-top`, `--uir-command-palette-width`.

## Keyboard

- `Ctrl` or `Command` with `K` opens and closes it.
- The arrow keys move, and go round at the ends. `Page Up` and `Page Down` move by eight, and `Ctrl` with `Home` or `End` to the ends.
- `Enter` chooses. With `Ctrl` or `Command` a link opens in a new tab.
- With the cursor at the end of the text, the right arrow key goes to the `actions` of the row, and the left one goes back.
- `Backspace` in the empty field leaves a list inside another.
- `Escape` closes it, and the focus goes back.

## On phones and tablets

- Under 600px it is at the top of the screen, so that the keyboard does not cover it.
- Key hints are hidden on a touch screen, and the rows are larger.

## Accessibility

- The field is a `combobox` over a `listbox`. The focus stays in the field, and `aria-activedescendant` says which item is highlighted.
- Each of the `actions` is an option of its own, named after its item too: "Sales, Week". There are no buttons inside an option, where a screen reader would not find them.
- How many results there are is read out after a pause in typing.
- Shortcuts are in `aria-keyshortcuts`, and a disabled item says that it is.
