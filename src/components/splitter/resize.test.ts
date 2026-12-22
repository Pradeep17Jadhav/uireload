import { describe, expect, it } from "vitest";

import { initialSizes, reach, resizePanels } from "./resize";

const free = { min: 10, max: 100, collapsible: false };

describe("splitter sizes", () => {
  it("shares what is left, and always adds up to 100", () => {
    expect(initialSizes([30, undefined])).toEqual([30, 70]);
    expect(initialSizes([undefined, 50, undefined])).toEqual([25, 50, 25]);
    expect(initialSizes([1, 3])).toEqual([25, 75]);
    expect(initialSizes([0, 0])).toEqual([50, 50]);
  });

  it("moves two neighbours, within both of their limits", () => {
    const limits = [free, { min: 20, max: 50, collapsible: false }, free];
    expect(resizePanels([30, 40, 30], limits, 0, 5)).toEqual([35, 35, 30]);
    expect(resizePanels([30, 40, 30], limits, 0, 90)).toEqual([50, 20, 30]);
    expect(resizePanels([30, 40, 30], limits, 0, -90)).toEqual([20, 50, 30]);
    expect(reach([30, 40, 30], limits, 0)).toEqual({ low: 20, high: 50 });
  });

  it("stays put when the limits contradict each other", () => {
    const limits = [
      { ...free, min: 80 },
      { ...free, min: 80 },
    ];
    expect(resizePanels([50, 50], limits, 0, 20)).toEqual([50, 50]);
  });

  it("closes past half of the smallest size, on either side", () => {
    const limits = [
      { min: 20, max: 100, collapsible: true },
      { min: 20, max: 100, collapsible: true },
    ];
    expect(resizePanels([30, 70], limits, 0, -15)).toEqual([20, 80]);
    expect(resizePanels([30, 70], limits, 0, -25)).toEqual([0, 100]);
    expect(resizePanels([30, 70], limits, 0, 65)).toEqual([100, 0]);
  });
});
