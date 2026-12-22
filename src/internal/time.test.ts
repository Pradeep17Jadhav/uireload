import { describe, expect, it } from "vitest";
import { dayPeriods, formatTime, fromISOTime, parseTime, toISOTime, usesHour12 } from "./time";

const h24 = { hour12: false, seconds: false };
const h12 = { hour12: true, seconds: false, locale: "en-US" };

describe("ISO times", () => {
  it.each([
    ["00:00", 0],
    ["09:30", 34_200],
    ["23:59:59", 86_399],
  ])("reads %s", (text, time) => {
    expect(fromISOTime(text)).toBe(time);
    expect(toISOTime(time, text.length === 8)).toBe(text);
  });

  it.each(["", "24:00", "9:30", "12:60", "12:00:60", "noon", null, undefined])(
    "does not read %s",
    (text) => {
      expect(fromISOTime(text)).toBeNull();
    }
  );
});

describe("parseTime", () => {
  it.each([
    ["14:05", "14:05"],
    ["14.05", "14:05"],
    ["1405", "14:05"],
    ["905", "09:05"],
    ["9", "09:00"],
    ["14h30", "14:30"],
    ["2:05 pm", "14:05"],
    ["2p", "14:00"],
    ["12 AM", "00:00"],
    ["12:30 p.m.", "12:30"],
    ["14:05 pm", "14:05"],
  ])("reads %s as %s", (text, iso) => {
    expect(toISOTime(parseTime(text, h12) ?? -1)).toBe(iso);
  });

  it.each(["", "25:00", "12:60", "0 pm", "soon", "1:2:3", "123456789", ":"])(
    "does not read %s",
    (text) => {
      expect(parseTime(text, h24)).toBeNull();
    }
  );

  it("waits for the whole time while someone is typing", () => {
    const whole = { whole: true };
    expect(parseTime("1", h24, whole)).toBeNull();
    expect(parseTime("1:3", h24, whole)).toBeNull();
    expect(parseTime("1:30", h24, whole)).toBe(5400);
    expect(parseTime("1:30", h12, whole)).toBeNull();
    expect(parseTime("1:30 PM", h12, whole)).toBe(48_600);
    expect(parseTime("13:30", h12, whole)).toBe(48_600);
    expect(parseTime("1:30", { ...h24, seconds: true }, whole)).toBeNull();
  });
});

describe("formatTime", () => {
  it("writes both clocks", () => {
    expect(formatTime(0, h24)).toBe("00:00");
    expect(formatTime(0, h12)).toBe("12:00 AM");
    expect(formatTime(43_200, h12)).toBe("12:00 PM");
    expect(formatTime(50_707, { ...h12, seconds: true })).toBe("2:05:07 PM");
  });

  it("reads back what it wrote, in any locale", () => {
    for (const locale of ["en-US", "en-GB", "hi-IN", "ko-KR", "zh-TW", "ar-EG", "ja-JP", "fr-FR"]) {
      const format = { hour12: true, seconds: false, locale };
      for (const time of [0, 3600, 43_200, 82_740]) {
        expect(parseTime(formatTime(time, format), format), `${locale} ${time}`).toBe(time);
      }
    }
    expect(dayPeriods("ko-KR").first).toBe(true);
  });
});

it("knows which clock a locale uses", () => {
  expect(usesHour12("en-US")).toBe(true);
  expect(usesHour12("de-DE")).toBe(false);
  expect(usesHour12("not a locale")).toBe(false);
});
