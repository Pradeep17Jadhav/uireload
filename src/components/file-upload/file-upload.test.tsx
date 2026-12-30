import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  FileUpload,
  type FileUploadHandle,
  type FileUploadItem,
  type FileUploadRejection,
} from "uireload/components/file-upload";
import { accepts, formatSize } from "../../internal";

const file = (name: string, size = 10, type = "application/pdf") =>
  new File(["x".repeat(size)], name, { type });
const input = (root: HTMLElement) => root.querySelector("input[type=file]") as HTMLInputElement;
const choose = (root: HTMLElement, ...files: File[]) =>
  act(() => void fireEvent.change(input(root), { target: { files } }));

describe("file helpers", () => {
  it.each([
    ["a.pdf", "application/pdf", ".pdf", true],
    ["a.PDF", "", ".pdf", true],
    ["a.png", "image/png", "image/*", true],
    ["a.png", "image/png", "application/pdf, .doc", false],
    ["a.png", "image/png", undefined, true],
  ])("%s of type %s against %s is %s", (name, type, accept, expected) => {
    expect(accepts(file(name, 1, type), accept)).toBe(expected);
  });

  it("writes sizes for people", () => {
    expect(formatSize(1_840_000, "en")).toBe("1.8 MB");
  });
});

describe("FileUpload", () => {
  it("lists what is chosen and lets it be removed", async () => {
    const onValueChange = vi.fn<(items: FileUploadItem[]) => void>();
    const onRemove = vi.fn();
    const { container } = render(
      <FileUpload label="Files" multiple onValueChange={onValueChange} onRemove={onRemove} />
    );
    choose(container, file("a.pdf"), file("b.pdf"));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(onValueChange.mock.lastCall?.[0].map((item) => item.name)).toEqual(["a.pdf", "b.pdf"]);
    await userEvent.click(screen.getByRole("button", { name: "Remove a.pdf" }));
    expect(screen.queryByText("a.pdf")).toBeNull();
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it("replaces the file when only one is allowed", () => {
    const { container } = render(<FileUpload label="File" />);
    choose(container, file("a.pdf"));
    choose(container, file("b.pdf"));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("b.pdf")).toBeInTheDocument();
  });

  it("turns files away with a reason", () => {
    const onReject = vi.fn<(rejections: FileUploadRejection[]) => void>();
    const { container } = render(
      <FileUpload
        label="Files"
        multiple
        accept=".pdf"
        maxSize={100}
        minSize={5}
        maxFiles={2}
        validate={(candidate) => (candidate.name === "bad.pdf" ? "Not this one" : null)}
        onReject={onReject}
      />
    );
    choose(
      container,
      file("a.pdf"),
      file("a.pdf"),
      file("c.png", 10, "image/png"),
      file("big.pdf", 200),
      file("tiny.pdf", 1),
      file("bad.pdf"),
      file("d.pdf"),
      file("e.pdf")
    );
    const reasons = Object.fromEntries(
      (onReject.mock.lastCall?.[0] ?? []).map((entry) => [entry.file.name, entry.reason])
    );
    expect(reasons).toMatchObject({
      "c.png": "type",
      "big.pdf": "too-large",
      "tiny.pdf": "too-small",
      "bad.pdf": "custom",
      "e.pdf": "too-many",
    });
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("alert")).toHaveTextContent("Not this one");
  });

  it("takes dropped files, and ignores them when disabled", () => {
    const onFilesAdd = vi.fn();
    const drop = (root: HTMLElement) =>
      fireEvent.drop(root.querySelector(".uir-file-upload__dropzone") as HTMLElement, {
        dataTransfer: { files: [file("a.pdf")], items: [], types: ["Files"] },
      });
    const { container, rerender } = render(<FileUpload label="Files" onFilesAdd={onFilesAdd} />);
    drop(container);
    expect(onFilesAdd).toHaveBeenCalledOnce();
    rerender(<FileUpload label="Files" onFilesAdd={onFilesAdd} disabled />);
    drop(container);
    expect(onFilesAdd).toHaveBeenCalledOnce();
  });

  it("uploads, shows progress and ends as done", async () => {
    let handle: FileUploadHandle | undefined;
    let finish: (result: { url: string }) => void = () => undefined;
    const { container } = render(
      <FileUpload
        label="Files"
        upload={(_, given) => {
          handle = given;
          return new Promise((resolve) => (finish = resolve));
        }}
      />
    );
    choose(container, file("a.pdf"));
    await waitFor(() => expect(handle).toBeDefined());
    act(() => void handle?.onProgress(40));
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
    await act(async () => {
      finish({ url: "/a.pdf" });
      await Promise.resolve();
    });
    expect(screen.getByRole("link", { name: "a.pdf" })).toHaveAttribute("href", "/a.pdf");
  });

  it("offers another try after a failure", async () => {
    const upload = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error("Connection lost"))
      .mockResolvedValueOnce(undefined);
    const { container } = render(<FileUpload label="Files" upload={upload} />);
    choose(container, file("a.pdf"));
    await userEvent.click(await screen.findByRole("button", { name: "Try a.pdf again" }));
    expect(upload).toHaveBeenCalledTimes(2);
    expect(await screen.findByText(/Uploaded/)).toBeInTheDocument();
  });

  it("stops an upload that is cancelled", async () => {
    let signal: AbortSignal | undefined;
    const { container } = render(
      <FileUpload
        label="Files"
        upload={(_, handle) => {
          signal = handle.signal;
          return new Promise(() => undefined);
        }}
      />
    );
    choose(container, file("a.pdf"));
    await userEvent.click(await screen.findByRole("button", { name: "Cancel a.pdf" }));
    expect(signal?.aborted).toBe(true);
    expect(screen.queryByRole("listitem")).toBeNull();
  });
});

