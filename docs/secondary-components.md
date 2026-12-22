# Secondary components

A secondary component is a ready-made block that shows one kind of content, built from the primary
components. The rules are in [`src/components/README.md`](../src/components/README.md).

The patterns are ones that product sites and dashboards write by hand again and again. This list holds the
ones not built yet.

## Built

`StatGroup`, `SectionHeader`, `FeatureList`, `StepCards`, `ActionCard`, `FilterBar`, `CheckList`,
`CallToAction`, `PageFooter` and `MetricPanel`.

## Next

In the order I would build them. The first four suit dashboards best.

| Suggestion         | What it shows                                                                             | Built from                      | Why it comes here                                                                 |
| ------------------ | ----------------------------------------------------------------------------------------- | ------------------------------- | --------------------------------------------------------------------------------- |
| `KeyValueList`     | Rows of label and value, with an optional total: an order ticket, an investment's details | `Divider`, `Text`               | The most repeated pattern not yet covered                                         |
| `SettingRow`       | A label and description with a control at the end                                         | `FormField`, `Switch`, `Select` | Every settings page writes it by hand, and the label is easy to leave unconnected |
| `PresetSlider`     | A slider, its number field and a row of preset values                                     | `Slider`, `Textbox`, `Chip`     | Calculators need the three kept in step                                           |
| `BreakdownBar`     | Parts of a whole as one bar with a legend                                                 | `List`, `Text`                  | An allocation without a chart library                                             |
| `EmptyState`       | Nothing here yet: icon, title, reason, one action                                         | `SectionHeader`, `Button`       | Every list needs one, and `Alert` is the wrong tone for it                        |
| `PageHeader`       | Page title with breadcrumbs, status and actions                                           | `SectionHeader`, `Link`, `Chip` | Needs a `Breadcrumbs` primary first                                               |
| `MediaFeature`     | Text on one side, a picture on the other, alternating                                     | `SectionHeader`, `CheckList`    | Common on product sites                                                           |
| `Callout`          | A tip or a note inside an article                                                         | `Tile`, `Text`                  | `Alert` announces a status; a note in prose should not                            |
| `PricingCard`      | Plan name, price, what it includes, one button                                            | `Tile`, `CheckList`, `Button`   | Useful on product sites only                                                      |
| `QuestionList`     | Questions and answers with a heading                                                      | `SectionHeader`, `Accordion`    | A thin wrapper, so it can wait                                                    |
| `ReleaseLog`       | Versions with dates and grouped changes                                                   | `Text`, `Chip`, `Divider`       | Useful on product sites only                                                      |
| `TableOfContents`  | Links to the headings of a page, marking the current one                                  | `List`, `Link`                  | Needs scroll tracking, which nothing here does yet                                |
| `Hero`             | The first screen of a site                                                                | `SectionHeader`, `CheckList`    | `SectionHeader size="lg"` covers most of it                                       |
| `AnnouncementPill` | One short line above a hero that links to news                                            | `Chip`, `Link`                  | Small                                                                             |
| `BackToTop`        | A button that appears after scrolling                                                     | `IconButton`                    | Small                                                                             |

## Changes to primary components that would help

- **A pill variant of `TabBar`.** Consumers override the current look to get one.
- **`ThemeSwitch`**, light, dark and system in one control. `useColorScheme` has the logic, and each site
  still draws its own.
