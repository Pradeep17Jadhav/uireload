# FilterBar

A search field and a row of categories, above a list of results.

A secondary component: built on `Textbox`, `ToggleButtonGroup`, `ToggleButton`, `Popover`, `Button`, `Badge` and `Text`.

```tsx
<FilterBar
  searchPlaceholder="Search articles"
  searchValue={query}
  onSearchChange={setQuery}
  options={[
    { value: "all", label: "All" },
    { value: "guides", label: "Guides" },
  ]}
  value={category}
  onValueChange={setCategory}
  status={`${results.length} articles`}
/>
```

## Usage

- It holds the controls and reports changes. Filtering the list is yours to do.
- The search text is `searchValue` with `onSearchChange`, or `defaultSearchValue` when uncontrolled.
- `options` are the categories and one can be chosen: `value` with `onValueChange`, or `defaultValue`. Make the first one mean "all", because a chosen pill cannot be cleared by pressing it again.
- `status` is how many results match. Pass it from the first render, `null` while there is nothing to say, so that later changes are announced.
- `filters` holds fields for finer filters, in a panel that a "Filters" button opens. Pass how many are set as `activeFilters`, and `onFiltersReset` to clear them.
- `actions` sit at the end of the bar, such as a sort `Select`.
- `searchLabel` and `optionsLabel` are the accessible names, "Search" and "Filter" by default. Pass your own to translate them, or to say what is searched.

## Props

| Prop                 | Type                         | Default     | Notes                                                                                                 |
| -------------------- | ---------------------------- | ----------- | ----------------------------------------------------------------------------------------------------- |
| `searchValue`        | `string`                     | —           | The search text, when controlled.                                                                     |
| `defaultSearchValue` | `string`                     | —           | The search text to start with, when uncontrolled.                                                     |
| `onSearchChange`     | `((value: string) => void)`  | —           | Called on every change of the search text.                                                            |
| `searchPlaceholder`  | `string`                     | —           | Placeholder of the search field.                                                                      |
| `searchLabel`        | `string`                     | `"Search"`  | Accessible name of the search field.                                                                  |
| `options`            | `readonly FilterBarOption[]` | —           | The categories, one of which can be chosen.                                                           |
| `value`              | `string \| null`             | —           | The chosen option's value, when controlled.                                                           |
| `defaultValue`       | `string \| null`             | —           | The option chosen to start with, when uncontrolled.                                                   |
| `onValueChange`      | `((value: string) => void)`  | —           | Called with the value of the option that was chosen.                                                  |
| `optionsLabel`       | `string`                     | `"Filter"`  | Accessible name of the row of options.                                                                |
| `status`             | `ReactNode`                  | —           | How many results match, such as "12 articles".                                                        |
| `filters`            | `ReactNode`                  | —           | Fields for finer filters, in a panel that a button opens.                                             |
| `activeFilters`      | `number`                     | `0`         | How many of those are set. Shown on the button.                                                       |
| `onFiltersReset`     | `(() => void)`               | —           | Clears those filters. Adds a button for it to the panel.                                              |
| `filtersLabel`       | `string`                     | `"Filters"` | The text of the button.                                                                               |
| `actions`            | `ReactNode`                  | —           | Controls at the end of the bar, such as a sort `Select`.                                              |
| `size`               | `Size`                       | `"md"`      | Size of the field and the pills.                                                                      |
| `tone`               | `Tone`                       | `"primary"` | Colour of the chosen pill.                                                                            |
| `messages`           | `Messages`                   | —           | Replaces the built-in strings, for translation. `UIReloadConfigProvider` sets them for the whole app. |

`className`, `classNames`, `style`, `ref` and native attributes reach the root.

## Design notes

Provenance is in `docs/references.md`.

## CSS contract

```
.uir-filter-bar            data-size, data-tone
.uir-filter-bar__search
.uir-filter-bar__options
.uir-filter-bar__option
.uir-filter-bar__more      the button of the panel
.uir-filter-bar__panel     the panel
.uir-filter-bar__fields
.uir-filter-bar__end
.uir-filter-bar__status
.uir-filter-bar__actions
```

Variables (read, never declared): `--uir-filter-bar-panel-width`, `--uir-filter-bar-pill-radius`, `--uir-filter-bar-search-width`.

## Keyboard

- `Tab` goes to the search field, then the chosen category, then any `actions`.
- The arrow keys move between categories and choose.
- `Escape` closes the panel, and the focus goes back to its button.

## Accessibility

- The root is a `search` landmark. With two on one page, give each an `aria-label`.
- The categories are a `radiogroup`: one tab stop, and the arrow keys choose.
- The panel is a `dialog` named after its button. The button says how many filters are set.
- `status` is a polite live region.
