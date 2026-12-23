/** ErrorBoundary: keeps one part of a page from taking the rest with it. Built on `EmptyState` and `Button`. */

import { Component, forwardRef, useState, type ErrorInfo, type ReactNode } from "react";
import { cx, glyph, isRenderable, useDefaultProps, useTranslator } from "../../internal";
import { Button } from "../button";
import { Collapse } from "../collapse";
import { CopyButton } from "../copy-button";
import { EmptyState } from "../empty-state";
import type { ErrorBoundaryFallbackProps, ErrorBoundaryProps } from "./error-boundary.types";

interface CatcherProps {
  children: ReactNode;
  resetKeys: readonly unknown[];
  onError: ErrorBoundaryProps["onError"];
  onReset: ErrorBoundaryProps["onReset"];
  render: (props: ErrorBoundaryFallbackProps) => ReactNode;
}

/** React finds errors with a class and nothing else. */
class Catcher extends Component<CatcherProps, { caught: { error: unknown } | null }> {
  override state = { caught: null as { error: unknown } | null };

  static getDerivedStateFromError(error: unknown) {
    return { caught: { error } };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  override componentDidUpdate(before: CatcherProps, state: { caught: unknown }): void {
    /* Not in the update that caught it: what changed there is what broke it. */
    if (this.state.caught === null || state.caught === null) return;
    const now = this.props.resetKeys;
    const same =
      now.length === before.resetKeys.length &&
      now.every((key, index) => Object.is(key, before.resetKeys[index]));
    if (!same) this.setState({ caught: null });
  }

  reset = (): void => {
    this.props.onReset?.();
    this.setState({ caught: null });
  };

  override render(): ReactNode {
    const { caught } = this.state;
    if (caught === null) return this.props.children;
    return this.props.render({ error: caught.error, reset: this.reset });
  }
}

/** The error as text, with where it was thrown when the browser knows. */
function reportOf(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const said = `${error.name}: ${error.message}`;
  const { stack } = error;
  if (stack === undefined || stack === "") return said;
  /* Some browsers start the stack with the message, and some leave it out. */
  return stack.includes(error.message) ? stack : `${said}\n${stack}`;
}

/**
 * Shows a message in place of a part of the page that crashed, with a way to try again. The rest of the page
 * goes on working.
 *
 * **Use when** a part of a page can fail by itself: a chart, a widget, the content of a route.
 *
 * **Use instead:** `Alert` for a request that failed, and `error` on `DataTable` for its rows. Those are not
 * crashes, and your code knows about them.
 *
 * **Note:** React only catches what is thrown while drawing. For an error in an event or a request, use
 * the `useThrowError` hook, which hands it to the boundary above.
 *
 * @example
 * ```tsx
 * import { ErrorBoundary } from "uireload/components/error-boundary";
 *
 * <ErrorBoundary
 *   title="The sales chart could not be shown"
 *   onError={(error) => console.error(error)}
 *   resetKeys={["2026-03"]}
 * >
 *   <p>The chart goes here.</p>
 * </ErrorBoundary>;
 * ```
 */
export const ErrorBoundary = forwardRef<HTMLDivElement, ErrorBoundaryProps>(
  function ErrorBoundary(inProps, ref) {
    const {
      children,
      fallback,
      onError,
      onReset,
      resetKeys = [],
      display = "block",
      title,
      description,
      icon,
      retryLabel,
      retry = true,
      actions,
      showDetails = false,
      tone = "danger",
      size = "md",
      messages,
      className,
      classNames,
      ...rest
    } = useDefaultProps("ErrorBoundary", inProps);
    const t = useTranslator(messages);
    const [open, setOpen] = useState(false);
    const inline = display === "inline";

    const message = ({ error, reset }: ErrorBoundaryFallbackProps): ReactNode => {
      const report = showDetails ? reportOf(error) : "";
      const buttons = (
        <>
          {retry ? (
            <Button
              size={size === "lg" ? "md" : "sm"}
              variant={inline ? "ghost" : "outline"}
              tone={inline ? tone : "neutral"}
              startIcon={glyph("retry")}
              className={cx("uir-error-boundary__retry", classNames?.retry)}
              onClick={reset}
            >
              {retryLabel ?? t("errorBoundary.retry")}
            </Button>
          ) : null}
          {actions}
          {showDetails ? (
            <Button
              size={size === "lg" ? "md" : "sm"}
              variant="ghost"
              tone="neutral"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {t(open ? "errorBoundary.hideDetails" : "errorBoundary.showDetails")}
            </Button>
          ) : null}
        </>
      );
      return (
        <EmptyState
          /* It comes in place of something, so nobody would know without being told. */
          role="alert"
          {...rest}
          ref={ref}
          title={title ?? t("common.error")}
          titleAs="div"
          description={
            inline || description === null
              ? undefined
              : (description ?? (retry ? t("errorBoundary.description") : undefined))
          }
          icon={icon === null ? undefined : (icon ?? glyph("warning"))}
          tone={tone}
          size={inline ? "sm" : size}
          variant={display === "block" ? "outline" : "ghost"}
          layout={inline ? "inline" : "stacked"}
          align={inline ? "start" : "center"}
          actions={
            retry || showDetails || isRenderable(actions) ? (
              <div className={cx("uir-error-boundary__actions", classNames?.actions)}>
                {buttons}
              </div>
            ) : undefined
          }
          className={cx("uir-error-boundary", classNames?.root, className)}
          data-display={display}
        >
          {showDetails ? (
            <Collapse in={open}>
              <div className={cx("uir-error-boundary__details", classNames?.details)}>
                <pre tabIndex={0} className={cx("uir-error-boundary__report", classNames?.report)}>
                  {report}
                </pre>
                <CopyButton size="sm" value={report} className="uir-error-boundary__copy" />
              </div>
            </Collapse>
          ) : undefined}
        </EmptyState>
      );
    };

    return (
      <Catcher
        resetKeys={resetKeys}
        onError={onError}
        onReset={onReset}
        render={
          fallback === undefined
            ? message
            : (props) => (typeof fallback === "function" ? fallback(props) : fallback)
        }
      >
        {children}
      </Catcher>
    );
  }
);
