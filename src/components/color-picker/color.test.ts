import { describe, expect, it } from "vitest";

import { hexToHsva, hsvaToHex, normalizeHex } from "./color";

describe("colour conversions", () => {
  it("reads the ways people write a hex colour", () => {
    expect(normalizeHex(" #ABC ", false)).toBe("#aabbcc");
    expect(normalizeHex("4f46e5", false)).toBe("#4f46e5");
    expect(normalizeHex("#abcd", true)).toBe("#aabbccdd");
    expect(normalizeHex("#4f46e5FF", true)).toBe("#4f46e5");
    for (const text of ["", "#", "#ab", "#abcde", "red", "#4f46e580", "#abcd"])
      expect(normalizeHex(text, false), text).toBeNull();
  });

  it("goes there and back for every hue, grey and opacity", () => {
    for (const hex of [
      "#000000",
      "#ffffff",
      "#808080",
      "#ff0000",
      "#ffff00",
      "#00ff00",
      "#00ffff",
      "#0000ff",
      "#ff00ff",
      "#4f46e5",
      "#12345678",
      "#ff000000",
    ])
      expect(hsvaToHex(hexToHsva(hex)), hex).toBe(hex);
  });

  it("knows its hues", () => {
    expect(hexToHsva("#00ff00")).toEqual({ h: 120, s: 1, v: 1, a: 1 });
    expect(hexToHsva("#ff00ff").h).toBe(300);
    expect(hsvaToHex({ h: 360, s: 1, v: 1, a: 1 })).toBe("#ff0000");
  });
});
