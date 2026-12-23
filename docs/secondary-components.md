# Secondary components

A secondary component is a ready-made block that shows one kind of content, built from the primary
components. The rules are in [`src/components/README.md`](../src/components/README.md).

The patterns are ones that product sites and dashboards write by hand again and again. This list says which
ones are built.

## Built

`StatGroup`, `SectionHeader`, `FeatureList`, `StepCards`, `ActionCard`, `FilterBar`, `CheckList`,
`CallToAction`, `PageFooter`, `MetricPanel`, `DataTable`, `EmptyState`, `ErrorBoundary`, `ConfirmDialog`, `ConfirmPopover`,
`CopyButton`, `PasswordField`,
`KeyValueList`, `PageHeader`, `AppShell`, `SettingRow`, `ThemeSwitch`, `Timeline`, `UserMenu`, `Wizard`,
`NotificationList`, `Callout`, `BreakdownBar`, `BarList`, `RecordCard`, `PeriodNavigator`, `PresetSlider`, `PricingCard`, `TableOfContents` and
`MediaFeature`.

## Next

Nothing is planned. These were considered and turned down, each because a line or two of existing components
does the same:

| Idea               | Use instead                                                        |
| ------------------ | ------------------------------------------------------------------ |
| `QuestionList`     | `SectionHeader` above an `Accordion`                               |
| `ReleaseLog`       | `Timeline`, with a version in `badge` and the changes in `content` |
| `Hero`             | `SectionHeader size="lg"`                                          |
| `AnnouncementPill` | A `Chip` inside a `Link`                                           |
| `BackToTop`        | A link to the top of the page, which does not cover content        |

A new idea has to show one kind of content that many products need. The full list of what was added and
turned down, with the reasons, is in [`new-components.md`](./new-components.md).
