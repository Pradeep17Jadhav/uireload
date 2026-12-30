import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
} from "uireload/components/table";

const ROWS = [
  { id: 1, month: "Jan 2026", principal: 18250, interest: 7140, balance: 981750 },
  { id: 2, month: "Feb 2026", principal: 18380, interest: 7010, balance: 963370 },
  { id: 3, month: "Mar 2026", principal: 18511, interest: 6879, balance: 944859 },
  { id: 4, month: "Apr 2026", principal: 18643, interest: 6747, balance: 926216 },
  { id: 5, month: "May 2026", principal: 18776, interest: 6614, balance: 907440 },
  { id: 6, month: "Jun 2026", principal: 18910, interest: 6480, balance: 888530 },
];

const money = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

const meta = {
  title: "Components/Table",
  component: Table,
  args: { size: "md", striped: false, hover: true, bordered: false, stickyHeader: true },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Render(args) {
    const [descending, setDescending] = useState(false);
    const rows = [...ROWS].sort((a, b) => (descending ? b.id - a.id : a.id - b.id));
    return (
      <div style={{ maxWidth: "44rem", padding: "2rem" }}>
        <TableContainer maxHeight={280} label="Amortisation schedule">
          <Table {...args}>
            <TableHead>
              <TableRow>
                <TableCell sortDirection={descending ? "desc" : "asc"}>
                  <TableSortLabel
                    active
                    direction={descending ? "desc" : "asc"}
                    onClick={() => setDescending((value) => !value)}
                  >
                    Month
                  </TableSortLabel>
                </TableCell>
                <TableCell align="end">Principal</TableCell>
                <TableCell align="end">Interest</TableCell>
                <TableCell align="end">Balance</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} selected={row.id === 3}>
                  <TableCell as="th" scope="row">
                    {row.month}
                  </TableCell>
                  <TableCell align="end">{money.format(row.principal)}</TableCell>
                  <TableCell align="end">{money.format(row.interest)}</TableCell>
                  <TableCell align="end">{money.format(row.balance)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </div>
    );
  },
};

export const Compact: Story = { ...Default, args: { size: "sm", striped: true, bordered: true } };

/** `size="lg"` leaves room around a short list. */
export const Roomy: Story = { ...Default, args: { size: "lg" } };
