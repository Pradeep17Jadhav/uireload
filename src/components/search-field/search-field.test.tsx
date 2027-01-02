import { FormField } from "uireload/components/form-field";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { UIReloadConfigProvider } from "uireload";
import { SearchField } from "uireload/components/search-field";

afterEach(() => vi.useRealTimers());

describe("SearchField", () => {
  it("reports typing and searches on Enter", async () => {
    const onValueChange = vi.fn();
    const onSearch = vi.fn();
    render(<SearchField onValueChange={onValueChange} onSearch={onSearch} />);
    const input = screen.getByRole("searchbox", { name: "Search" });
    await userEvent.type(input, "ab");
    expect(onValueChange).toHaveBeenLastCalledWith("ab");
    expect(onSearch).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    expect(onSearch).toHaveBeenCalledExactlyOnceWith("ab");
  });

  it("waits for a pause when searchDelay is set, and Enter skips the wait", () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    render(<SearchField searchDelay={300} onSearch={onSearch} />);
    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "a" } });
    act(() => void vi.advanceTimersByTime(200));
    fireEvent.change(input, { target: { value: "as" } });
    act(() => void vi.advanceTimersByTime(299));
    expect(onSearch).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(1));
    expect(onSearch).toHaveBeenCalledExactlyOnceWith("as");
    fireEvent.change(input, { target: { value: "ash" } });
    fireEvent.keyDown(input, { key: "Enter" });
    act(() => void vi.advanceTimersByTime(1000));
    expect(onSearch).toHaveBeenCalledTimes(2);
  });

  it("clears with the button and with Escape, and keeps the focus", async () => {
    const onClear = vi.fn();
    render(<SearchField defaultValue="asha" onClear={onClear} />);
    const input = screen.getByRole("searchbox");
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
    await userEvent.type(input, "x{Escape}");
    expect(input).toHaveValue("");
    expect(onClear).toHaveBeenCalledTimes(2);
  });

  it("offers no clear button when there is nothing it may clear", () => {
    const { rerender } = render(<SearchField defaultValue="a" readOnly />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<SearchField defaultValue="a" clearable={false} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("searches from its button", async () => {
    const onSearch = vi.fn();
    render(<SearchField defaultValue="asha" submitButton="Go" onSearch={onSearch} />);
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onSearch).toHaveBeenCalledWith("asha");
  });

  it("takes the focus on its shortcut, but not while someone is typing", async () => {
    render(
      <>
        <input aria-label="other" />
        <SearchField shortcut="/" />
      </>
    );
    const input = screen.getByRole("searchbox");
    await userEvent.type(screen.getByLabelText("other"), "/");
    expect(input).not.toHaveFocus();
    act(() => void (document.activeElement as HTMLElement).blur());
    fireEvent.keyDown(document.body, { key: "/" });
    expect(input).toHaveFocus();
  });

  it("says that it is loading", () => {
    render(<SearchField loading label="Customers" />);
    expect(screen.getByRole("searchbox", { name: "Customers" })).toBeInTheDocument();
    expect(screen.getAllByRole("status")[0]).toHaveTextContent(/loading/i);
  });
});

describe("SearchField: name and shortcut", () => {
  it("takes its name from a FormField", () => {
    render(
      <FormField label="Find an invoice">
        <SearchField />
      </FormField>
    );
    expect(screen.getByRole("searchbox", { name: "Find an invoice" })).toBeInTheDocument();
  });

  it("looks as the app's defaults for Textbox say, unless its label floats by itself", () => {
    const app = (floatingLabel?: boolean) => (
      <UIReloadConfigProvider defaults={{ Textbox: { variant: "outline" } }}>
        <SearchField label="Find" floatingLabel={floatingLabel} />
      </UIReloadConfigProvider>
    );
    const { container, rerender } = render(app());
    const box = () => container.querySelector(".uir-search-field");
    expect(box()).toHaveAttribute("data-variant", "outline");
    rerender(app(true));
    expect(box()).toHaveAttribute("data-variant", "outline");
    rerender(<SearchField label="Find" />);
    expect(box()).toHaveAttribute("data-variant", "simple");
  });

  it("names the Windows key as `Kbd` does", () => {
    const { container } = render(<SearchField label="Find" shortcut="meta+k" />);
    expect(container.querySelector("kbd")).toHaveTextContent(/^(Win K|⌘K)$/);
  });

  it("writes the shortcut the way ARIA spells keys", () => {
    render(<SearchField label="Find" shortcut="mod+k" />);
    expect(screen.getByRole("searchbox")).toHaveAttribute(
      "aria-keyshortcuts",
      expect.stringMatching(/^(Control|Meta)\+K$/)
    );
  });
});
