# Search engines

A search engine reads the HTML of a page, runs its scripts once, and follows its links. It presses no button and opens no
menu. UIReload is built so that what it reads is the same as what people see. This page says what the components do for you,
what is left to you, and why.

## What you get without doing anything

- **Everything renders on a server.** No component needs a browser to draw its first HTML, so text, links and pictures are
  there before any script runs. Google can run scripts, but [recommends HTML from the
  server](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), and many other
  crawlers run none.
- **A destination is an `<a href>`.** That is [the only thing a crawler
  follows](https://developers.google.com/search/docs/crawling-indexing/links-crawlable). An action is a `<button>`. A router's
  link works too, through `linkComponent`, or `as` on single links.
- **A link has text in it.** An arrow or an icon that is a link, such as the way back in a `PageHeader` or the arrows of
  `Pagination`, has its name as hidden text as well as in `aria-label`.
- **Closed menus are in the HTML.** The links inside a closed item of `Navbar` or `SideNav`, and the steps that `Breadcrumbs`
  puts behind its "…", are there and hidden.
- **Closed text is in the HTML.** So are the closed panels of `Accordion` and `TabBar`, the rest of an `ExpandableText`, what a
  `Collapse` hides, and every slide of a `Carousel`.
- **A search result can open a closed panel.** In `Accordion` and `TabBar` a closed panel is
  [`hidden="until-found"`](https://developer.chrome.com/docs/css-ui/hidden-until-found) where the browser knows it. Find in page,
  a link to an `id` inside, and the link to a piece of text that a search engine puts on a result open the right panel.
- **The structure is in the elements.** `header`, `nav`, `main`, `aside`, `footer`, `article`, lists, tables and `time` are used
  for what they mean, and titles are headings.
- **Pictures are `<img>` with `alt`.** None is a CSS background, which [is not
  indexed](https://developers.google.com/search/docs/appearance/google-images).
- **Nothing moves while it loads.** The places of pictures, skeletons and charts have their size from the start, and there is
  no style engine that runs in the browser. That helps
  [Core Web Vitals](https://web.dev/articles/top-cwv), which count in ranking.

## What is left to you

### The page

The title, the description, the canonical address, `robots`, the sitemap and the `lang` of the page belong to your framework.
So do the sizes and formats of your pictures.

### Headings

A page has one `h1`. `PageHeader` makes its title that `h1`. Where the rank matters there is a prop for it:

| Prop           | Components                                                                                                                                                                                                                                                     |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `titleAs`      | `ActionCard`, `Alert`, `CallToAction`, `Callout`, `DataTable`, `EmptyState`, `FeatureList`, `MediaFeature`, `NotificationList`, `PageFooter`, `PageHeader`, `PricingCard`, `RecordCard`, `SectionHeader`, `StepCards`, `TableOfContents`, `Timeline`, `Wizard` |
| `headingLevel` | `Accordion`                                                                                                                                                                                                                                                    |
| `as`           | `Text`, `EditableText`                                                                                                                                                                                                                                         |

`variant` of `Text` sets the look, and `as` the element: `<Text as="h1" variant="h3">`.

### Links

- Give navigation an `href`. An item with only `onSelect` is a button, and nothing follows it.
- Write what the link leads to. "Read the sizing guide" says more than "Read more".
- Set `rel="nofollow"`, `"sponsored"` or `"ugc"` on links that you [do not vouch
  for](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links). No component sets it for you. Items of
  `Navbar`, `SideNav`, `BarList`, `Menu`, `UserMenu`, `NotificationList` and `PageFooter` take `target` and `rel`, as do `Link`,
  `Tile`, `ActionCard` and `RecordCard`.
- Put the navigation of a site in `Navbar`, `SideNav` or `PageFooter`, and not only in a `Menu`, `UserMenu` or
  `CommandPalette`. Those are for actions, and are not in the HTML until they open.

### Pages of a list

Give `Pagination` a `getPageHref`. Each page is then a link, with `rel="prev"` and `rel="next"` on the arrows, and every page
can be found from the one before it. Give each page its own address, with no `#`, and its own canonical
([why](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading)).

```tsx
<Pagination page={page} pageCount={20} getPageHref={(index) => `/shoes?page=${index + 1}`} />
```

A "load more" button and loading on scroll show a crawler the first part only. Offer `Pagination` as well.

### The path in the results

```tsx
<Breadcrumbs
  structuredData={{ baseUrl: "https://example.com" }}
  items={[
    { id: "home", label: "Home", href: "/" },
    { id: "shoes", label: "Shoes", href: "/shoes" },
    { id: "boots", label: "Boots" },
  ]}
/>
```

`structuredData` adds the path as
[`BreadcrumbList`](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb), which a search engine can
show in place of the address. Use it once on a page. `PageHeader` passes it on. For every page at once, set it in the
provider: `<UIReloadConfigProvider defaults={{ Breadcrumbs: { structuredData: { baseUrl } } }}>`. A label that is not text needs
a `textValue`.

It is the only structured data in the library. The others describe your product, article or company, which a component cannot
know. An accordion of questions does not add `FAQPage`: [Google no longer shows
it](https://patrickstox.com/technical-seo/on-page/structured-data/schema-deprecations/).

### Content that is not there at first

| Do not use for text that has to be found                         | Because                                      | Instead                                                         |
| ---------------------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------------- |
| `lazy` on `Accordion` or `TabBar`                                | A panel is not in the HTML until it opens    | Leave it out                                                    |
| `unmountOnExit` on `Collapse` or `Transition`                    | The same                                     | Leave it out                                                    |
| A `Dialog`, `Drawer` or `Popover` with no more                   | The same                                     | `prerender`, or a page of its own with a link to it             |
| Captions in an `ImageViewer`, and its pictures past `maxVisible` | The same                                     | `prerender`                                                     |
| `Skeleton` in place of content the server has                    | The server sends grey boxes                  | Load the content on the server, and use it for what comes later |
| `useInView`, `useMediaQuery` or `useBreakpoint`                  | They answer `false` or a default on a server | Render the content, and use them for how it moves or looks      |
| `content` of `TableOfContents`                                   | It reads the headings in the browser         | `items`                                                         |

### Pictures

- Write an `alt` that says what is on it. `alt=""` is for decoration.
- The small pictures of an `ImageViewer` load as they come into view. When they are at the top of the page, set
  `imageLoading="eager"`. The first picture of a `Carousel` is yours to write: leave `loading="lazy"` off it, because [a
  picture that is seen at once should not wait](https://developers.google.com/search/docs/guides/lazy-loading), and give it a
  `width` and a `height`.
- An icon with a meaning takes `title`. Without one it is decoration, and is skipped.
- A chart is a drawing with a name. Say what it shows in the text beside it, or put the numbers in the HTML with `dataTable`.
- Put a real link beside a `QRCode`.

### Messages over the page

A banner or dialog that covers the page on arrival can [lower its
ranking](https://developers.google.com/search/docs/appearance/avoid-intrusive-interstitials). For cookies or a newsletter use a
`Snackbar` or an `Alert`, which leave the page readable.

## Every component

| What it is for a search engine                      | Components                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Links**, always in the HTML                       | `link`, `navbar`, `side-nav`, `bottom-nav`, `breadcrumbs`, `pagination`, `page-footer`, `page-header`, `table-of-contents`, `app-shell`, `action-card`, `tile`, `record-card`, `bar-list`, `list`, `notification-list`, `button`, `icon-button`                                                                                                                                                                                                                                                                                                                                                                        |
| **Headings and text**, read as they are             | `text`, `section-header`, `call-to-action`, `callout`, `feature-list`, `step-cards`, `check-list`, `pricing-card`, `media-feature`, `empty-state`, `alert`, `key-value-list`, `timeline`, `chat`, `metric-panel`, `stat-group`, `chip`, `badge`, `kbd`, `trend-value`, `countdown`, `editable-text`                                                                                                                                                                                                                                                                                                                    |
| **Text that opens**, in the HTML while it is closed | `accordion`, `tab-bar`, `expandable-text`, `collapse`, `transition`, `carousel`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **Tables**, with real headers                       | `table`, `data-table`, and a chart with `dataTable`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Pictures and drawings**, with a name              | `avatar`, `avatar-group`, `image-viewer`, `icon`, `qr-code`, `line-chart`, `bar-chart`, `pie-chart`, `scatter-chart`, `heatmap-chart`, `radar-chart`, `gauge-chart`, `sparkline`, `calendar-heatmap`, `breakdown-bar`, `meter`, `progress-ring`                                                                                                                                                                                                                                                                                                                                                                        |
| **Layout**, adds nothing of its own                 | `box`, `stack`, `grid`, `container`, `divider`, `splitter`, `setting-row`, `error-boundary`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **Surfaces**, not in the HTML until they open       | `dialog`, `drawer` and `popover` (unless `prerender` is set), `confirm-dialog`, `confirm-popover`, `menu`, `user-menu`, `command-palette`, `tooltip`, `tour`, `snackbar`, `toaster`                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Waiting**, has no content                         | `skeleton`, `spinner`, `loader`, `loading-overlay`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Controls**, for people and not for a crawler      | `textbox`, `password-field`, `number-field`, `search-field`, `one-time-code-field`, `mention-field`, `chat-composer`, `select`, `combobox`, `multi-combobox`, `cascade-select`, `tree-select`, `date-field`, `date-range-field`, `date-time-field`, `time-field`, `month-picker`, `calendar`, `period-navigator`, `checkbox`, `checkbox-group`, `radio-group`, `switch`, `slider`, `preset-slider`, `rating`, `color-picker`, `file-upload`, `form-field`, `filter-bar`, `toggle-button`, `toggle-button-group`, `button-group`, `split-button`, `copy-button`, `theme-switch`, `toolbar`, `tree`, `stepper`, `wizard` |

The icons are decoration until they get a `title`. The hooks draw nothing. `useInView`, `useMediaQuery` and `useBreakpoint` are
in the table above.

## How it is kept this way

`tests/seo.test.ts` renders every example of every component on a server and reads the HTML as a crawler does: each link has
an address and a text, each picture an `alt`, each drawing a name or `aria-hidden`, and no page has two `h1`. It also checks that
what is closed is still there, and that the table above names every component.
