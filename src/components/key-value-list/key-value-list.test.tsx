import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { KeyValueList } from "uireload/components/key-value-list";

describe("KeyValueList", () => {
  it("pairs each term with its value, in order", () => {
    render(
      <KeyValueList
        items={[
          { label: "Subtotal", value: "$120" },
          { label: "Discount", value: "-$20", tone: "success", description: "Spring sale" },
        ]}
        total={{ label: "Total", value: "$100" }}
      />
    );
    expect(screen.getAllByRole("term").map((node) => node.textContent)).toEqual([
      "Subtotal",
      "DiscountSpring sale",
      "Total",
    ]);
    const values = screen.getAllByRole("definition");
    expect(values.map((node) => node.textContent)).toEqual(["$120", "-$20", "$100"]);
    expect(values[1]?.parentElement).toHaveAttribute("data-tone", "success");
    expect(values[2]?.parentElement).toHaveAttribute("data-total");
  });

  it("shows a dash for a missing value, and zero as it is", () => {
    render(
      <KeyValueList
        items={[{ label: "Phone" }, { label: "Email", value: "" }, { label: "Orders", value: 0 }]}
      />
    );
    expect(screen.getAllByRole("definition").map((node) => node.textContent)).toEqual([
      "\u2013",
      "\u2013",
      "0",
    ]);
  });

  it("holds an icon and an action, and passes classes on", () => {
    const { container } = render(
      <KeyValueList
        layout="columns"
        items={[{ label: "ID", value: "42", icon: <svg />, action: <button>Copy</button> }]}
        classNames={{ value: "x-value", item: "x-item" }}
      />
    );
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(container.querySelector(".uir-key-value-list__icon")).toHaveAttribute(
      "aria-hidden",
      "true"
    );
    expect(container.querySelector(".uir-key-value-list__value")).toHaveClass("x-value");
    expect(container.firstElementChild).toHaveAttribute("data-layout", "columns");
  });
});
