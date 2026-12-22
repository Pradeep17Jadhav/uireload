import { describe, expect, it } from "vitest";

import {
  addMonths,
  formatDate,
  fromISO,
  makeDate,
  monthNames,
  parseDate,
  toISO,
  toISOMonth,
  weekdayNames,
} from "./date";

describe("date helpers", () => {
  it("round-trips ISO days and rejects impossible ones", () => {
    expect(toISO(fromISO("2026-03-07")!)).toBe("2026-03-07");
    expect(toISOMonth(fromISO("2026-03")!)).toBe("2026-03");
    expect(fromISO("2026-02-30")).toBeNull();
    expect(fromISO("07/03/2026")).toBeNull();
    expect(fromISO("")).toBeNull();
  });

  it("formats patterns, including localised month names", () => {
    const date = makeDate(2026, 2, 7);
    expect(formatDate(date, "DD/MM/YYYY")).toBe("07/03/2026");
    expect(formatDate(date, "D.M.YY")).toBe("7.3.26");
    expect(formatDate(date, "MMMM YYYY", "en")).toBe("March 2026");
    expect(formatDate(date, "MMM D", "en")).toBe("Mar 7");
  });

  it("parses typed dates leniently and validates strictly", () => {
    expect(toISO(parseDate("07/03/2026", "DD/MM/YYYY")!)).toBe("2026-03-07");
    expect(toISO(parseDate("7-3-26", "DD/MM/YYYY")!)).toBe("2026-03-07");
    expect(toISO(parseDate("07032026", "DD/MM/YYYY")!)).toBe("2026-03-07");
    expect(toISO(parseDate("2026-03-07", "YYYY-MM-DD")!)).toBe("2026-03-07");
    expect(parseDate("31/02/2026", "DD/MM/YYYY")).toBeNull();
    expect(parseDate("7/3", "DD/MM/YYYY")).toBeNull();
    expect(parseDate("ab/cd/efgh", "DD/MM/YYYY")).toBeNull();
  });

  it("parses month names", () => {
    expect(toISOMonth(parseDate("march 2026", "MMMM YYYY", "en")!)).toBe("2026-03");
    expect(toISOMonth(parseDate("Sept 2026", "MMMM YYYY", "en")!)).toBe("2026-09");
    expect(toISOMonth(parseDate("3 2026", "MMMM YYYY", "en")!)).toBe("2026-03");
    expect(parseDate("Foo 2026", "MMMM YYYY", "en")).toBeNull();
  });

  it("clamps month arithmetic to the month's length", () => {
    expect(toISO(addMonths(makeDate(2024, 0, 31), 1))).toBe("2024-02-29");
    expect(toISO(addMonths(makeDate(2026, 0, 15), -13))).toBe("2024-12-15");
  });

  it("orders weekday names from the week start", () => {
    expect(weekdayNames("en", "short", 1)[0]).toBe("Mon");
    expect(weekdayNames("en", "short", 0)[0]).toBe("Sun");
  });
});

describe("dates in locales with a calendar of their own", () => {
  it.each(["fa", "ar-SA", "th"])("names Gregorian months in %s", (locale) => {
    const january = monthNames(locale, "long")[0] as string;
    const gregorian = new Intl.DateTimeFormat(locale, {
      calendar: "gregory",
      month: "long",
      timeZone: "UTC",
    });
    expect(january).toBe(gregorian.format(Date.UTC(2026, 0, 15)));
  });

  it("reads back a month name of two characters", () => {
    const text = formatDate(makeDate(2026, 0, 7), "D MMM YYYY", "ja");
    expect(toISO(parseDate(text, "D MMM YYYY", "ja")!)).toBe("2026-01-07");
  });
});
