import { describe, expect, it } from "vitest";
import { dateTimeFormat, formatNumber, numberFormat } from "./intl";
import { hasModifier, parseHotkey } from "./keys";

describe("numberFormat and dateTimeFormat", () => {
  it("keep a formatter for each language and format", () => {
    expect(numberFormat("de")).toBe(numberFormat("de"));
    expect(numberFormat("de")).not.toBe(numberFormat("en"));
    expect(numberFormat("en", { style: "percent" }).format(0.5)).toBe("50%");
    expect(formatNumber(1234.567, "de")).toBe("1.234,57");
  });

  it("do not hold on to the time zone the computer had at first", () => {
    const fixed = { month: "long", timeZone: "UTC" } as const;
    expect(dateTimeFormat("en", fixed)).toBe(dateTimeFormat("en", fixed));
    expect(dateTimeFormat("en", { month: "long" })).not.toBe(
      dateTimeFormat("en", { month: "long" })
    );
  });
});

describe("parseHotkey and hasModifier", () => {
  it("read the keys", () => {
    expect(parseHotkey("Mod + Shift + K")).toMatchObject({ key: "k", mod: true, shift: true });
    expect(parseHotkey("mod++").key).toBe("+");
    const none = { altKey: false, ctrlKey: false, metaKey: false };
    expect(hasModifier(none)).toBe(false);
    expect(hasModifier({ ...none, metaKey: true })).toBe(true);
  });
});
