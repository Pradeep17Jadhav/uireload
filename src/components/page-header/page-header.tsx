/**
 * PageHeader: the top of a page in an app. Built on `Breadcrumbs`, `IconButton` and `Text`.
 */

import { forwardRef, type ElementType } from "react";
import { cx, glyph, isRenderable, useTranslator, useDefaultProps } from "../../internal";
import { Breadcrumbs } from "../breadcrumbs";
import { IconButton } from "../icon-button";
import { Text } from "../text";
import type { PageHeaderProps } from "./page-header.types";

/**
 * The title of a page, with the path to it, its status and its actions.
 *
 * **Use when** a page in an app needs a title and something to do beside it.
 *
 * **Use instead:** `SectionHeader` for a part of a page or a marketing page, `Navbar` for the bar with
 * the site's links.
 *
 * **Note:** the title is an `h1`. Set `titleAs` if the page has one already.
 *
 * @example
 * ```tsx
 * import { Button } from "uireload/components/button";
 * import { PageHeader } from "uireload/components/page-header";
 *
 * <PageHeader
 *   breadcrumbs={[
 *     { id: "orders", label: "Orders", href: "/orders" },
 *     { id: "1042", label: "Order 1042" },
 *   ]}
 *   title="Order 1042"
 *   description="Placed on 15 March by Asha Rao"
 *   actions={<Button variant="solid">Refund</Button>}
 * />;
 * ```
 */
export const PageHeader = forwardRef<HTMLElement, PageHeaderProps>(
  function PageHeader(inProps, ref) {
    const {
      title,
      eyebrow,
      breadcrumbs,
      structuredData,
      back,
      media,
      status,
      description,
      meta,
      actions,
      children,
      size = "md",
      divider = false,
      sticky = false,
      titleAs = "h1",
      linkComponent,
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("PageHeader", inProps);
    const t = useTranslator(messages);
    const backLink: { as?: ElementType; href?: string } =
      back?.href === undefined ? {} : { as: linkComponent ?? "a", href: back.href };

    return (
      <header
        {...rest}
        ref={ref}
        className={cx("uir-page-header", classNames?.root, className)}
        data-size={size}
        data-divider={divider ? "" : undefined}
        data-sticky={sticky ? "" : undefined}
      >
        {breadcrumbs !== undefined && breadcrumbs.length > 0 ? (
          <Breadcrumbs
            items={breadcrumbs}
            maxItems="auto"
            size="sm"
            structuredData={structuredData}
            linkComponent={linkComponent}
            messages={messages}
            className={cx("uir-page-header__breadcrumbs", classNames?.breadcrumbs)}
          />
        ) : null}
        <div className={cx("uir-page-header__main", classNames?.main)}>
          {back === undefined ? null : (
            <IconButton
              {...backLink}
              variant="ghost"
              size={size}
              aria-label={back.label ?? t("pageHeader.back")}
              onClick={() => back.onClick?.()}
              className={cx("uir-page-header__back", classNames?.back)}
            >
              {glyph("chevron-end")}
            </IconButton>
          )}
          {isRenderable(media) ? (
            <div className={cx("uir-page-header__media", classNames?.media)}>{media}</div>
          ) : null}
          <div className={cx("uir-page-header__copy", classNames?.copy)}>
            {isRenderable(eyebrow) ? (
              <Text
                as="div"
                overline
                size="xs"
                tone="muted"
                className={cx("uir-page-header__eyebrow", classNames?.eyebrow)}
              >
                {eyebrow}
              </Text>
            ) : null}
            <div className={cx("uir-page-header__heading", classNames?.heading)}>
              <Text
                as={titleAs}
                variant="h2"
                className={cx("uir-page-header__title", classNames?.title)}
              >
                {title}
              </Text>
              {isRenderable(status) ? (
                <div className={cx("uir-page-header__status", classNames?.status)}>{status}</div>
              ) : null}
            </div>
            {isRenderable(description) ? (
              <Text
                as="div"
                tone="muted"
                className={cx("uir-page-header__description", classNames?.description)}
              >
                {description}
              </Text>
            ) : null}
            {isRenderable(meta) ? (
              <Text as="div" tone="muted" className={cx("uir-page-header__meta", classNames?.meta)}>
                {meta}
              </Text>
            ) : null}
          </div>
          {isRenderable(actions) ? (
            <div className={cx("uir-page-header__actions", classNames?.actions)}>{actions}</div>
          ) : null}
        </div>
        {isRenderable(children) ? (
          <div className={cx("uir-page-header__content", classNames?.content)}>{children}</div>
        ) : null}
      </header>
    );
  }
);
