import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useThrowError } from "uireload";

import { ErrorBoundary } from "uireload/components/error-boundary";

let broken = true;
function Part() {
  if (broken) throw new Error("No sales");
  return <p>The chart</p>;
}

/* React writes every caught error to the console. */
beforeEach(() => {
  broken = true;
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

describe("ErrorBoundary", () => {
  it("adds nothing while all is well", () => {
    broken = false;
    const { container } = render(
      <ErrorBoundary>
        <Part />
      </ErrorBoundary>
    );
    expect(container.innerHTML).toBe("<p>The chart</p>");
  });

  it("says what happened, reports it once and tries again", async () => {
    const onError = vi.fn();
    const onReset = vi.fn(() => {
      broken = false;
    });
    render(
      <ErrorBoundary title="No chart" onError={onError} onReset={onReset}>
        <Part />
      </ErrorBoundary>
    );
    expect(screen.getByRole("alert")).toHaveTextContent("No chart");
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0]?.[1]).toHaveProperty("componentStack");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.getByText("The chart")).toBeInTheDocument();
  });

  it("tries again by itself when a key changes", () => {
    const page = (key: string) => (
      <ErrorBoundary resetKeys={[key]}>
        <Part />
      </ErrorBoundary>
    );
    const { rerender } = render(page("a"));
    broken = false;
    rerender(page("a"));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    rerender(page("b"));
    expect(screen.getByText("The chart")).toBeInTheDocument();
  });

  it("hides the error itself unless asked, and opens it with a button", async () => {
    const { rerender } = render(
      <ErrorBoundary>
        <Part />
      </ErrorBoundary>
    );
    expect(screen.queryByText(/No sales/)).toBeNull();
    rerender(
      <ErrorBoundary showDetails retry={false} actions={<a href="/">Start</a>}>
        <Part />
      </ErrorBoundary>
    );
    const button = screen.getByRole("button", { name: "Show details" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button);
    expect(screen.getByRole("button", { name: "Hide details" })).toBeInTheDocument();
    expect(screen.getByText(/No sales/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  it("draws a fallback of the app's own", async () => {
    render(
      <ErrorBoundary
        fallback={({ error, reset }) => (
          <button
            type="button"
            onClick={() => {
              broken = false;
              reset();
            }}
          >
            {(error as Error).message}
          </button>
        )}
      >
        <Part />
      </ErrorBoundary>
    );
    await userEvent.click(screen.getByRole("button", { name: "No sales" }));
    expect(screen.getByText("The chart")).toBeInTheDocument();
  });

  it("catches what `useThrowError` hands over from an event", async () => {
    function Press() {
      const throwError = useThrowError();
      const [text] = useState("Load");
      return (
        <button type="button" onClick={() => throwError(new Error("Offline"))}>
          {text}
        </button>
      );
    }
    render(
      <ErrorBoundary>
        <Press />
      </ErrorBoundary>
    );
    await userEvent.click(screen.getByRole("button", { name: "Load" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
