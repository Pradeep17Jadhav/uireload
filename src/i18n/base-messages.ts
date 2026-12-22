/**
 * English base catalog.
 *
 * Every user-visible string the library renders must exist here first. This file
 * is the translation source of truth: a missing key is a bug, and the placeholder
 * set for each key is documented so translators do not have to read component
 * source to know what `{n}` means.
 *
 * Catalogs are namespaced per component (`componentName.key`). The prefix is part
 * of the public API; renaming a namespace is a breaking change.
 */

import type { Messages } from "./catalog";

/**
 * Message keys, typed against the base catalog so a typo or a missing key is a
 * compile error rather than a runtime fallback.
 */
export const BASE_MESSAGES = {
  /* Shared, used by more than one component. */
  "common.close": "Close",
  "common.open": "Open",
  "common.loading": "Loading",
  "common.error": "Something went wrong",
  "common.required": "Required",
  "common.optional": "Optional",
  /** The trailing control on a removable chip. Composed with the chip's own text when there is any. */
  "common.remove": "Remove",
  /**
   * The fallback accessible name for a menu.
   *
   * A `role="menu"` with no name is announced as "menu" and nothing else, which tells a screen reader user
   * nothing about which menu they have just opened. This is the name used when a caller has not supplied
   * one, so the unnamed case is the rare one rather than the default.
   */
  "common.menu": "Menu",
  /**
   * The fallback accessible name for a navigation landmark.
   *
   * A `<nav>` with no name is announced as "navigation" and nothing else, and a page with two of them gives
   * the user no way to tell them apart. "Main" is the right guess far more often than not, but a page with a
   * secondary navigation must pass its own — which is why this is a default rather than a fixed value.
   */
  "common.mainNavigation": "Main",
  /** The button that opens a collapsed navbar. Its expanded state is announced separately. */
  "navbar.toggle": "Navigation menu",

  /* Secondary components: the names of controls that have no visible label. */
  "filterBar.search": "Search",
  "filterBar.filter": "Filter",
  "pageFooter.navigation": "Footer",
  /** Read out before a metric's trend, where a sighted reader sees an arrow. */
  "metricPanel.up": "Up",
  "metricPanel.down": "Down",

  /* Paging. `common.of` is the only one with a placeholder, and it is composed rather than
     concatenated so a translator can put the count where their language needs it. */
  "common.page": "Page",
  "common.previousPage": "Previous page",
  "common.nextPage": "Next page",
  "common.firstPage": "First page",
  "common.lastPage": "Last page",
  "common.step": "Step",
  "common.of": "of {total}",

  /* Combobox and the date components. */
  "select.placeholder": "Select an option",
  "combobox.noOptions": "No options",
  "combobox.clear": "Clear",
  "combobox.toggle": "Show options",
  "date.choose": "Choose date",
  "date.chooseMonth": "Choose month",
  "date.previousMonth": "Previous month",
  "date.nextMonth": "Next month",
  "date.previousYear": "Previous year",
  "date.nextYear": "Next year",
  "date.previousYears": "Previous years",
  "date.nextYears": "Next years",
  "date.showYears": "Choose year",
  "date.showMonths": "Choose month",
  "date.invalid": "Enter a date as {format}",
  "date.outOfRange": "Date is out of range",

  /* Navigation. */
  "breadcrumbs.label": "Breadcrumb",
  /** The button that stands for the steps left out of a long path. */
  "breadcrumbs.more": "Show {count} more",
  "sideNav.expand": "Expand sidebar",
  "sideNav.collapse": "Collapse sidebar",
  /** Opens and closes the items under one that is also a link. */
  "sideNav.toggleItem": "Show items under {item}",

  /* Fields. */
  "searchField.label": "Search",
  "searchField.clear": "Clear search",
  "searchField.submit": "Search",
  "numberField.increment": "Increase",
  "numberField.decrement": "Decrease",
  "numberField.invalid": "Enter a number",
  "numberField.belowMin": "Enter {min} or more",
  "numberField.aboveMax": "Enter {max} or less",
  "multiCombobox.noOptions": "No options",
  "multiCombobox.toggle": "Show options",
  "multiCombobox.clear": "Clear all",
  "multiCombobox.remove": "Remove {item}",
  "multiCombobox.selectAll": "Select all",
  "multiCombobox.create": "Add {text}",
  "multiCombobox.more": "+{count} more",
  "multiCombobox.selected": "Selected",
  "multiCombobox.count": "{count} selected",
  "multiCombobox.limit": "You can choose up to {max}",
  "dateRange.start": "Start date",
  "dateRange.end": "End date",
  "dateRange.choose": "Choose dates",
  "dateRange.clear": "Clear dates",
  "dateRange.presets": "Quick ranges",
  "dateRange.apply": "Apply",
  "dateRange.cancel": "Cancel",
  "dateRange.pickEnd": "Now choose the end date",
  "dateRange.order": "The end date is before the start date",
  "dateRange.tooShort": "Choose at least {count} days",
  "dateRange.tooLong": "Choose at most {count} days",
  // For a limit of one, where the plural would read wrong.
  "dateRange.tooShortOne": "Choose at least 1 day",
  "dateRange.tooLongOne": "Choose at most 1 day",
  "dateRange.unavailable": "The range includes a date that is not available",
  "fileUpload.prompt": "Drop files here, or choose them",
  "fileUpload.promptOne": "Drop a file here, or choose one",
  "fileUpload.button": "Choose files",
  "fileUpload.buttonOne": "Choose file",
  "fileUpload.dropNow": "Drop to add",
  "fileUpload.list": "Files",
  "fileUpload.remove": "Remove {name}",
  "fileUpload.retry": "Try {name} again",
  "fileUpload.cancel": "Cancel {name}",
  "fileUpload.uploading": "Uploading {name}",
  "fileUpload.done": "Uploaded",
  "fileUpload.failed": "Upload failed",
  "fileUpload.wrongType": "{name} is not an accepted type of file",
  "fileUpload.tooLarge": "{name} is larger than {max}",
  "fileUpload.tooSmall": "{name} is smaller than {min}",
  "fileUpload.tooMany": "You can add up to {max} files",
  "fileUpload.tooManyOne": "You can add only one file",
  "fileUpload.duplicate": "{name} is already added",

  /* Feedback. */
  "toaster.region": "Notifications",
  "confirmDialog.confirm": "Confirm",
  "confirmDialog.cancel": "Cancel",
  "confirmDialog.typeToConfirm": "Type {text} to confirm",

  /* Data table. */
  /** Names the scrolling area when the table has no label of its own. */
  "dataTable.region": "Table",
  "dataTable.empty": "Nothing to show",
  "dataTable.loading": "Loading rows",
  "dataTable.selectAll": "Select all rows",
  "dataTable.selectRow": "Select row {row}",
  "dataTable.selection": "Select",
  "dataTable.selected": "{count} selected",
  "dataTable.clearSelection": "Clear",
  "dataTable.details": "Details",
  "dataTable.expandRow": "Show details of row {row}",
  "dataTable.rowsPerPage": "Rows per page",
  "dataTable.range": "{from} to {to} of {total}",
  "dataTable.pages": "Table pages",

  /* Example namespace, showing the convention a first component will follow.
     Not referenced by any shipped component yet. */
  "example.itemSelected": "{count} of {total} selected",
} as const satisfies Messages;

