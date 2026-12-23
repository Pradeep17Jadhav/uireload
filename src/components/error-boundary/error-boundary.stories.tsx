import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { useThrowError } from "uireload";

import { Alert } from "uireload/components/alert";
import { Button } from "uireload/components/button";
import { ErrorBoundary } from "uireload/components/error-boundary";
import { Tile } from "uireload/components/tile";

/** Works on the server, and crashes once it is in the browser. */
function Broken() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (ready) throw new Error("Cannot read the sales of March");
  return null;
}

const meta = {
  title: "Secondary components/ErrorBoundary",
  component: ErrorBoundary,
  args: { children: <Broken /> },
  argTypes: {
    children: { control: false },
    fallback: { control: false },
    actions: { control: false },
    icon: { control: false },
    display: { control: "inline-radio", options: ["block", "inline", "page"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof ErrorBoundary>;

export default meta;
type Story = StoryObj<typeof meta>;

/** In place of the part that crashed. The page around it goes on working. */
export const Default: Story = {};

/** Break it, and then try again. `onReset` clears what went wrong. */
export const TryAgain: Story = {
  render: function TryAgain(args) {
    const [broken, setBroken] = useState(false);
    return (
      <Tile style={{ padding: "1rem" }}>
        <ErrorBoundary
          {...args}
          title="The chart could not be shown"
          onReset={() => setBroken(false)}
        >
          {broken ? <Broken /> : <Button onClick={() => setBroken(true)}>Break this part</Button>}
        </ErrorBoundary>
      </Tile>
    );
  },
};

/** `showDetails` lets developers open the error and copy it. */
export const Details: Story = { args: { showDetails: true } };

/** `display="inline"` for a small place, and `page` for a whole one, with a second way out. */
export const Displays: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <ErrorBoundary {...args} display="inline" title="Weather is not available" />
      <div style={{ blockSize: "20rem" }}>
        <ErrorBoundary
          {...args}
          display="page"
          size="lg"
          tone="warning"
          title="This page did not load"
          actions={<Button size="md">Go to the start</Button>}
        />
      </div>
    </div>
  ),
};

/** `fallback` draws something of your own, with the error and a way to try again. */
export const Fallback: Story = {
  args: {
    fallback: ({ reset }) => (
      <Alert tone="warning" title="Prices are not up to date">
        <Button size="sm" onClick={reset}>
          Reload the prices
        </Button>
      </Alert>
    ),
  },
};

function Loader() {
  const throwError = useThrowError();
  return (
    <Button onClick={() => void Promise.reject(new Error("Offline")).catch(throwError)}>
      Load the report
    </Button>
  );
}

/** `useThrowError` hands over an error from a press or a request, which React does not find by itself. */
export const FromARequest: Story = { args: { children: <Loader /> } };

/** Right to left in the dark scheme. */
export const DarkRtl: Story = {
  args: { showDetails: true },
  globals: { scheme: "dark", direction: "rtl" },
};
