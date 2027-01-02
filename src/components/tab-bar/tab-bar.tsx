/**
 * Tab bar.
 *
 * `role="tablist"`, `role="tab"` and `role="tabpanel"`, with the APG tabs pattern's keyboard contract
 * on top: one tab stop for the whole strip, and arrow keys that move focus between tabs.
 *
 * Manual activation by default, which is the single most consequential decision here and the one the
 * APG is explicit about. Arrow keys move *focus*; Enter or Space moves *selection*. The alternative —
 * moving selection as focus moves — means arrowing past four tabs fires four network requests, and on a
 * tab set that is not wrapped in a router it destroys the form data on the tab the user left.
 */

import { forwardRef, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { activeElementOf } from "../../internal/dom";
import {
  composeHandlers,
  composeRefs,
  dataAttributes,
  cx,
  FoundPanel,
  glyph,
  idPart,
  useControllableState,
  useDefaultProps,
  useReorder,
  useSlidingMark,
  useTranslator,
  hasModifier,
  isRenderable,
} from "../../internal";
import type { TabBarProps } from "./tab-bar.types";

/**
 * Tabs that switch between panels in the same place.
 *
 * **Use when** one thing has a few equal views: overview, activity, settings.
 *
 * **Use instead:** `Navbar` for links to pages, `Stepper` for steps in order,
 * `ToggleButtonGroup` for a filter with no panels.
 *
 * **Note:** Tabs are data in `items`, with the content in each item's `panel`. `variant="pill"` suits a small
 * area such as a card.
 *
 * @example
 * ```tsx
 * import { TabBar } from "uireload/components/tab-bar";
 *
 * <TabBar
 *   label="Project"
 *   defaultValue="overview"
 *   items={[
 *     { value: "overview", label: "Overview", panel: "Everything at a glance." },
 *     { value: "activity", label: "Activity", panel: "What changed this week." },
 *   ]}
 * />;
 * ```
 */
export const TabBar = forwardRef<HTMLDivElement, TabBarProps>(function TabBar(inProps, ref) {
  const props = useDefaultProps("TabBar", inProps);
  const {
    label,
    items,
    value: valueProp,
    defaultValue,
    onValueChange,
    onReorder,
    dragHandle = false,
    onClose,
    actions,
    messages,
    lazy = false,
    orientation = "horizontal",
    variant = "underline",
    tone = "primary",
    size = "md",
    fullWidth = false,
    indicatorPosition = "auto",
    scrollable = true,
    activation = "auto",
    disabled = false,
    classNames,
    className,
    style,
    onKeyDown,
    ...rest
  } = props;

  const baseId = useId();
  const stripRef = useRef<HTMLDivElement>(null);
  const t = useTranslator(messages);
  const movable = onReorder !== undefined && !disabled;
  const reorder = useReorder({
    enabled: movable,
    container: stripRef,
    items: "[role='tab']",
    grip: "[data-uir-handle]",
    axis: orientation === "vertical" ? "block" : "inline",
    onMove: (order) => onReorder?.(order),
    nameOf: (value) => {
      const item = items.find((candidate) => candidate.value === value);
      return item?.textValue ?? (typeof item?.label === "string" ? item.label : value);
    },
    t,
  });

  /* ---- Which tabs can be reached -------------------------------------- */

  const reachable = useMemo(
    () => items.filter((item) => item.disabled !== true).map((item) => item.value),
    [items]
  );

  /*
   * The selected tab, defaulted to the first selectable one.
   *
   * Defaulting rather than allowing "nothing selected" is why `value` is `string | undefined` rather
   * than `string | null`: a `tablist` with no selected tab has panels that are all `aria-hidden` and an
   * association that means nothing.
   *
   * The `?? ""` fallback is a last resort for the empty case — a bar with no items, or one where every
   * item is disabled. It selects nothing rather than selecting an absent value, and the component is
   * documented as requiring at least one selectable item.
   */
  const fallback = reachable[0] ?? "";

  const [stored, setSelected] = useControllableState<string>({
    value: valueProp,
    defaultValue: defaultValue ?? fallback,
    onChange: onValueChange,
  });

  /*
   * Left to itself, the bar always has a selected tab: the first one when the items arrive after the bar
   * does, or when the selected one is taken away. A `value` from outside is shown as it is.
   */
  const selected =
    valueProp === undefined && !items.some((item) => item.value === stored) ? fallback : stored;

  /* ---- Focus ---------------------------------------------------------- */

  /*
   * Which tab holds focus, which is not the same as which is selected.
   *
   * Plain state, not `useControllableState`: it is internal, and exposing it would put a second source
   * of truth for "which tab" on the public API. It exists at all because under *manual* activation the
   * two genuinely differ — arrowing across the strip moves focus and leaves the selection where it was.
   */
  const [focused, setFocused] = useState<string | undefined>(selected);

  const focusTab = useCallback((value: string) => {
    const node = stripRef.current?.querySelector<HTMLElement>(
      `[data-uir-value="${CSS.escape(value)}"]`
    );
    // Scrolling is left on: a tab past the edge of the strip would otherwise take focus out of sight.
    node?.focus();
  }, []);

  /* The one tab `Tab` reaches: the focused one, else the selected one, else the first that can be reached. */
  const tabStop = [focused, selected].find((value) => reachable.includes(value ?? "")) ?? fallback;

  const stripRefs = useMemo(() => composeRefs(stripRef, ref), [ref]);
  useSlidingMark({
    container: stripRef,
    selector: "[data-selected]",
    pseudo: variant === "underline" || variant === "enclosed" ? "::after" : "::before",
    current: selected,
  });

  /**
   * Select a tab, moving focus with it.
   *
   * One function for both, because a tab that is selected but not focused — or focused but not
   * selected, under automatic activation — is a state the keyboard cannot produce and the mouse can
   * only produce by accident.
   */
  const select = useCallback(
    (value: string) => {
      if (disabled) return;
      setSelected(value);
      setFocused(value);
      focusTab(value);
    },
    [disabled, focusTab, setFocused, setSelected]
  );

  /* ---- Keyboard ------------------------------------------------------- */

  /**
   * Whether an arrow key should change the selection as well as the focus.
   *
   * `auto` means the platform's convention: a horizontal strip is a list of things you press, so
   * Enter and Space activate; a vertical strip is a listbox, so the arrows do. Which is why the mode is
   * derived from the orientation rather than being one flat default.
   */
  const autoActivate =
    activation === "automatic" || (activation === "auto" && orientation === "vertical");

  const step = useCallback(
    (from: number, delta: number) => {
      /*
       * Move from **focus**, not from the selection.
       *
       * They are the same thing only under automatic activation. Under manual activation the selection
       * is wherever the user last pressed Enter, and stepping from it would send the user somewhere
       * they did not navigate to — the strip would appear to ignore the arrow keys after the first
       * one.
       */
      const next = reachable[(from + delta + reachable.length) % reachable.length];
      if (next === undefined) return;

      if (autoActivate) {
        select(next);
        return;
      }

      setFocused(next);
      focusTab(next);
    },
    [autoActivate, focusTab, reachable, select, setFocused]
  );

  const goTo = useCallback(
    (value: string | undefined) => {
      if (value === undefined) return;
      if (autoActivate) {
        select(value);
        return;
      }
      setFocused(value);
      focusTab(value);
    },
    [autoActivate, focusTab, select, setFocused]
  );

  const canClose = (value: string): boolean =>
    onClose !== undefined &&
    !disabled &&
    items.some((item) => item.value === value && item.closable !== false && item.disabled !== true);
  /** The tab after the closed one takes its place, or the one before when it was the last. */
  const closeTab = (value: string): void => {
    const at = reachable.indexOf(value);
    const next = reachable[at + 1] ?? reachable[at - 1];
    const hadFocus = stripRef.current?.contains(activeElementOf(stripRef.current));
    onClose?.(value);
    if (next === undefined) return;
    if (value === selected) setSelected(next);
    if (hadFocus === true) {
      setFocused(next);
      focusTab(next);
    }
  };

  const onKeyDownInner = (event: React.KeyboardEvent<HTMLDivElement>): void => {
    if (disabled || reorder.onKeyDown(event)) return;

    /*
     * Which tab the key applies to.
     *
     * Read from the event target rather than from `focused`, because a mouse click sets focus without
     * going through the roving handler and the two would otherwise disagree until the first keypress.
     */
    const target = event.target as HTMLElement;
    const value = target.dataset["uirValue"];
    if (value === undefined) return;
    if (hasModifier(event)) return;
    if (event.key === "Delete" && canClose(value)) {
      event.preventDefault();
      closeTab(value);
      return;
    }
    const index = reachable.indexOf(value);
    if (index === -1) return;

    // Only the arrows of the strip's own axis. The others belong to the page, which scrolls with them.
    const vertical = orientation === "vertical";

    switch (event.key) {
      case vertical ? "ArrowDown" : "ArrowRight":
        event.preventDefault();
        step(index, 1);
        return;
      case vertical ? "ArrowUp" : "ArrowLeft":
        event.preventDefault();
        step(index, -1);
        return;
      case "Home":
        event.preventDefault();
        goTo(reachable[0]);
        return;
      case "End":
        event.preventDefault();
        goTo(reachable[reachable.length - 1]);
        return;
      case "Enter":
      case " ":
        /*
         * Select the focused tab.
         *
         * `preventDefault` on Space, or the page scrolls behind the tab strip — which is the classic
         * symptom of a control that handles Space without claiming it.
         */
        event.preventDefault();
        select(value);
        return;
      default:
    }
  };

  const handleKeyDown = composeHandlers<React.KeyboardEvent<HTMLDivElement>>(
    onKeyDownInner,
    onKeyDown
  );

  /* ---- Keeping focus legal -------------------------------------------- */

  /**
   * Focus follows a selection made from outside.
   *
   * A controlled tab bar whose `value` changes without the user touching it — a deep link, a reset
   * button — would otherwise leave focus on a tab that is no longer selected while the selected tab is
   * the one the keyboard user believes they are on.
   */
  useEffect(() => {
    if (selected === undefined) return;
    if (stripRef.current === null) return;
    if (stripRef.current.contains(activeElementOf(stripRef.current))) return;

    setFocused(selected);
  }, [selected]);

  const selectedTone = items.find((item) => item.value === selected)?.tone ?? "neutral";

  return (
    <div
      {...rest}
      className={cx("uir-tab-bar", classNames?.root, className)}
      style={style}
      data-orientation={orientation}
      data-variant={variant}
      data-size={size}
      data-full-width={fullWidth ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-scrollable={scrollable ? "" : undefined}
      data-indicator={indicatorPosition === "auto" ? "auto" : indicatorPosition}
      data-tone={selectedTone}
      data-has-actions={isRenderable(actions) ? "" : undefined}
    >
      {/*
        The strip.

        `role="tablist"` with an `aria-orientation` that is *not* stated for a horizontal bar, because
        `horizontal` is the default value and stating it is redundant markup for every reader. The
        vertical case states it, and the arrow keys follow the same axis.
      */}
      <div
        ref={stripRefs}
        role="tablist"
        className={cx("uir-tab-bar__strip", classNames?.["strip"])}
        data-tone={tone}
        aria-label={label}
        aria-orientation={orientation === "vertical" ? "vertical" : undefined}
        onKeyDown={handleKeyDown}
        onPointerDown={reorder.onPointerDown}
        aria-describedby={movable ? `${baseId}-help` : undefined}
        data-movable={movable ? "" : undefined}
      >
        {items.map((item) => {
          const isSelected = item.value === selected;
          const isFocused = item.value === focused;
          const isDisabled = disabled || item.disabled === true;
          /*
           * `textValue` only, and never derived from a plain-text label.
           *
           * An `aria-label` *replaces* the content, so setting one from a plain-text label would drop
           * the badge out of the accessible name — which is exactly the case the badge exists for. A
           * plain-text label needs no override because the platform derives the name correctly.
           */
          const text = item.textValue;

          return (
            <button
              key={item.value}
              {...dataAttributes(item)}
              /*
               * `data-uir-value` rather than a generated per-tab id for the strip's own selector: a
               * value can contain characters that are awkward in an id and in an attribute selector.
               * This is the `data-uir-*` namespace doing its job — it is read by `step`, not styled.
               */
              data-uir-value={item.value}
              id={`${baseId}-tab-${idPart(item.value)}`}
              type="button"
              role="tab"
              className={cx("uir-tab-bar__tab", classNames?.["tab"])}
              aria-selected={isSelected}
              /*
               * `aria-controls` only when there is a panel to control.
               *
               * An `aria-controls` pointing at an id that does not exist is an invalid ARIA value, and
               * axe reports it as critical — which is correct, because a reference that resolves to
               * nothing tells a screen reader the tab is broken. A consumer rendering their own panel
               * reads the tab's `id` from the DOM and associates it themselves.
               */
              aria-controls={
                isRenderable(item.panel) ? `${baseId}-panel-${idPart(item.value)}` : undefined
              }
              aria-label={text}
              aria-keyshortcuts={canClose(item.value) ? "Delete" : undefined}
              disabled={isDisabled}
              data-selected={isSelected ? "" : undefined}
              data-focused={isFocused ? "" : undefined}
              data-tone={item.tone ?? "neutral"}
              /*
               * The roving tabindex.
               *
               * Exactly one tab is tabbable, so Tab enters the strip once and leaves on the next press.
               * Every tab being tabbable would make a five-tab strip cost six Tab presses to cross.
               */
              tabIndex={item.value === tabStop && !isDisabled ? 0 : -1}
              onFocus={() => {
                if (isDisabled) return;
                setFocused(item.value);
                /*
                 * Automatic activation on focus.
                 *
                 * Guarded on the *next* tab being different, so holding an arrow key through a
                 * selection does not re-select it fifty times a second.
                 */
                if (autoActivate && item.value !== selected) select(item.value);
              }}
              onClick={composeHandlers<React.MouseEvent<HTMLButtonElement>>(() => {
                select(item.value);
              }, undefined)}
            >
              {movable && dragHandle && !isDisabled ? (
                /* For a finger. A mouse drags the whole tab, and the keyboard has Alt with an arrow key. */
                <span
                  className={cx("uir-tab-bar__handle", classNames?.["handle"])}
                  aria-hidden="true"
                  data-uir-handle=""
                >
                  {glyph("grip")}
                </span>
              ) : null}
              {isRenderable(item.icon) ? (
                <span className={cx("uir-tab-bar__icon", classNames?.["icon"])} aria-hidden="true">
                  {item.icon}
                </span>
              ) : null}
              <span className={cx("uir-tab-bar__label", classNames?.["label"])}>{item.label}</span>

              {/*
                The badge is inside the button and inside the tab's label, so it is part of the
                accessible name. A count that a screen reader cannot announce is a count only sighted
                users see — which is the opposite of what a count is for.
              */}
              {isRenderable(item.badge) ? (
                <span className={cx("uir-tab-bar__badge", classNames?.["badge"])}>
                  {item.badge}
                </span>
              ) : null}
              {canClose(item.value) ? (
                /* For the pointer. The keyboard and screen readers have the Delete key, as a tab holds no button. */
                <span
                  className={cx("uir-tab-bar__close", classNames?.["close"])}
                  aria-hidden="true"
                  onClick={(event) => {
                    event.stopPropagation();
                    closeTab(item.value);
                  }}
                >
                  <svg viewBox="0 0 24 24" focusable="false">
                    <path d="m7 7 10 10M17 7 7 17" />
                  </svg>
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {isRenderable(actions) ? (
        <div className={cx("uir-tab-bar__actions", classNames?.["actions"])}>{actions}</div>
      ) : null}
      {movable ? (
        <span id={`${baseId}-help`} hidden>
          {t("reorder.help")}
        </span>
      ) : null}

      {/*
        The panels.
        *
        `role="tabpanel"`, `aria-labelledby` back at its tab, and `tabIndex={0}` so a keyboard user can
        scroll it — a panel with no tab stop is a panel whose overflow is unreachable from the
        keyboard.
        *
        `hidden` rather than unmounted unless `lazy` is set, so that the text is in the page
        for a search engine. `FoundPanel` lets find in page and a link from a search result open it.
        */}
      {items.map((item) => {
        if (!isRenderable(item.panel)) return null;

        /*
         * `lazy` unmounts the unselected panels; the default keeps them mounted and `hidden`.
         *
         * Unmounting is what a consumer opts into — it is cheaper — and it is opt-in because it costs
         * find-in-page and the search engine: neither can find text in a tab that was never rendered.
         */
        if (lazy && item.value !== selected) return null;

        return (
          <FoundPanel
            key={`panel-${item.value}`}
            id={`${baseId}-panel-${idPart(item.value)}`}
            role="tabpanel"
            className={cx("uir-tab-bar__panel", classNames?.["panel"])}
            aria-labelledby={`${baseId}-tab-${idPart(item.value)}`}
            tabIndex={0}
            hidden={item.value !== selected}
            onFound={
              disabled || item.disabled === true
                ? undefined
                : () => {
                    setSelected(item.value);
                    setFocused(item.value);
                  }
            }
          >
            {item.panel}
          </FoundPanel>
        );
      })}
    </div>
  );
});
