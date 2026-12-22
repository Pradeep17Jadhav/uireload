# Secondary components

A secondary component is a ready-made block that shows one kind of content, built from the primary
components. The rules are in [`src/components/README.md`](../src/components/README.md).

This list comes from reading three applications on 22 December 2026: the Gloomp site (on UIReload 0.5.0),
TradingReload and MoneyReload. It holds what was seen but not built.

## Built

| Component       | Where the pattern was seen                                       |
| --------------- | ---------------------------------------------------------------- |
| `StatGroup`     | Gloomp: the four figures under the hero                          |
| `SectionHeader` | All three: the text that opens a section                         |
| `FeatureList`   | Gloomp: icon, title and description grids                        |
| `StepCards`     | Gloomp: 01, 02, 03                                               |
| `ActionCard`    | Gloomp: cards that lead to a guide                               |
| `FilterBar`     | Gloomp: search and categories above articles                     |
| `CheckList`     | Gloomp: what a plan includes, and the small print under buttons  |
| `CallToAction`  | Gloomp: the band before the footer                               |
| `PageFooter`    | Gloomp: brand, link columns, copyright                           |
| `MetricPanel`   | TradingReload and MoneyReload: a total with its change and parts |

## Next

In the order I would build them. The first four would replace code in the two finance applications.

| Suggestion         | What it shows                                                                             | Built from                      | Why it comes here                                                                 |
| ------------------ | ----------------------------------------------------------------------------------------- | ------------------------------- | --------------------------------------------------------------------------------- |
| `KeyValueList`     | Rows of label and value, with an optional total: an order ticket, an investment's details | `Divider`, `Text`               | The most repeated pattern not yet covered                                         |
| `SettingRow`       | A label and description with a control at the end                                         | `FormField`, `Switch`, `Select` | Every settings page writes it by hand, and the label is easy to leave unconnected |
| `PresetSlider`     | A slider, its number field and a row of preset values                                     | `Slider`, `Textbox`, `Chip`     | Calculators need the three kept in step                                           |
| `BreakdownBar`     | Parts of a whole as one bar with a legend                                                 | `List`, `Text`                  | An allocation without a chart library                                             |
| `EmptyState`       | Nothing here yet: icon, title, reason, one action                                         | `SectionHeader`, `Button`       | Every list needs one, and `Alert` is the wrong tone for it                        |
| `PageHeader`       | Page title with breadcrumbs, status and actions                                           | `SectionHeader`, `Link`, `Chip` | Needs a `Breadcrumbs` primary first                                               |
| `MediaFeature`     | Text on one side, a picture on the other, alternating                                     | `SectionHeader`, `CheckList`    | Common on the Gloomp site                                                         |
| `Callout`          | A tip or a note inside an article                                                         | `Tile`, `Text`                  | `Alert` announces a status; a note in prose should not                            |
| `PricingCard`      | Plan name, price, what it includes, one button                                            | `Tile`, `CheckList`, `Button`   | Only one of the three sites has it so far                                         |
| `QuestionList`     | Questions and answers with a heading                                                      | `SectionHeader`, `Accordion`    | A thin wrapper, so it can wait                                                    |
| `ReleaseLog`       | Versions with dates and grouped changes                                                   | `Text`, `Chip`, `Divider`       | One site so far                                                                   |
| `TableOfContents`  | Links to the headings of a page, marking the current one                                  | `List`, `Link`                  | Needs scroll tracking, which nothing here does yet                                |
| `Hero`             | The first screen of a site                                                                | `SectionHeader`, `CheckList`    | `SectionHeader size="lg"` covers most of it                                       |
| `AnnouncementPill` | One short line above a hero that links to news                                            | `Chip`, `Link`                  | Small                                                                             |
| `BackToTop`        | A button that appears after scrolling                                                     | `IconButton`                    | Small                                                                             |

## Changes to primary components that would help

- **`IconTile`**, the tinted square behind an icon. `FeatureList` and `ActionCard` each draw one. Make it a
  primary when a third component needs it.
- **Display font sizes** above `--uir-font-size-3xl`. `SectionHeader size="lg"` and `MetricPanel size="lg"`
  multiply that token today.
- **A pill variant of `TabBar`.** The Gloomp site overrides the current look to get one.
- **`ThemeSwitch`**, light, dark and system in one control. `useColorScheme` has the logic, and each site
  still draws its own.
