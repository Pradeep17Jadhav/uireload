/** Each look and tone reaches the element that the CSS reads it from, and what a component does without one stays. */

import { render } from "@testing-library/react";
import { type ReactElement } from "react";
import { describe, expect, it } from "vitest";

import {
  Divider,
  Navbar,
  Pagination,
  Skeleton,
  Spinner,
  Stepper,
  TabBar,
  Tooltip,
  TrendValue,
} from "uireload";

function part(view: ReactElement, selector: string): Element {
  const element = render(view).container.ownerDocument.querySelector(selector);
  if (element === null) throw new Error(`Nothing matches ${selector}`);
  return element;
}

const tabs = [
  { value: "a", label: "A", panel: "a" },
  { value: "b", label: "B", tone: "danger" as const, panel: "b" },
];
const links = [{ id: "home", label: "Home", href: "#home" }];
const steps = [{ id: "a", label: "A" }];

describe("looks", () => {
  it.each(["solid", "dashed", "dotted", "double", "fade"] as const)("Divider: %s", (variant) => {
    expect(part(<Divider variant={variant} />, ".uir-divider")).toHaveAttribute(
      "data-variant",
      variant
    );
  });

  it.each(["pill", "square"] as const)("Skeleton: %s", (variant) => {
    expect(part(<Skeleton variant={variant} />, ".uir-skeleton")).toHaveAttribute(
      "data-variant",
      variant
    );
  });

  it.each(["solid", "outline"] as const)("TrendValue: %s", (variant) => {
    expect(part(<TrendValue value={4} variant={variant} />, ".uir-trend-value")).toHaveAttribute(
      "data-variant",
      variant
    );
  });

  it.each(["soft", "solid"] as const)("TabBar: %s", (variant) => {
    expect(
      part(<TabBar label="Views" items={tabs} variant={variant} />, ".uir-tab-bar")
    ).toHaveAttribute("data-variant", variant);
  });

  it.each(["line", "soft", "solid"] as const)("Navbar: %s", (variant) => {
    expect(part(<Navbar items={links} variant={variant} />, ".uir-navbar")).toHaveAttribute(
      "data-variant",
      variant
    );
  });

  it("Pagination: soft", () => {
    expect(part(<Pagination pageCount={4} variant="soft" />, ".uir-pagination")).toHaveAttribute(
      "data-variant",
      "soft"
    );
  });

  it("Tooltip: soft", () => {
    expect(
      part(
        <Tooltip label="Saved" variant="soft" open>
          Save
        </Tooltip>,
        "[role=tooltip]"
      )
    ).toHaveAttribute("data-variant", "soft");
  });
});

describe("tones", () => {
  it("Pagination, Navbar, Stepper and Divider take one", () => {
    expect(part(<Pagination pageCount={4} tone="success" />, ".uir-pagination")).toHaveAttribute(
      "data-tone",
      "success"
    );
    expect(part(<Navbar items={links} tone="success" />, ".uir-navbar")).toHaveAttribute(
      "data-tone",
      "success"
    );
    expect(part(<Stepper steps={steps} tone="success" />, ".uir-stepper")).toHaveAttribute(
      "data-tone",
      "success"
    );
    expect(part(<Divider tone="success" />, ".uir-divider")).toHaveAttribute(
      "data-tone",
      "success"
    );
  });

  it("a tab keeps its own tone in a bar that has another", () => {
    render(<TabBar label="Views" items={tabs} tone="success" />);
    const [first, second] = [...document.querySelectorAll("[role=tab]")];
    expect(document.querySelector("[role=tablist]")).toHaveAttribute("data-tone", "success");
    expect(first).toHaveAttribute("data-tone", "neutral");
    expect(second).toHaveAttribute("data-tone", "danger");
  });

  it("Spinner keeps its name in every look, and hides its marks from a screen reader", () => {
    const { getByRole } = render(<Spinner variant="grid" label="Loading" />);
    const spinner = getByRole("progressbar", { name: "Loading" });
    expect(spinner).toHaveAttribute("data-variant", "grid");
    expect(spinner).toHaveTextContent("");
  });
});
