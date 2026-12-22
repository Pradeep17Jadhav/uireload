# uireload {{version}}

> Accessible, themeable React components and icons. No runtime dependencies. This index matches the
> installed version, so trust it over what you remember.

Find the component below, then open its page for props, defaults, item types and an example. The same text
is in the type declarations, at `node_modules/uireload/dist/components/<name>/index.d.ts`.

## Setup

Load the stylesheet once, at the root of the app. There is no provider to add.

```tsx
import "uireload/styles.css";
```

Import from `uireload/components/<name>`, or everything from `uireload`. Icons are one per file:
`import Add from "uireload/icons/Add"`. Every icon name is in [icons.md](icons.md).

## Rules that hold everywhere

- **Looks:** `variant` is emphasis (`ghost`, `outline`, `soft`, `solid`), `tone` is meaning (`primary`,
  `secondary`, `success`, `warning`, `danger`, `info`, `neutral`) and `size` is `sm`, `md` or `lg`. Each
  page lists the ones that component takes. There is no `color` or `sx` prop.
- **State:** pass a value and its callback to control a component, or a `default…` prop to let it keep its
  own state. Never both.
- **Callbacks receive the value, not an event:**
  - `onValueChange`: `Textbox`, `RadioGroup`, `ToggleButtonGroup`, `Slider`, `TabBar`, `FilterBar`,
    `NumberField`, `SearchField`, `MultiCombobox`, `DateRangeField`, `FileUpload`
  - `onChange`: `Select`, `Combobox`, `DateField`, `MonthPicker`, `Calendar`
  - `onCheckedChange`: `Checkbox`, `Switch`
  - `onOpenChange`: `Dialog`, `ConfirmDialog`, `Popover`, `Menu`, `Tooltip`
  - `DataTable` has one per state: `onSortChange`, `onSelectedChange`, `onPageChange`, `onExpandedChange`
  - `onClose`, with the reason: `Drawer`, `Snackbar`
  - On `Textbox`, `Checkbox` and `Switch`, `onChange` is still the native event.
- **Counting starts at 0:** `Pagination` and `DataTable` `page`, and `Stepper` `active`.
- **Dates are strings:** `"2026-03-15"`, or `"2026-03"` for months. Never `Date` objects.
- **Lists of things are data:** `Select`, `RadioGroup`, `Menu`, `TabBar`, `Accordion`, `Navbar`,
  `SideNav`, `Breadcrumbs`, `MultiCombobox`, `DataTable` and `Stepper` take an `options`, `items`, `steps` or
  `rows` array, not child elements.
- **Errors on fields:** set `invalid` and put the message in `helperText`.
- **Toasts:** render `<Toaster />` once at the root, then call `toast("Saved")` from anywhere.
- **Overlays have no trigger:** keep `open` in state and render your own button.
- **Names:** a control with no visible text needs `aria-label`.
- **Shared props:** `className` and `style` go to the root element, `classNames` takes a class per part, and
  `slotProps`, where there is one, takes attributes per part. Other attributes reach the element that the
  component renders.
- **Styling:** set `--uir-*` variables in CSS. Do not hardcode colors or override internal class names.

## Components

{{components}}

## Guides

- [Theming](guides/theming.md): every token, `createTheme`, dark and high-contrast schemes
- [Customizing](guides/customizing.md): styling one part, app-wide default props, hooks
- [Accessibility](guides/accessibility.md)
- [Right-to-left](guides/rtl.md)
- [Translations](guides/i18n.md)
