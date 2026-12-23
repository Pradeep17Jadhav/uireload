# MonthPicker

A month input with a month-grid popup: `DateField` at month granularity. Values are
`YYYY-MM`; the display defaults to `MMMM YYYY` ("March 2026"), and typing accepts full or
short month names in the locale, or numbers ("sep 2025", "9 2025").

```tsx
<MonthPicker label="Statement month" value={month} onValueChange={setMonth} openTo="year" />
```

## Props

Every `DateField` prop except `granularity`. `min` and `max` take `YYYY-MM` (or a day), and
a `YYYY-MM` `max` includes that whole month. See `src/components/date-field/README.md`.

## CSS contract

The `DateField` contract, with `uir-month-picker` and `data-granularity="month"` on the
`.uir-date-field` root. The popup is
`.uir-calendar` with `data-mode="month"`.

## Accessibility

As `DateField`. The month grid's buttons have full names ("March 2026") and `aria-pressed`
for the selected month.