export type MessageKey = keyof typeof BASE_MESSAGES;

/**
 * Placeholder documentation, generated from the base catalog.
 *
 * Kept adjacent to the catalog so translators see both in one view.
 */
export const MESSAGE_PLACEHOLDERS: Readonly<Record<MessageKey, readonly string[]>> = {
  "common.close": [],
  "common.open": [],
  "common.loading": [],
  "common.menu": [],
  "common.mainNavigation": [],
  "navbar.toggle": [],
  "filterBar.search": [],
  "filterBar.filter": [],
  "pageFooter.navigation": [],
  "metricPanel.up": [],
  "metricPanel.down": [],
  "common.error": [],
  "common.required": [],
  "common.optional": [],
  "common.remove": [],
  "common.page": [],
  "common.previousPage": [],
  "common.nextPage": [],
  "common.firstPage": [],
  "common.lastPage": [],
  "common.step": [],
  "common.of": ["total"],
  "breadcrumbs.label": [],
  "breadcrumbs.more": ["count"],
  "sideNav.expand": [],
  "sideNav.collapse": [],
  "sideNav.toggleItem": ["item"],
  "searchField.label": [],
  "searchField.clear": [],
  "searchField.submit": [],
  "numberField.increment": [],
  "numberField.decrement": [],
  "numberField.invalid": [],
  "numberField.belowMin": ["min"],
  "numberField.aboveMax": ["max"],
  "multiCombobox.noOptions": [],
  "multiCombobox.toggle": [],
  "multiCombobox.clear": [],
  "multiCombobox.remove": ["item"],
  "multiCombobox.selectAll": [],
  "multiCombobox.create": ["text"],
  "multiCombobox.more": ["count"],
  "multiCombobox.selected": [],
  "multiCombobox.count": ["count"],
  "multiCombobox.limit": ["max"],
  "dateRange.start": [],
  "dateRange.end": [],
  "dateRange.choose": [],
  "dateRange.clear": [],
  "dateRange.presets": [],
  "dateRange.apply": [],
  "dateRange.cancel": [],
  "dateRange.pickEnd": [],
  "dateRange.order": [],
  "dateRange.tooShort": ["count"],
  "dateRange.tooLong": ["count"],
  "dateRange.tooShortOne": [],
  "dateRange.tooLongOne": [],
  "dateRange.unavailable": [],
  "fileUpload.prompt": [],
  "fileUpload.promptOne": [],
  "fileUpload.button": [],
  "fileUpload.buttonOne": [],
  "fileUpload.dropNow": [],
  "fileUpload.list": [],
  "fileUpload.remove": ["name"],
  "fileUpload.retry": ["name"],
  "fileUpload.cancel": ["name"],
  "fileUpload.uploading": ["name"],
  "fileUpload.done": [],
  "fileUpload.failed": [],
  "fileUpload.wrongType": ["name"],
  "fileUpload.tooLarge": ["name", "max"],
  "fileUpload.tooSmall": ["name", "min"],
  "fileUpload.tooMany": ["max"],
  "fileUpload.tooManyOne": [],
  "fileUpload.duplicate": ["name"],
  "toaster.region": [],
  "confirmDialog.confirm": [],
  "confirmDialog.cancel": [],
  "confirmDialog.typeToConfirm": ["text"],
  "dataTable.region": [],
  "dataTable.empty": [],
  "dataTable.loading": [],
  "dataTable.selectAll": [],
  "dataTable.selectRow": ["row"],
  "dataTable.selection": [],
  "dataTable.selected": ["count"],
  "dataTable.clearSelection": [],
  "dataTable.details": [],
  "dataTable.expandRow": ["row"],
  "dataTable.rowsPerPage": [],
  "dataTable.range": ["from", "to", "total"],
  "dataTable.pages": [],
  "example.itemSelected": ["count", "total"],
  "select.placeholder": [],
  "combobox.noOptions": [],
  "combobox.clear": [],
  "combobox.toggle": [],
  "date.choose": [],
  "date.chooseMonth": [],
  "date.previousMonth": [],
  "date.nextMonth": [],
  "date.previousYear": [],
  "date.nextYear": [],
  "date.previousYears": [],
  "date.nextYears": [],
  "date.showYears": [],
  "date.showMonths": [],
  "date.invalid": ["format"],
  "date.outOfRange": [],
};

/** Locale codes UIReload ships base strings for. English is the only complete catalog today. */
export const SUPPORTED_LOCALES = ["en"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number] | (string & {});
