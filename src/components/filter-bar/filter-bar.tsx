/**
 * FilterBar: a search field and a row of categories above a list of results. Built on `Textbox`,
 * `ToggleButtonGroup` and `ToggleButton`.
 */

import { forwardRef } from "react";
import { BASE_MESSAGES, resolveMessage } from "../../i18n";
import { cx, glyph, isRenderable, useDefaultProps } from "../../internal";
import { Textbox } from "../textbox";
import { ToggleButton } from "../toggle-button";
import { ToggleButtonGroup } from "../toggle-button-group";
import type { FilterBarProps } from "./filter-bar.types";

export const FilterBar = forwardRef<HTMLDivElement, FilterBarProps>(
  function FilterBar(inProps, ref) {
    const {
      searchValue,
      defaultSearchValue,
      onSearchChange,
      searchPlaceholder,
      searchLabel = resolveMessage(undefined, BASE_MESSAGES, "filterBar.search"),
      options = [],
      value,
      defaultValue,
      onValueChange,
      optionsLabel = resolveMessage(undefined, BASE_MESSAGES, "filterBar.filter"),
      status,
      actions,
      size = "md",
      tone = "primary",
      className,
      classNames,
      ...rest
    } = useDefaultProps("FilterBar", inProps);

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
              <span role="status" className={cx("uir-filter-bar__status", classNames?.status)}>
                {status}
              </span>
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
