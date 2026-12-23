/**
 * FilterBar: a search field and a row of categories above a list of results. Built on `Textbox`,
 * `ToggleButtonGroup`, `ToggleButton` and `Text`.
 */

import { forwardRef } from "react";
import { cx, glyph, isRenderable, useDefaultProps, useTranslator } from "../../internal";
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
