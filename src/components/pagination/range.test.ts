import { describe, expect, it } from "vitest";

import { GAP_END, GAP_START, paginationRange, type Slot } from "./range";

/** Render slots as the user sees them: 1-based numbers and "…". */
const show = (slots: Slot[]): string =>
  slots.map((slot) => (typeof slot === "number" ? String(slot + 1) : "…")).join(" ");

const COUNTS = [1, 2, 5, 7, 10, 20] as const;
const SIBLINGS = ["auto", 1, 2, 3, "all"] as const;

describe("paginationRange: exact sequences", () => {
  it("20 pages, siblings auto, every page", () => {
    const expected = [
      "1 2 3 4 5 … 20",
      "1 2 3 4 5 … 20",
      "1 2 3 4 5 … 20",
      "1 2 3 4 5 … 20",
      "1 … 4 5 6 … 20",
      "1 … 5 6 7 … 20",
      "1 … 6 7 8 … 20",
      "1 … 7 8 9 … 20",
      "1 … 8 9 10 … 20",
      "1 … 9 10 11 … 20",
      "1 … 10 11 12 … 20",
      "1 … 11 12 13 … 20",
      "1 … 12 13 14 … 20",
      "1 … 13 14 15 … 20",
      "1 … 14 15 16 … 20",
      "1 … 15 16 17 … 20",
      "1 … 16 17 18 19 20",
      "1 … 16 17 18 19 20",
      "1 … 16 17 18 19 20",
      "1 … 16 17 18 19 20",
    ];
    expected.forEach((row, page) => {
      expect(show(paginationRange(page, 19, "auto")), `page ${page + 1}`).toBe(row);
    });
  });

  it("10 pages, siblings 2, every page", () => {
    const expected = [
      "1 2 3 4 5 6 7 … 10",
      "1 2 3 4 5 6 7 … 10",
      "1 2 3 4 5 6 7 … 10",
      "1 2 3 4 5 6 7 … 10",
      "1 2 3 4 5 6 7 … 10",
      "1 … 4 5 6 7 8 9 10",
      "1 … 4 5 6 7 8 9 10",
      "1 … 4 5 6 7 8 9 10",
      "1 … 4 5 6 7 8 9 10",
      "1 … 4 5 6 7 8 9 10",
    ];
    expected.forEach((row, page) => {
      expect(show(paginationRange(page, 9, 2)), `page ${page + 1}`).toBe(row);
    });
  });

  it("shows every page when the collection fits", () => {
    expect(show(paginationRange(0, 0, "auto"))).toBe("1");
    expect(show(paginationRange(1, 1, "auto"))).toBe("1 2");
    expect(show(paginationRange(3, 4, "auto"))).toBe("1 2 3 4 5");
    expect(show(paginationRange(6, 6, "auto"))).toBe("1 2 3 4 5 6 7");
    expect(show(paginationRange(9, 19, "all"))).toBe(
      Array.from({ length: 20 }, (_, i) => i + 1).join(" ")
    );
  });
});

describe("paginationRange: invariants for every count, sibling setting and page", () => {
  for (const count of COUNTS) {
    for (const siblings of SIBLINGS) {
      it(`${count} pages, siblings ${siblings}`, () => {
        const last = count - 1;
        const width =
          siblings === "all"
            ? count
            : Math.min(count, 2 * (siblings === "auto" ? 1 : siblings) + 5);

        for (let page = 0; page <= last; page += 1) {
          const slots = paginationRange(page, last, siblings);
          const where = `page ${page + 1}: ${show(slots)}`;
          const numbers = slots.filter((slot): slot is number => typeof slot === "number");

          // Constant width, and first, last and current always present.
          expect(slots.length, where).toBe(width);
          expect(numbers[0], where).toBe(0);
          expect(numbers[numbers.length - 1], where).toBe(last);
          expect(numbers, where).toContain(page);

          // Strictly increasing, no duplicates.
          for (let i = 1; i < numbers.length; i += 1) {
            expect(numbers[i]! > numbers[i - 1]!, where).toBe(true);
          }

          // At most one start gap and one end gap, never adjacent to each other, never first or last.
          expect(slots.filter((slot) => slot === GAP_START).length, where).toBeLessThanOrEqual(1);
          expect(slots.filter((slot) => slot === GAP_END).length, where).toBeLessThanOrEqual(1);
          expect(typeof slots[0], where).toBe("number");
          expect(typeof slots[slots.length - 1], where).toBe("number");

          slots.forEach((slot, i) => {
            if (typeof slot === "number") {
              const next = slots[i + 1];
              // Adjacent numbers are consecutive pages; a gap is never needed between them.
              if (typeof next === "number") expect(next, where).toBe(slot + 1);
              return;
            }
            const before = slots[i - 1] as number;
            const after = slots[i + 1];
            expect(typeof after, where).toBe("number");
            // A gap hides at least two pages: never zero, never exactly one.
            expect((after as number) - before - 1, where).toBeGreaterThanOrEqual(2);
          });
        }
      });
    }
  }
});
