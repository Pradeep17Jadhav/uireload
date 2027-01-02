# uireload {{version}}

> Accessible, themeable React components and icons. No runtime dependencies. This index matches the
> installed version, so trust it over what you remember.

Find the component below, then open its page for props, defaults, item types and an example. The same text
is in the type declarations, at `node_modules/uireload/dist/components/<name>/index.d.ts`.

## Setup

Load the stylesheet once, at the root of the app. There is no provider to add. For another language,
put `UIReloadConfigProvider` at the root with `locale` and `messages` from `uireload/locales/<ar|de|es|fr|hi|ja>`.

```tsx
import "uireload/styles.css";
```

For a page that uses a few components, `uireload/core.css` once and `uireload/components/<name>/styles.css` for each is
smaller. Use one way or the other, not both. Where it goes in your framework is in [frameworks](guides/frameworks.md).

Import from `uireload/components/<name>`, or everything from `uireload`. Icons are one per file:
`import Add from "uireload/icons/Add"`. Every icon name is in [icons.md](icons.md).

## Rules that hold everywhere

- **Looks:** `variant` is emphasis (`ghost`, `outline`, `soft`, `solid`), `tone` is meaning (`primary`,
  `secondary`, `success`, `warning`, `danger`, `info`, `neutral`) and `size` is `sm`, `md` or `lg`. Each
  page lists the ones that component takes. `shape` is `rounded`, `pill` or `square`,
  on buttons, badges, chips and pagination. There is no `color` or `sx` prop.
- **State:** pass a value and its callback to control a component, or a `default…` prop to let it keep its
  own state. Never both.
- **Callbacks receive the value, not an event:**
  - `onValueChange`: `Textbox`, `RadioGroup`, `ToggleButtonGroup`, `Slider`, `TabBar`, `FilterBar`,
    `NumberField`, `SearchField`, `MultiCombobox`, `DateRangeField`, `FileUpload`,
    `TimeField`, `DateTimeField`, `Rating`, `ColorPicker`, `PresetSlider`, `ThemeSwitch`, `Select`, `Combobox`,
    `DateField`, `MonthPicker`, `Calendar`.
  - `onCheckedChange`: `Checkbox`, `Switch`
  - `onOpenChange`: `Dialog`, `ConfirmDialog`, `Popover`, `Menu`, `Tooltip`,
    `SplitButton`, `UserMenu`
  - `DataTable` has one per state: `onSortChange`, `onSelectedChange`, `onPageChange`, `onExpandedChange`
  - `Tree` has `onSelectedChange` and `onExpandedChange`, `Splitter` has `onSizesChange`, `Carousel` has
    `onIndexChange` and `Wizard` has `onStepChange`
  - `onReorder`: `TabBar`, `List`. `Tree` has `onItemMove`, and `DataTable` has `onRowsReorder` and `onColumnsReorder`
  - `onClose`, with the reason: `Drawer`, `Snackbar`
  - On `Textbox`, `Checkbox` and `Switch`, `onChange` is still the native event.
- **Counting starts at 0:** `Pagination` and `DataTable` `page`, `Stepper` and `Wizard` `active`, and
  `Carousel` `index`.
- **Dates are strings:** `"2026-03-15"`, or `"2026-03"` for months. Never `Date` objects. Times are
  `"14:30"`, and a moment is `"2026-03-15T14:30"`.
- **Lists of things are data:** `Select`, `RadioGroup`, `Menu`, `TabBar`, `Accordion`, `Navbar`,
  `SideNav`, `Breadcrumbs`, `MultiCombobox`, `DataTable`, `Tree`, `Toolbar`,
  `Splitter`, `Wizard`, `Timeline` and `Stepper` take an `options`, `items`, `steps`, `panels`
  or `rows` array, not child elements.
- **Errors on fields:** set `invalid` and put the message in `helperText`. For a value that is not wrong, set
  `status` to `warning`, `success` or `info`. Sliders have neither.
- **Forms:** fields with a `name` submit with a native `<form>`, and go back to their default when it is reset.
- **Toasts:** render `<Toaster />` once at the root, then call `toast("Saved")` from anywhere.
- **Screen reader messages:** `announce("Copied")` when nothing on the page shows it.
- **Overlays have no trigger:** keep `open` in state and render your own button.
- **Names:** a control with no visible text needs `aria-label`.
- **Shared props:** `className` and `style` go to the root element, `classNames` takes a class per part, and
  `slotProps`, where there is one, takes attributes per part. Other attributes reach the element that the
  component renders.
- **Phones and tablets:** components adapt by themselves: controls grow on a touch screen, and `Pagination` and
  `Stepper` fit their place (`responsive={false}` turns that off). Do not add your own larger sizes for touch. The page
  needs `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`. For a `DataTable`
  with many columns set `narrowColumns="cards"`, for a long form in a `Dialog` set `fullScreenBelow="sm"`, and put a
  `SideNav` in an `AppShell`, which makes it a drawer.
- **Search engines:** they follow `<a href>` and read only what is in the HTML. Give navigation an `href`, `Pagination` a
  `getPageHref` and pictures an `alt`. Keep text that should be found out of `lazy` and `unmountOnExit`, and set `prerender` on
  a `Dialog`, `Drawer`, `Popover` or `ImageViewer` that holds it. A chart puts its numbers in the HTML with `dataTable`. `Breadcrumbs` adds structured data with `structuredData`. One `h1` on a page:
  `PageHeader` makes it. See [search engines](guides/seo.md).
- **Styling:** set `--uir-*` variables in CSS. Do not hardcode colors or override internal class names.

## Components

{{components}}

## Guides

- [Frameworks](guides/frameworks.md): Vite, Next.js, React Router, TanStack, Astro, Storybook and Tailwind
- [Theming](guides/theming.md): every token, `createTheme`, dark and high-contrast schemes
- [Customizing](guides/customizing.md): styling one part, app-wide default props, hooks
- [Accessibility](guides/accessibility.md)
- [Search engines](guides/seo.md): links, headings, closed content, structured data, pictures
- [Right-to-left](guides/rtl.md)
- [Translations](guides/i18n.md)
- [Shadow DOM and iframes](guides/shadow-dom.md): styles and a `container` for a widget or a preview
