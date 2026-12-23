import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CopyButton } from "uireload/components/copy-button";

const writeText = vi.fn<(text: string) => Promise<void>>();
beforeEach(() => {
  vi.useFakeTimers();
  writeText.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
});
afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(navigator, "clipboard");
});
const press = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button"));
    await Promise.resolve();
  });
};

describe("CopyButton", () => {
  it("copies, says so, and goes back to how it was", async () => {
    const onCopied = vi.fn();
    render(<CopyButton value="npm i uireload" timeout={1000} onCopied={onCopied} />);
    expect(screen.getByRole("button")).toHaveAccessibleName("Copy");
    await press();
    expect(writeText).toHaveBeenCalledWith("npm i uireload");
    expect(onCopied).toHaveBeenCalledWith("npm i uireload");
    expect(screen.getByRole("button")).toHaveAttribute("data-copied");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByRole("button")).not.toHaveAttribute("data-copied");
  });

  it("asks a function for the text when it is pressed", async () => {
    const value = vi.fn(() => Promise.resolve("later"));
    render(<CopyButton value={value} />);
    expect(value).not.toHaveBeenCalled();
    await press();
    await act(async () => Promise.resolve());
    expect(writeText).toHaveBeenCalledWith("later");
  });

  it("reports that it could not", async () => {
    const error = new Error("no");
    writeText.mockRejectedValue(error);
    const onCopyError = vi.fn();
    const onCopied = vi.fn();
    render(<CopyButton value="x" onCopyError={onCopyError} onCopied={onCopied} />);
    await press();
    await act(async () => Promise.resolve());
    expect(onCopyError).toHaveBeenCalledOnce();
    expect(onCopied).not.toHaveBeenCalled();
    expect(screen.getByRole("button")).not.toHaveAttribute("data-copied");
  });

  it("shows the text beside the button, and can be disabled", async () => {
    render(<CopyButton display="field" value="abc-123" disabled />);
    expect(screen.getByText("abc-123")).toBeInTheDocument();
    await press();
    expect(writeText).not.toHaveBeenCalled();
  });
});