describe("FileUpload: edge cases", () => {
  it("accepts everything for */*", () => {
    expect(accepts(file("a.png", 1, "image/png"), "*/*")).toBe(true);
    expect(accepts(file("a", 1, ""), "*/*")).toBe(true);
  });

  it("keeps every file of a folder", () => {
    const { container } = render(<FileUpload label="Files" directory />);
    choose(container, file("a.pdf"), file("b.pdf"));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("stops a drop on a disabled field from opening the file, and adds nothing", () => {
    const { container } = render(<FileUpload label="Files" disabled />);
    const zone = container.querySelector(".uir-file-upload__zone, [data-dragging], label")!;
    const dataTransfer = { types: ["Files"], files: [file("a.pdf")], dropEffect: "copy" };
    expect(fireEvent.dragOver(zone, { dataTransfer })).toBe(false);
    expect(fireEvent.drop(zone, { dataTransfer })).toBe(false);
    expect(screen.queryByRole("listitem")).toBeNull();
  });

  it("treats an upload that throws at once as a failure", async () => {
    const { container } = render(
      <FileUpload
        label="Files"
        upload={() => {
          throw new Error("no network");
        }}
      />
    );
    choose(container, file("a.pdf"));
    expect(await screen.findByRole("button", { name: "Try a.pdf again" })).toBeInTheDocument();
  });

  it("says one file, not 1 files", () => {
    const { container } = render(<FileUpload label="Files" multiple maxFiles={1} />);
    choose(container, file("a.pdf"), file("b.pdf"));
    expect(container.textContent).not.toMatch(/1 files/);
  });
});

describe("FileUpload: disabled", () => {
  it("does not send a file again", () => {
    const upload = vi.fn();
    render(
      <FileUpload
        label="Receipts"
        disabled
        upload={upload}
        defaultValue={[{ id: "a", name: "a.pdf", status: "error", file: new File(["a"], "a.pdf") }]}
      />
    );
    for (const button of screen.getAllByRole("button", { name: /a\.pdf/ })) {
      expect(button).toBeDisabled();
    }
  });
});

describe("FileUpload: sizes and checks", () => {
  it("does not write a thousand of a unit when rounding reaches the next one", () => {
    expect(formatSize(999_950, "en")).toBe("1 MB");
    expect(formatSize(999_400, "en")).toBe("999 kB");
    expect(formatSize(999, "en")).toBe("999 byte");
  });

  it("runs your own check only on files that passed the others", () => {
    const validate = vi.fn(() => null);
    render(<FileUpload label="Files" accept=".pdf" validate={validate} />);
    fireEvent.drop(document.querySelector(".uir-file-upload__dropzone")!, {
      dataTransfer: { files: [new File(["a"], "a.txt", { type: "text/plain" })], types: ["Files"] },
    });
    expect(validate).not.toHaveBeenCalled();
  });
});
