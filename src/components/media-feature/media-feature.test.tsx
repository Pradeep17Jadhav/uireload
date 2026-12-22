import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MediaFeature } from "uireload/components/media-feature";

const items = [
  {
    title: "Sorted",
    eyebrow: "Spending",
    description: "Every payment",
    points: ["By month"],
    actions: <a href="#more">More</a>,
    media: <img alt="A chart" src="data:," />,
  },
  { title: "Shared", media: <img alt="Two people" src="data:," /> },
];
const sides = (root: HTMLElement) =>
  [...root.querySelectorAll(".uir-media-feature__row")].map((row) =>
    row.getAttribute("data-media")
  );

describe("MediaFeature", () => {
  it("puts the text before its picture, whatever the side", () => {
    const { container } = render(<MediaFeature items={items} />);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
    expect(container.querySelector(".uir-media-feature__row")).toHaveTextContent(
      "SpendingSortedEvery paymentBy monthMore"
    );
    for (const row of container.querySelectorAll(".uir-media-feature__row"))
      expect(row.firstElementChild).toHaveClass("uir-media-feature__copy");
  });

  it("changes sides with each row, or keeps to one", () => {
    const { container, rerender } = render(<MediaFeature items={items} />);
    expect(sides(container)).toEqual(["end", "start"]);
    rerender(<MediaFeature items={items} mediaSide="start" titleAs="h2" />);
    expect(sides(container)).toEqual(["start", "start"]);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(2);
  });
});
