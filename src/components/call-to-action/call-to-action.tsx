/**
 * CallToAction: the band that asks for the next step. Built on `Tile` and `SectionHeader`.
 */

import { forwardRef } from "react";
import { cx, isRenderable, useDefaultProps, useSafeId } from "../../internal";
import { SectionHeader } from "../section-header";
import { Tile } from "../tile";
import type { CallToActionProps } from "./call-to-action.types";

/**
 * A banner that asks the reader to take the next step.
 *
 * **Use when** a page should end by asking for one thing. Use it once per page.
 *
 * **Use instead:** `SectionHeader` to open a section, `Alert` for a message.
 *
 * @example
 * ```tsx
 * import { Button } from "uireload/components/button";
 * import { CallToAction } from "uireload/components/call-to-action";
 *
 * <CallToAction
 *   title="Plan your next project with us"
 *   description="Start with an example."
 *   actions={<Button variant="solid">Get started</Button>}
 * />;
 * ```
 */
export const CallToAction = forwardRef<HTMLElement, CallToActionProps>(
  function CallToAction(inProps, ref) {
    const {
      title,
      eyebrow,
      description,
      actions,
      footnote,
      layout = "stacked",
      variant = "soft",
      tone = "primary",
      elevation,
      size = "md",
      titleAs = "h2",
      className,
      classNames,
      ...rest
    } = useDefaultProps("CallToAction", inProps);
    const titleId = useSafeId("uir-call-to-action");

    return (
      <Tile
        // A labelled section is a landmark, so the band can be jumped to. `aria-label` replaces it.
        aria-labelledby={rest["aria-label"] === undefined ? titleId : undefined}
        {...rest}
        as="section"
        ref={ref}
        tone={tone}
        elevation={elevation}
        className={cx("uir-call-to-action", classNames?.root, className)}
        classNames={{ body: cx("uir-call-to-action__body", classNames?.body) }}
        data-layout={layout}
        data-variant={variant}
        data-size={size}
      >
        <SectionHeader
          className={cx("uir-call-to-action__header", classNames?.header)}
          title={title}
          titleAs={titleAs}
          titleId={titleId}
          eyebrow={eyebrow}
          description={description}
          actions={actions}
          size={size}
          tone={tone}
          align={layout === "split" ? "start" : "center"}
          layout={layout}
        />
        {isRenderable(footnote) ? (
          <div className={cx("uir-call-to-action__footnote", classNames?.footnote)}>{footnote}</div>
        ) : null}
      </Tile>
    );
  }
);
