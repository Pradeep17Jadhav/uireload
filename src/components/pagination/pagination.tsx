/**
 * Pagination.
 *
 * A `<nav>` of real `<button>`s. The surface is derived from the WAI-ARIA pagination pattern.
 *
 * The one thing that makes it more than a row of buttons is the **status region**: pressing a page
 * number moves a pressed state and loads content, and neither is announced. Without it a screen reader
 * user has pressed something and been told nothing.
 */

import { forwardRef, Fragment, useMemo, useRef } from "react";
import {
  composeRefs,
  cx,
  useDefaultProps,
  useLocale,
  useTranslator,
  numberFormat,
} from "../../internal";
import { formatMessage } from "../../i18n";
import type { PaginationProps } from "./pagination.types";

import { GAP_END, GAP_START, paginationRange } from "./range";
import { FIT, useFit } from "./use-fit";

/**
 * Page numbers with previous and next buttons.
 *
 * **Use when** a long list or table is split into pages.
 *
 * **Use instead:** `Stepper` for steps of a task.
 *
 * **Note:** `page` counts from 0, so `page={0}` is shown as page 1. Nothing is drawn when
 * `pageCount` is 0 or 1.
 *
 * @example
 * ```tsx
 * import { useState } from "react";
 * import { Pagination } from "uireload/components/pagination";
 *
 * function Results() {
 *   const [page, setPage] = useState(0);
 *   return <Pagination page={page} pageCount={12} onPageChange={setPage} />;
 * }
 * ```
 */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(
  function Pagination(inProps, ref) {
    const props = useDefaultProps("Pagination", inProps);
    const {
      page = 0,
      pageCount,
      onPageChange,
      siblingCount = "auto",
      showEdges = true,
      layout = "numbers",
      responsive = true,
      variant = "plain",
      tone = "primary",
      shape = "rounded",
      totalItems,
      pageSize,
      showJump = false,
      getPageHref,
      announcePosition = true,
      pageLabel,
      previousLabel,
      nextLabel,
      firstLabel,
      lastLabel,
      size = "md",
      disabled = false,
      classNames,
      messages,
      className,
      style,
      ...rest
    } = props;
    const locale = useLocale(undefined);
    const t = useTranslator(messages);
    const rootRef = useRef<HTMLElement>(null);
    const setRoot = useMemo(() => composeRefs(rootRef, ref), [ref]);
    const fit = useFit(
      rootRef,
      responsive && siblingCount !== "all",
      [pageCount, siblingCount, showEdges, layout, size, totalItems, showJump].join()
    );
    const compact = layout === "compact" || fit >= FIT.compact;
    const showEnds = showEdges && fit < FIT.noEnds;

    const noun = pageLabel ?? t("common.page");
    const prevName = previousLabel ?? t("common.previousPage");
    const nextName = nextLabel ?? t("common.nextPage");
    const firstName = firstLabel ?? t("common.firstPage");
    const lastName = lastLabel ?? t("common.lastPage");

    /*
     * The page is clamped before anything else.
     *
     * `page` is a number the consumer passes, and a consumer whose total shrank under a stale index
     * would otherwise render a control with nothing pressed and every button pointing at a page that
     * does not exist.
     */
    const last = Math.max(0, Math.floor(pageCount) - 1);
    const current = Math.min(Math.max(0, Math.floor(page)), last);

    const go = (target: number): void => {
      if (disabled) return;
      // Out of range and no-op clicks are not changes, so they are not reported.
      if (target < 0 || target > last) return;
      if (target === current) return;
      onPageChange?.(target);
    };

    /*
     * The page-number window.
     *
     * First and last are always present, with a run around the current page between them. Dropping
     * either end would put the end of the collection two clicks away and out of sight, which is the
     * thing a page-number row exists to prevent.
     *
     * `all` is an explicit opt-out. Every other window gets smaller where the row does not fit.
     */
    const slots = useMemo(
      () => paginationRange(current, last, fit >= FIT.noSiblings ? 0 : siblingCount),
      [current, last, siblingCount, fit]
    );

    /*
     * A single page has nothing to paginate.
     *
     * Rendered as nothing at all rather than as one disabled button: a control taking space on screen
     * with nothing to say is worse than no control, and on a list of twenty tables it is twenty rows of
     * dead weight.
     */
    if (last < 1) return null;

    /** A button, or a link when the pages have addresses. */
    const step = (
      target: number,
      name: string,
      part: "control" | "page",
      content: React.ReactNode,
      rel?: "prev" | "next"
    ): React.ReactNode => {
      const here = part === "page" && target === current;
      const off =
        disabled || target < 0 || target > last || (part === "control" && target === current);
      const shared = {
        className: cx(`uir-pagination__${part}`, classNames?.[part]),
        "aria-label": name,
        "aria-current": here ? ("page" as const) : undefined,
        "data-current": here ? "" : undefined,
      };
      if (getPageHref !== undefined && !off) {
        return (
          <a
            {...shared}
            href={getPageHref(target)}
            rel={rel}
            onClick={(event) => {
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.altKey ||
                event.shiftKey ||
                onPageChange === undefined
              )
                return;
              event.preventDefault();
              go(target);
            }}
          >
            {content}
            {/* A search engine takes the name of a link from its text, and an arrow has none. */}
            {part === "control" ? <span className="uir-visually-hidden">{name}</span> : null}
          </a>
        );
      }
      return (
        <button {...shared} type="button" disabled={off} onClick={() => go(target)}>
          {content}
        </button>
      );
    };
    const arrow = (direction: "first" | "prev" | "next" | "last") => (
      <span
        className={cx("uir-pagination__chevron", classNames?.["chevron"])}
        data-direction={direction}
        aria-hidden="true"
      />
    );
    const number = (value: number): string => numberFormat(locale).format(value);

    return (
      <nav
        {...rest}
        ref={setRoot}
        /*
         * `aria-label`, not `aria-labelledby` from the surrounding page.
         *
         * A `<nav>` with no name is announced as "navigation" alongside every other `<nav>` on the
         * page, and a user moving between them by landmark has nothing to tell them apart.
         */
        aria-label={
          rest["aria-label"] ??
          (rest["aria-labelledby"] !== undefined
            ? undefined
            : pageLabel === undefined
              ? t("pagination.label")
              : `${pageLabel}s`)
        }
        className={cx("uir-pagination", classNames?.root, className)}
        style={style}
        data-size={size}
        data-fit={fit === FIT.all ? undefined : "narrow"}
        data-variant={variant === "plain" ? undefined : variant}
        data-tone={tone}
        data-shape={shape === "rounded" ? undefined : shape}
        data-disabled={disabled ? "" : undefined}
      >
        {totalItems !== undefined && pageSize !== undefined && totalItems > 0 ? (
          <span className={cx("uir-pagination__range", classNames?.["range"])}>
            {t("dataTable.range", {
              from: number(current * pageSize + 1),
              to: number(Math.min((current + 1) * pageSize, totalItems)),
              total: number(totalItems),
            })}
          </span>
        ) : null}
        {showEnds ? step(0, firstName, "control", arrow("first")) : null}
        {showEdges || compact
          ? step(current - 1, prevName, "control", arrow("prev"), "prev")
          : null}
        {compact ? (
          <span
            className={cx("uir-pagination__current", classNames?.["current"])}
            aria-hidden={announcePosition || undefined}
          >
            {formatMessage(`{current} ${t("common.of")}`, {
              current: number(current + 1),
              total: number(last + 1),
            })}
          </span>
        ) : (
          slots.map((slot) =>
            slot === GAP_START || slot === GAP_END ? (
              <span
                key={slot}
                className={cx("uir-pagination__gap", classNames?.["gap"])}
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <Fragment key={slot}>
                {step(slot, `${noun} ${number(slot + 1)}`, "page", number(slot + 1))}
              </Fragment>
            )
          )
        )}
        {showEdges || compact
          ? step(current + 1, nextName, "control", arrow("next"), "next")
          : null}
        {showEnds ? step(last, lastName, "control", arrow("last")) : null}
        {showJump ? (
          <label className={cx("uir-pagination__jump", classNames?.["jump"])}>
            <span>{t("pagination.goTo")}</span>
            <input
              key={current}
              type="text"
              inputMode="numeric"
              className="uir-pagination__input"
              disabled={disabled}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                const wanted = Number.parseInt(event.currentTarget.value, 10);
                event.currentTarget.value = "";
                if (!Number.isNaN(wanted)) go(Math.min(Math.max(wanted - 1, 0), last));
              }}
            />
          </label>
        ) : null}
        {announcePosition ? (
          <span
            className={cx("uir-pagination__status", classNames?.["status"])}
            role="status"
            aria-live="polite"
          >
            {/*
            Composed through `formatMessage` rather than by string concatenation.
           *
            "Page 3 of 12" in English is "Seite 3 von 12" in German and "ページ 3 / 12" in Japanese — the
            word order is not the same, so a template with a `{total}` placeholder is the only form a
            translator can work with.
           */}
            {formatMessage(`${noun} {current} ${t("common.of")}`, {
              current: number(current + 1),
              total: number(last + 1),
            })}
          </span>
        ) : null}
      </nav>
    );
  }
);
