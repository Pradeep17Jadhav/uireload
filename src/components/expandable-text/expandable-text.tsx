/**
 * ExpandableText: long text cut off after a few lines, with a button for the rest.
 *
 * The stylesheet cuts it, by lines and not by letters, so all of it is in the page from the start: for a
 * search in the page, for a screen reader and for search engines. The button only shows when a line is cut.
 */

import { forwardRef, useEffect, useRef, useState, type CSSProperties } from "react";
import { activeElementOf } from "../../internal/dom";
import {
  cx,
  useTranslator,
  useControllableState,
  useDefaultProps,
  useSafeId,
} from "../../internal";
import type { ExpandableTextProps } from "./expandable-text.types";

/**
 * Text that is cut off after a few lines, with "Show more" to read the rest.
 *
 * **Use when** text of an unknown length would push the page down: a review, a comment, a description.
 *
 * **Use instead:** `Text` with `lines` when the rest is on another page, `Collapse` for content that is
 * hidden as a whole.
 *
 * **Note:** the button is left out when the text fits. A link in the hidden part opens it on focus.
 *
 * @example
 * ```tsx
 * import { ExpandableText } from "uireload/components/expandable-text";
 *
 * <ExpandableText lines={2}>
 *   The room was larger than in the pictures, with a view of the river. Breakfast was served until eleven,
 *   and the staff found us a crib within minutes. We would stay here again.
 * </ExpandableText>;
 * ```
 */
export const ExpandableText = forwardRef<HTMLDivElement, ExpandableTextProps>(
  function ExpandableText(inProps, ref) {
    const {
      children,
      lines = 3,
      expanded: expandedProp,
      defaultExpanded = false,
      onExpandedChange,
      moreLabel,
      lessLabel,
      hideLess = false,
      fade = false,
      as: Content = "div",
      messages,
      className,
      classNames,
      style,
      ...rest
    } = useDefaultProps("ExpandableText", inProps);
    const t = useTranslator(messages);
    const contentId = useSafeId("uir-expandable");
    const contentRef = useRef<HTMLElement>(null);
    const [expanded, setExpanded] = useControllableState<boolean>({
      value: expandedProp,
      defaultValue: defaultExpanded,
      onChange: onExpandedChange,
    });

    /* Whether there is more than fits. Only known while it is cut, so it keeps its answer when opened. */
    const [long, setLong] = useState(false);
    useEffect(() => {
      const content = contentRef.current;
      if (content === null || expanded) return;
      const measure = (): void => setLong(content.scrollHeight > content.clientHeight + 1);
      measure();
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(measure);
      observer.observe(content);
      return () => observer.disconnect();
    }, [children, expanded, lines]);

    const showToggle = expanded ? !hideLess && (long || defaultExpanded) : long;

    return (
      <div
        {...rest}
        ref={ref}
        className={cx("uir-expandable-text", classNames?.root, className)}
        style={{ "--uir-expandable-text-lines": lines, ...style } as CSSProperties}
        data-expanded={expanded ? "" : undefined}
        data-fade={fade && long && !expanded ? "" : undefined}
      >
        <Content
          ref={contentRef}
          id={contentId}
          tabIndex={hideLess ? -1 : undefined}
          className={cx("uir-expandable-text__content", classNames?.content)}
          onFocus={() => {
            /* Focus on a link that is cut off would be focus on nothing. */
            const content = contentRef.current;
            const focused = activeElementOf(content);
            if (expanded || content === null || focused === null) return;
            const cut = content.getBoundingClientRect().bottom;
            if (focused.getBoundingClientRect().bottom > cut || content.scrollTop > 0) {
              content.scrollTop = 0;
              setExpanded(true);
            }
          }}
        >
          {children}
        </Content>
        {showToggle ? (
          <button
            type="button"
            className={cx("uir-expandable-text__toggle", classNames?.toggle)}
            aria-expanded={expanded}
            aria-controls={contentId}
            onClick={() => {
              /* The button is about to go, and focus would be lost with it. */
              if (hideLess) contentRef.current?.focus({ preventScroll: true });
              setExpanded(!expanded);
            }}
          >
            {expanded
              ? (lessLabel ?? t("expandableText.less"))
              : (moreLabel ?? t("expandableText.more"))}
          </button>
        ) : null}
      </div>
    );
  }
);
