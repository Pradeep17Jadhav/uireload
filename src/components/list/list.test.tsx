import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
} from "uireload/components/list";

describe("List", () => {
  it("renders list semantics with text, icons and secondary actions", () => {
    render(
      <List dense subheader={<ListSubheader sticky>Accounts</ListSubheader>}>
        <ListItem divider secondaryAction={<button type="button">More</button>}>
          <ListItemIcon>
            <svg />
          </ListItemIcon>
          <ListItemText primary="Savings" secondary="₹1,20,000" />
        </ListItem>
      </List>
    );
    const list = screen.getByRole("list");
    expect(list).toHaveAttribute("data-dense", "");
    // The subheader is an item too: a list may hold nothing else.
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Savings")).toHaveClass("uir-list__primary");
    expect(screen.getByText("₹1,20,000")).toHaveClass("uir-list__secondary");
    expect(screen.getByRole("button", { name: "More" }).parentElement).toHaveClass(
      "uir-list__action"
    );
    expect(screen.getByText("Accounts")).toHaveAttribute("data-sticky", "");
  });

  it("makes rows buttons or links with selected and disabled states", async () => {
    const onClick = vi.fn();
    render(
      <List>
        <ListItem disablePadding>
          <ListItemButton selected onClick={onClick}>
            <ListItemText>Overview</ListItemText>
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton href="/reports" selected>
            Reports
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton href="/admin" disabled>
            Admin
          </ListItemButton>
        </ListItem>
      </List>
    );
    const overview = screen.getByRole("button", { name: "Overview" });
    expect(overview).toHaveAttribute("data-selected", "");
    await userEvent.click(overview);
    expect(onClick).toHaveBeenCalled();
    expect(screen.getByRole("link", { name: "Reports" })).toHaveAttribute("aria-current", "page");
    const admin = screen.getByText("Admin");
    expect(admin).toHaveAttribute("aria-disabled", "true");
    expect(admin).not.toHaveAttribute("href");
  });

  it("disables a native button row", () => {
    render(<ListItemButton disabled>Off</ListItemButton>);
    expect(screen.getByRole("button", { name: "Off" })).toBeDisabled();
  });
});

describe("List markers", () => {
  it("draws none by default", () => {
    render(<List />);
    expect(screen.getByRole("list")).not.toHaveAttribute("data-marker");
  });

  it("numbers an ordered list, unless told which element to use", () => {
    const { rerender } = render(<List marker="decimal" />);
    expect(screen.getByRole("list").tagName).toBe("OL");
    expect(screen.getByRole("list")).toHaveAttribute("data-marker", "decimal");

    rerender(<List marker="decimal" as="ul" />);
    expect(screen.getByRole("list").tagName).toBe("UL");

    rerender(<List marker="disc" />);
    expect(screen.getByRole("list").tagName).toBe("UL");
    expect(screen.getByRole("list")).toHaveAttribute("data-marker", "disc");
  });
});

it("keeps the subheader a list item, since a list may hold nothing else", () => {
  render(<List subheader={<ListSubheader>Today</ListSubheader>} />);
  expect(screen.getByText("Today")).not.toHaveAttribute("role");
});
