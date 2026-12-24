import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ChatComposer } from "uireload/components/chat-composer";

const field = () => screen.getByRole("textbox", { name: "Message" });
const png = new File(["1"], "one.png", { type: "image/png" });
const pdf = new File(["12345"], "two.pdf", { type: "application/pdf" });

describe("ChatComposer", () => {
  it("sends on Enter, without the space around the text, and empties the field", async () => {
    const onSend = vi.fn();
    render(<ChatComposer onSend={onSend} />);
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    await userEvent.type(field(), "  Hello{Shift>}{Enter}{/Shift}there {Enter}");
    expect(onSend).toHaveBeenCalledExactlyOnceWith({ text: "Hello\nthere", files: [] });
    expect(field()).toHaveValue("");
    await userEvent.type(field(), "   {Enter}");
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it("keeps the text when `onSend` says no", async () => {
    render(<ChatComposer onSend={() => false} defaultValue="Hello" />);
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(field()).toHaveValue("Hello");
    expect(field()).toHaveFocus();
  });

  it("can send on Ctrl and Enter instead", async () => {
    const onSend = vi.fn();
    render(<ChatComposer onSend={onSend} sendOn="mod-enter" />);
    await userEvent.type(field(), "One{Enter}two");
    expect(onSend).not.toHaveBeenCalled();
    await userEvent.type(field(), "{Control>}{Enter}{/Control}");
    expect(onSend).toHaveBeenCalledWith({ text: "One\ntwo", files: [] });
  });

  it("does not send the Enter that accepts a composed word", () => {
    const onSend = vi.fn();
    render(<ChatComposer onSend={onSend} defaultValue="こん" />);
    fireEvent.keyDown(field(), { key: "Enter", isComposing: true });
    expect(onSend).not.toHaveBeenCalled();
  });

  it("stops an answer with its button and with Escape, and does not send meanwhile", async () => {
    const onStop = vi.fn();
    const onSend = vi.fn();
    render(<ChatComposer onSend={onSend} responding onStop={onStop} defaultValue="Next" />);
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));
    await userEvent.type(field(), "{Escape}{Enter}");
    expect(onStop).toHaveBeenCalledTimes(2);
    expect(onSend).not.toHaveBeenCalled();
    expect(field()).toHaveValue("Next");
  });

  it("takes files from the button, a paste and a drop, and turns the wrong ones away", async () => {
    const onSend = vi.fn();
    const onFileReject = vi.fn();
    const { container } = render(
      <ChatComposer
        onSend={onSend}
        attachable
        accept="image/*"
        maxFiles={2}
        onFileReject={onFileReject}
      />
    );
    const chooser = container.querySelector<HTMLInputElement>("input[type=file]");
    fireEvent.change(chooser as HTMLInputElement, { target: { files: [png, png] } });
    expect(screen.getAllByRole("listitem")).toHaveLength(1);

    const paste = createEvent.paste(field(), { clipboardData: { files: [pdf] } });
    fireEvent(field(), paste);
    expect(onFileReject).toHaveBeenLastCalledWith(pdf, "type");
    expect(field()).toHaveAccessibleDescription(/two\.pdf/);

    const more = [2, 3].map((n) => new File(["1"], `${n}.png`, { type: "image/png" }));
    fireEvent.drop(container.firstChild as Element, {
      dataTransfer: { types: ["Files"], files: more },
    });
    expect(onFileReject).toHaveBeenLastCalledWith(more[1], "too-many");
    await userEvent.click(screen.getByRole("button", { name: /Remove 2\.png/ }));
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onSend).toHaveBeenCalledWith({ text: "", files: [png] });
    expect(screen.queryByRole("listitem")).toBeNull();
  });

  it("sends a suggestion, or fills the field with it", async () => {
    const onSend = vi.fn();
    const suggestions = ["Hello", { label: "Order", value: "Where is my order?" }];
    const { rerender } = render(
      <ChatComposer onSend={onSend} suggestions={suggestions} defaultValue="A draft" />
    );
    await userEvent.click(screen.getByRole("button", { name: "Order" }));
    expect(onSend).toHaveBeenCalledWith({ text: "Where is my order?", files: [] });
    expect(field()).toHaveValue("A draft");
    rerender(<ChatComposer onSend={onSend} suggestions={suggestions} suggestionAction="fill" />);
    await userEvent.click(screen.getByRole("button", { name: "Order" }));
    expect(field()).toHaveValue("Where is my order?");
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it("counts near the limit, and sends nothing longer", async () => {
    const onSend = vi.fn();
    render(<ChatComposer onSend={onSend} maxLength={10} />);
    await userEvent.type(field(), "123");
    expect(screen.queryByText("3 / 10")).toBeNull();
    await userEvent.type(field(), "45678901{Enter}");
    expect(screen.getByText("11 / 10")).toBeInTheDocument();
    expect(field()).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    expect(onSend).not.toHaveBeenCalled();
  });

  it("can be controlled, disabled and busy", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <ChatComposer onSend={vi.fn()} value="A" onValueChange={onValueChange} />
    );
    await userEvent.type(field(), "b");
    expect(onValueChange).toHaveBeenCalledWith("Ab");
    expect(field()).toHaveValue("A");
    rerender(<ChatComposer onSend={vi.fn()} value="A" disabled attachable />);
    expect(field()).toBeDisabled();
    expect(screen.getByRole("button", { name: "Attach files" })).toBeDisabled();
    rerender(<ChatComposer onSend={vi.fn()} value="A" sending hint="Be kind" />);
    expect(screen.getByRole("button", { name: "Send" })).toHaveAttribute("aria-busy", "true");
    expect(field()).toHaveAccessibleDescription("Be kind");
  });
});

describe("ChatComposer: files", () => {
  it("refuses a file over maxFileSize, and reports the ones it takes", () => {
    const onFilesChange = vi.fn();
    const onFileReject = vi.fn();
    render(
      <ChatComposer
        onSend={() => undefined}
        attachable
        maxFileSize={3}
        onFilesChange={onFilesChange}
        onFileReject={onFileReject}
        classNames={{ error: "x-error" }}
      />
    );
    const input = document.querySelector("input[type=file]") as HTMLInputElement;
    const small = new File(["ab"], "small.txt");
    const large = new File(["abcdef"], "large.txt");
    fireEvent.change(input, { target: { files: [small, large] } });
    expect(onFilesChange).toHaveBeenCalledExactlyOnceWith([small]);
    expect(onFileReject).toHaveBeenCalledExactlyOnceWith(large, "too-large");
    expect(document.querySelector(".x-error")).toHaveTextContent("large.txt");
  });
});
