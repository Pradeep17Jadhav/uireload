import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { UIReloadConfigProvider } from "uireload";
import { Button } from "uireload/components/button";
import { ButtonGroup } from "uireload/components/button-group";
import { IconButton } from "uireload/components/icon-button";

describe("ButtonGroup", () => {
  it("is a named group", () => {
    render(
      <ButtonGroup label="Export">
        <Button>PDF</Button>
      </ButtonGroup>
    );
    expect(screen.getByRole("group", { name: "Export" })).toHaveAttribute("data-attached");
  });

  it("gives its look to every button, also inside a wrapper, and lets a button's own props win", () => {
    const Wrapper = ({ children }: { children: ReactNode }) => <>{children}</>;
    render(
      <ButtonGroup label="Export" variant="soft" tone="success" size="lg" disabled>
        <Wrapper>
          <Button>PDF</Button>
        </Wrapper>
        <Button tone="danger" disabled={false}>
          CSV
        </Button>
        <IconButton aria-label="More" />
      </ButtonGroup>
    );
    const pdf = screen.getByRole("button", { name: "PDF" });
    expect(pdf).toHaveAttribute("data-variant", "soft");
    expect(pdf).toHaveAttribute("data-tone", "success");
    expect(pdf).toHaveAttribute("data-size", "lg");
    expect(pdf).toHaveAttribute("data-disabled");
    const csv = screen.getByRole("button", { name: "CSV" });
    expect(csv).toHaveAttribute("data-tone", "danger");
    expect(csv).not.toHaveAttribute("data-disabled");
    expect(screen.getByRole("button", { name: "More" })).toHaveAttribute("data-size", "lg");
  });

  it("keeps the app's defaults for what the group does not set", () => {
    render(
      <UIReloadConfigProvider defaults={{ Button: { variant: "ghost", tone: "info" } }}>
        <ButtonGroup label="Export" tone="danger">
          <Button>PDF</Button>
        </ButtonGroup>
      </UIReloadConfigProvider>
    );
    expect(screen.getByRole("button")).toHaveAttribute("data-variant", "ghost");
    expect(screen.getByRole("button")).toHaveAttribute("data-tone", "danger");
  });

  it("lets the caller's own name win", () => {
    render(<ButtonGroup label="Export" aria-label="Export the report" orientation="vertical" />);
    expect(screen.getByRole("group", { name: "Export the report" })).toHaveAttribute(
      "data-orientation",
      "vertical"
    );
  });
});
