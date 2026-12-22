import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFoot,
  TableHead,
  TableRow,
  TableSortLabel,
} from "uireload/components/table";

function Slabs({ onSort = vi.fn() }: { onSort?: () => void }) {
  return (
    <TableContainer maxHeight={200} label="Tax slabs">
      <Table size="sm" stickyHeader striped hover>
        <TableHead>
          <TableRow>
            <TableCell>Slab</TableCell>
            <TableCell align="right" sortDirection="desc">
              <TableSortLabel active direction="desc" onClick={onSort}>
                Rate
              </TableSortLabel>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow selected>
            <TableCell as="th" scope="row">
              Up to 3L
            </TableCell>
            <TableCell align="right">0%</TableCell>
          </TableRow>
        </TableBody>
        <TableFoot>
          <TableRow>
            <TableCell>Total</TableCell>
            <TableCell align="end">0</TableCell>
          </TableRow>
        </TableFoot>
      </Table>
    </TableContainer>
  );
}

describe("Table", () => {
  it("renders native table semantics with header cells in the head", () => {
    render(<Slabs />);
    const table = screen.getByRole("table");
    const headers = within(table).getAllByRole("columnheader");
    expect(headers).toHaveLength(2);
    expect(headers[0]).toHaveAttribute("scope", "col");
    expect(within(table).getByRole("rowheader", { name: "Up to 3L" })).toBeInTheDocument();
    expect(within(table).getAllByRole("cell")[0]).toHaveTextContent("0%");
  });

  it("announces sorting and draws the direction", async () => {
    const onSort = vi.fn();
    render(<Slabs onSort={onSort} />);
    const header = screen.getAllByRole("columnheader")[1]!;
    expect(header).toHaveAttribute("aria-sort", "descending");
    const button = within(header).getByRole("button", { name: "Rate" });
    expect(button).toHaveAttribute("data-direction", "desc");
    await userEvent.click(button);
    expect(onSort).toHaveBeenCalled();
  });

  it("maps left/right to logical alignment and marks numeric cells", () => {
    render(<Slabs />);
    const cell = screen.getByText("0%");
    expect(cell).toHaveAttribute("data-align", "end");
    expect(cell).toHaveAttribute("data-numeric", "");
  });

  it("marks selected rows and table options", () => {
    render(<Slabs />);
    expect(screen.getByRole("row", { name: /Up to 3L/ })).toHaveAttribute("aria-selected", "true");
    const table = screen.getByRole("table");
    for (const attribute of ["data-sticky-header", "data-striped", "data-hover"]) {
      expect(table).toHaveAttribute(attribute, "");
    }
    expect(table).toHaveAttribute("data-size", "sm");
  });

  it("makes a scrolling container a named, focusable region", () => {
    render(<Slabs />);
    const region = screen.getByRole("region", { name: "Tax slabs" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region.style.maxBlockSize).toBe("200px");
  });

  it("adds no tab stop for a container that does not scroll", () => {
    const { container } = render(
      <TableContainer>
        <Table bordered>
          <TableBody>
            <TableRow>
              <TableCell padding="checkbox" noWrap>
                x
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    );
    expect(container.firstElementChild).not.toHaveAttribute("tabindex");
    expect(screen.getByRole("cell")).toHaveAttribute("data-padding", "checkbox");
  });
});

describe("TableContainer: label", () => {
  it("is a named region whether or not it scrolls", () => {
    render(<TableContainer label="Orders" />);
    expect(screen.getByRole("region", { name: "Orders" })).not.toHaveAttribute("tabindex");
  });
});
