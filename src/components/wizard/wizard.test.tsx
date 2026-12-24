import type { FormEvent } from "react";
import { createPortal } from "react-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Wizard, type WizardStep } from "uireload/components/wizard";

const steps: WizardStep[] = [
  { id: "name", label: "Name", content: <input aria-label="Workspace" /> },
  { id: "team", label: "Team", description: "Who joins you", optional: true, content: "People" },
  { id: "review", label: "Review", content: "Ready" },
];
const next = () => userEvent.click(screen.getByRole("button", { name: "Next" }));

describe("Wizard", () => {
  it("moves through the steps and keeps what was typed", async () => {
    const onStepChange = vi.fn();
    const onComplete = vi.fn();
    render(
      <Wizard label="Create" steps={steps} onStepChange={onStepChange} onComplete={onComplete} />
    );
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
    await userEvent.type(screen.getByLabelText("Workspace"), "Acme{Enter}");
    expect(screen.getByRole("group", { name: "Team" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Team" }).parentElement).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Skip" }));
    expect(screen.getByText("Ready")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Finish" }));
    expect(onComplete).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByLabelText("Workspace")).toHaveValue("Acme");
    expect(onStepChange.mock.calls).toEqual([[1], [2], [1], [0]]);
  });

  it("stays on a step that is not right, and says why", async () => {
    const validate = vi
      .fn()
      .mockReturnValueOnce(false)
      .mockReturnValueOnce("Enter a name")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(true);
    render(<Wizard label="Create" steps={[{ ...steps[0]!, validate }, steps[2]!]} />);
    await next();
    expect(screen.queryByRole("alert")).toBeNull();
    await next();
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a name");
    await next();
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("That did not work. Try again.")
    );
    await next();
    expect(await screen.findByText("Ready")).toBeVisible();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("waits for the end, and cannot be sent twice", async () => {
    let fail: (reason: Error) => void = () => undefined;
    const onComplete = vi.fn(() => new Promise<void>((_, reject) => (fail = reject)));
    render(
      <Wizard
        label="Create"
        steps={steps}
        defaultActive={2}
        onComplete={onComplete}
        completeLabel="Create it"
        errorText={(reason) => `Failed: ${(reason as Error).message}`}
      />
    );
    const button = screen.getByRole("button", { name: /Create it/ });
    await userEvent.click(button);
    await userEvent.click(button);
    expect(onComplete).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();
    await act(() => {
      fail(new Error("taken"));
      return Promise.resolve();
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Failed: taken");
  });

  it("passes over a disabled step, and has a way out", async () => {
    const onCancel = vi.fn();
    render(
      <Wizard
        label="Create"
        steps={[steps[0]!, { ...steps[1]!, disabled: true }, steps[2]!]}
        onCancel={onCancel}
      />
    );
    await next();
    expect(screen.getByText("Ready")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it("lets people press a step when free, after a check of the current one", async () => {
    const validate = vi.fn().mockReturnValueOnce("Not yet").mockReturnValue(true);
    render(
      <Wizard
        label="Create"
        navigation="free"
        steps={[{ ...steps[0]!, validate }, ...steps.slice(1)]}
      />
    );
    const review = screen.getByRole("button", { name: /Review/ });
    await userEvent.click(review);
    expect(screen.getByRole("alert")).toHaveTextContent("Not yet");
    await userEvent.click(screen.getByRole("button", { name: /Review/ }));
    expect(screen.getByText("Ready")).toBeVisible();
  });

  it("follows a controlled step without a change of its own", async () => {
    const onStepChange = vi.fn();
    const { rerender } = render(
      <Wizard label="Create" steps={steps} active={0} onStepChange={onStepChange} />
    );
    await next();
    expect(onStepChange).toHaveBeenCalledExactlyOnceWith(1);
    expect(screen.getByLabelText("Workspace")).toBeVisible();
    rerender(<Wizard label="Create" steps={steps} active={1} onStepChange={onStepChange} />);
    expect(screen.getByText("People")).toBeVisible();
  });

  it("leaves a form in a dialog opened from a step alone", () => {
    const onSubmit = vi.fn();
    const inner = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <Wizard
        label="Order"
        onSubmit={onSubmit}
        steps={[
          {
            id: "a",
            label: "A",
            content: createPortal(<form aria-label="Inner" onSubmit={inner} />, document.body),
          },
        ]}
      />
    );
    fireEvent.submit(screen.getByRole("form", { name: "Inner" }));
    expect(inner).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("Wizard: hideHeading", () => {
  it("keeps the heading hidden while it has the focus", async () => {
    render(
      <Wizard
        label="Setup"
        hideHeading
        steps={[
          { id: "a", label: "First", content: "A" },
          { id: "b", label: "Second", content: "B" },
        ]}
      />
    );
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    const heading = document.activeElement;
    expect(heading).toHaveClass("uir-wizard__heading");
    expect(heading).toHaveTextContent("Second");
    /* The class shows an element that has the focus itself, so it has to be on one around it. */
    expect(heading).not.toHaveClass("uir-visually-hidden");
    expect(heading?.closest(".uir-visually-hidden")).not.toBeNull();
  });
});
