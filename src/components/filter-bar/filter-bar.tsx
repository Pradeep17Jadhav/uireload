/**
 * FilterBar: a search field and a row of categories above a list of results. Built on `Textbox`,
 * `ToggleButtonGroup`, `ToggleButton`, `Popover`, `Button`, `Badge` and `Text`.
 */

import { forwardRef, useRef, useState } from "react";
import { cx, glyph, isRenderable, useDefaultProps, useTranslator } from "../../internal";
import { Badge } from "../badge";
import { Button } from "../button";
import { Popover } from "../popover";
import { Text } from "../text";
import { Textbox } from "../textbox";
import { ToggleButton } from "../toggle-button";
import { ToggleButtonGroup } from "../toggle-button-group";
import type { FilterBarProps } from "./filter-bar.types";

/**
 * A search field and a row of categories above a list.
 *
 * **Use when** people narrow a list by text, by category, or both.
 *
 * **Use instead:** `Combobox` to pick one item, `TabBar` to switch panels.
 *
 * **Note:** It does not filter anything itself: filter your list in `onSearchChange` and
 * `onValueChange`.
 *
 * @example
 * ```tsx
 * import { FilterBar } from "uireload/components/filter-bar";
 *
 * <FilterBar
 *   searchPlaceholder="Search articles"
 *   onSearchChange={(text) => console.log(text)}
 *   options={[
 *     { value: "all", label: "All" },
 *     { value: "guides", label: "Guides" },
 *   ]}
 *   defaultValue="all"
 *   onValueChange={(category) => console.log(category)}
 *   status="24 articles"
 * />;
 * ```
 */
export const FilterBar = forwardRef<HTMLDivElement, FilterBarProps>(
  function FilterBar(inProps, ref) {
    const {
      searchValue,
      defaultSearchValue,
      onSearchChange,
      searchPlaceholder,
      searchLabel: searchLabelProp,
      options = [],
      value,
      defaultValue,
      onValueChange,
      optionsLabel: optionsLabelProp,
      filters,
      activeFilters = 0,
      onFiltersReset,
      filtersLabel: filtersLabelProp,
      status,
      actions,
      size = "md",
      tone = "primary",
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("FilterBar", inProps);
    const t = useTranslator(messages);
    const searchLabel = searchLabelProp ?? t("filterBar.search");
    const filtersLabel = filtersLabelProp ?? t("filterBar.filters");
    const [open, setOpen] = useState(false);
    const anchor = useRef<HTMLButtonElement | null>(null);
    const optionsLabel = optionsLabelProp ?? t("filterBar.filter");

    return (
      <div
        role="search"
        {...rest}
        ref={ref}
        className={cx("uir-filter-bar", classNames?.root, className)}
        data-size={size}
        data-tone={tone}
      >
        <Textbox
          messages={messages}
          type="search"
          className={cx("uir-filter-bar__search", classNames?.search)}
          aria-label={searchLabel}
          placeholder={searchPlaceholder}
          value={searchValue}
          defaultValue={defaultSearchValue}
          onValueChange={onSearchChange}
          startAdornment={glyph("search")}
          size={size}
          fullWidth
        />
        {options.length > 0 ? (
          <ToggleButtonGroup
            className={cx("uir-filter-bar__options", classNames?.options)}
            label={optionsLabel}
            size={size}
            tone={tone}
            value={value}
            defaultValue={defaultValue}
            onValueChange={(next) => {
              if (next !== null) onValueChange?.(next);
            }}
          >
            {options.map((option) => (
              <ToggleButton
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className={cx("uir-filter-bar__option", classNames?.option)}
              >
                {option.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        ) : null}
        {isRenderable(filters) ? (
          <>
            <Button
              ref={anchor}
              size={size}
              variant="outline"
              tone={activeFilters > 0 ? tone : "neutral"}
              startIcon={glyph("filter")}
              endIcon={
                activeFilters > 0 ? (
                  <Badge
                    content={activeFilters}
                    label={t("filterBar.active", { count: activeFilters })}
                    tone={tone}
                    size="sm"
                  />
                ) : undefined
              }
              aria-haspopup="dialog"
              aria-expanded={open}
              className={cx("uir-filter-bar__more", classNames?.more)}
              onClick={() => setOpen(!open)}
            >
              {filtersLabel}
            </Button>
            <Popover
              open={open}
              onOpenChange={setOpen}
              anchor={anchor}
              placement="bottom"
              align="start"
              title={filtersLabel}
              autoFocus
              className={cx("uir-filter-bar__panel", classNames?.panel)}
              footer={
                <>
                  {onFiltersReset === undefined ? null : (
                    <Button
                      size="sm"
                      variant="ghost"
                      tone="neutral"
                      disabled={activeFilters === 0}
                      onClick={onFiltersReset}
                    >
                      {t("filterBar.reset")}
                    </Button>
                  )}
                  <Button size="sm" tone={tone} onClick={() => setOpen(false)}>
                    {t("filterBar.done")}
                  </Button>
                </>
              }
            >
              <div className="uir-filter-bar__fields">{filters}</div>
            </Popover>
          </>
        ) : null}
        {/* `null` still renders the region: one that arrives with its text is often not announced. */}
        {status !== undefined || isRenderable(actions) ? (
          <div className={cx("uir-filter-bar__end", classNames?.end)}>
            {status === undefined ? null : (
              <Text
                as="span"
                tone="muted"
                role="status"
                className={cx("uir-filter-bar__status", classNames?.status)}
              >
                {status}
              </Text>
            )}
            {isRenderable(actions) ? (
              <div className={cx("uir-filter-bar__actions", classNames?.actions)}>{actions}</div>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }
);
