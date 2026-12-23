/**
 * PageFooter: brand, columns of links and a last row, at the bottom of a site. Built on `List`,
 * `Link` and `Text`.
 */

import { forwardRef } from "react";
import { cx, isRenderable, useDefaultProps, useTranslator } from "../../internal";
import { Link } from "../link";
import { List, ListItem } from "../list";
import { Text } from "../text";
import type { PageFooterProps } from "./page-footer.types";

/**
 * The bottom of a site: brand, columns of links and a last row.
 *
 * **Use when** ending a page. Use it once, as the last element.
 *
 * **Use instead:** `Navbar` for the main navigation.
 *
 * @example
 * ```tsx
 * import { PageFooter } from "uireload/components/page-footer";
 *
 * <PageFooter
 *   brand="Acme"
 *   description="Project planning for small teams."
 *   groups={[{ title: "Help", links: [{ label: "Setup guide", href: "/guide" }] }]}
 *   bottomStart="© Acme"
 * />;
 * ```
 */
export const PageFooter = forwardRef<HTMLElement, PageFooterProps>(
  function PageFooter(inProps, ref) {
    const {
      brand,
      description,
      groups = [],
      bottomStart,
      bottomEnd,
      label: labelProp,
      linkComponent,
      titleAs = "h2",
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("PageFooter", inProps);
    const t = useTranslator(messages);
    const label = labelProp ?? t("pageFooter.navigation");

    const hasAbout = isRenderable(brand) || isRenderable(description);
    const hasMain = hasAbout || groups.length > 0;
    const hasBottom = isRenderable(bottomStart) || isRenderable(bottomEnd);

    return (
      <footer
        {...rest}
        ref={ref}
        className={cx("uir-page-footer", classNames?.root, className)}
        data-compact={hasMain ? undefined : ""}
      >
        {hasMain ? (
          <div className={cx("uir-page-footer__main", classNames?.main)}>
            {hasAbout ? (
              <div className={cx("uir-page-footer__about", classNames?.about)}>
                {isRenderable(brand) ? (
                  <div className={cx("uir-page-footer__brand", classNames?.brand)}>{brand}</div>
                ) : null}
                {isRenderable(description) ? (
                  <Text
                    as="div"
                    tone="muted"
                    className={cx("uir-page-footer__description", classNames?.description)}
                  >
                    {description}
                  </Text>
                ) : null}
              </div>
            ) : null}
            {groups.length > 0 ? (
              <nav aria-label={label} className={cx("uir-page-footer__nav", classNames?.nav)}>
                {groups.map((group, groupIndex) => (
                  <div
                    key={group.id ?? groupIndex}
                    className={cx("uir-page-footer__group", classNames?.group)}
                  >
                    <Text
                      as={titleAs}
                      variant="h5"
                      className={cx("uir-page-footer__group-title", classNames?.["group-title"])}
                    >
                      {group.title}
                    </Text>
                    <List
                      marker="none"
                      disablePadding
                      // Safari drops the list role from a list with no markers, so it is stated.
                      role="list"
                      className={cx("uir-page-footer__links", classNames?.links)}
                    >
                      {group.links.map(({ id, label: text, ...link }, index) => (
                        <ListItem key={id ?? index} disablePadding>
                          <Link
                            {...link}
                            as={linkComponent}
                            size="sm"
                            tone="neutral"
                            underline="hover"
                            className={cx("uir-page-footer__link", classNames?.link)}
                          >
                            {text}
                          </Link>
                        </ListItem>
                      ))}
                    </List>
                  </div>
                ))}
              </nav>
            ) : null}
          </div>
        ) : null}
        {hasBottom ? (
          <div className={cx("uir-page-footer__bottom", classNames?.bottom)}>
            {isRenderable(bottomStart) ? (
              <div className={cx("uir-page-footer__bottom-start", classNames?.["bottom-start"])}>
                {bottomStart}
              </div>
            ) : null}
            {isRenderable(bottomEnd) ? (
              <div className={cx("uir-page-footer__bottom-end", classNames?.["bottom-end"])}>
                {bottomEnd}
              </div>
            ) : null}
          </div>
        ) : null}
      </footer>
    );
  }
);
