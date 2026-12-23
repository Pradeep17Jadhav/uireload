import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { QRCode } from "uireload/components/qr-code";
import { encode } from "./encode";

const text = (cells: boolean[][] | null) =>
  cells?.map((row) => row.map((dark) => (dark ? "#" : ".")).join("")).join("\n");

describe("QRCode", () => {
  /* The example of Annex I of ISO/IEC 18004, and what another encoder makes of it. */
  it("draws the three corners, the timing lines and the dark square", () => {
    const cells = encode("01234567", "M");
    expect(cells).toHaveLength(21);
    const drawn = (text(cells) ?? "").split("\n");
    for (const [x, y] of [
      [0, 0],
      [14, 0],
      [0, 14],
    ] as const) {
      expect(drawn.slice(y, y + 7).map((row) => row.slice(x, x + 7))).toEqual([
        "#######",
        "#.....#",
        "#.###.#",
        "#.###.#",
        "#.###.#",
        "#.....#",
        "#######",
      ]);
    }
    expect(drawn[6]?.slice(6, 15)).toBe("#.#.#.#.#");
    expect(drawn[13]?.[8]).toBe("#");
  });

  it("grows with the text, and gives up when it does not fit", () => {
    expect(encode("a", "L")).toHaveLength(21);
    expect(encode("a".repeat(100), "L")).toHaveLength(37);
    expect(encode("a".repeat(2953), "L")).toHaveLength(177);
    expect(encode("a".repeat(2954), "L")).toBeNull();
    expect(encode("7".repeat(7089), "L")).toHaveLength(177);
  });

  it("is a picture with a name", () => {
    const { rerender } = render(<QRCode value="https://example.com" />);
    expect(screen.getByRole("img", { name: "QR code" })).toBeInTheDocument();
    rerender(<QRCode value="https://example.com" label="Link to the menu" />);
    expect(screen.getByRole("img", { name: "Link to the menu" })).toBeInTheDocument();
  });

  it("asks for a new one when it is expired", async () => {
    const onRefresh = vi.fn();
    render(<QRCode value="x" status="expired" onRefresh={onRefresh} />);
    expect(screen.getByRole("status")).toHaveTextContent("expired");
    await userEvent.click(screen.getByRole("button"));
    expect(onRefresh).toHaveBeenCalledOnce();
  });

  it("says that a text is too long, and offers no download of it", () => {
    render(<QRCode value={"x".repeat(3000)} download="png" />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("leaves room for a logo", () => {
    const { container, rerender } = render(<QRCode value="https://example.com" errorLevel="H" />);
    const path = () => container.querySelector("path")?.getAttribute("d")?.length ?? 0;
    const whole = path();
    rerender(<QRCode value="https://example.com" logo="/logo.svg" />);
    expect(path()).toBeLessThan(whole);
    expect(container.querySelector("img")).toHaveAttribute("src", "/logo.svg");
  });
});
