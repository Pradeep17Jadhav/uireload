import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FormField } from "uireload/components/form-field";
import { OneTimeCodeField } from "uireload/components/one-time-code-field";

const input = () => screen.getByRole<HTMLInputElement>("textbox");

describe("OneTimeCodeField", () => {
  it("is one field, takes digits only, and says when it is whole", async () => {
    const onComplete = vi.fn();
    const onValueChange = vi.fn();
    render(
      <OneTimeCodeField
        label="Code"
        length={4}
        onComplete={onComplete}
        onValueChange={onValueChange}
      />
    );
    expect(input()).toHaveAccessibleName("Code");
    expect(input()).toHaveAttribute("autocomplete", "one-time-code");
    await userEvent.type(input(), "1a2 34");
    expect(input()).toHaveValue("1234");
    expect(onComplete.mock.calls).toEqual([["1234"]]);
    expect(onValueChange).toHaveBeenLastCalledWith("1234");
  });

  it("takes a whole code that is pasted, with spaces or dashes in it", async () => {
    const onComplete = vi.fn();
    render(<OneTimeCodeField label="Code" onComplete={onComplete} />);
    await userEvent.click(input());
    await userEvent.paste("123-456");
    expect(input()).toHaveValue("123456");
    expect(onComplete).toHaveBeenCalledWith("123456");
  });

  it("takes letters too, in capitals", async () => {
    render(<OneTimeCodeField label="Code" allowed="letters-and-digits" uppercase length={4} />);
    await userEvent.type(input(), "a1-b2");
    expect(input()).toHaveValue("A1B2");
  });

  it("does not show what is typed when it is masked", async () => {
    const { container } = render(<OneTimeCodeField label="Pin" length={4} mask />);
    await userEvent.type(screen.getByLabelText("Pin"), "12");
    const boxes = container.querySelectorAll(".uir-one-time-code-field__box");
    expect(boxes).toHaveLength(4);
    expect(boxes[0]).not.toHaveTextContent("1");
    expect(boxes[0]?.textContent).not.toBe("");
  });

  it("sends the form once it is whole", async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <OneTimeCodeField label="Code" length={2} name="code" submitOnComplete />
      </form>
    );
    await userEvent.type(input(), "12");
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("goes back to its first value with the form, and takes the state of a field around it", () => {
    render(
      <form data-testid="form">
        <FormField label="Code" helperText="From the message" invalid>
          <OneTimeCodeField length={4} defaultValue="12" />
        </FormField>
      </form>
    );
    expect(input()).toHaveAccessibleName("Code");
    expect(input()).toBeInvalid();
    fireEvent.change(input(), { target: { value: "1234" } });
    fireEvent.reset(screen.getByTestId("form"));
    expect(input()).toHaveValue("12");
  });
});
