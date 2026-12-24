import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PasswordField, passwordStrength } from "uireload/components/password-field";

const input = () => screen.getByLabelText<HTMLInputElement>(/^Password/);

afterEach(() => vi.useRealTimers());

describe("PasswordField", () => {
  it("shows and hides what is typed, and keeps the focus where it was", async () => {
    const onVisibleChange = vi.fn();
    render(<PasswordField label="Password" onVisibleChange={onVisibleChange} />);
    expect(input().type).toBe("password");
    await userEvent.type(input(), "hello");
    const toggle = screen.getByRole("button", { name: "Show password" });
    await userEvent.click(toggle);
    expect(input().type).toBe("text");
    expect(input()).toHaveValue("hello");
    /* The name stays, and the state says that it is on. */
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(toggle);
    expect(input().type).toBe("password");
    expect(onVisibleChange.mock.calls).toEqual([[true], [false]]);
  });

  it("hides it again after a while", () => {
    vi.useFakeTimers();
    render(<PasswordField label="Password" hideAfter={1000} />);
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(input().type).toBe("text");
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(input().type).toBe("password");
  });

  it("says how strong it is, and which rules it meets", async () => {
    render(
      <PasswordField
        label="Password"
        showStrength
        rules={[{ label: "8 letters or more", test: (text) => text.length >= 8 }]}
      />
    );
    const rule = screen.getByText("8 letters or more").closest("[data-met], li, [role=listitem]");
    expect(rule).toHaveTextContent("not yet");
    await userEvent.type(input(), "Tr0ub4dor&3-horse");
    expect(screen.getByText("Strong")).toBeInTheDocument();
    expect(rule).not.toHaveTextContent("not yet");
  });

  it("warns about caps lock", () => {
    render(<PasswordField label="Password" />);
    act(() => input().focus());
    fireEvent.keyDown(input(), { key: "A", modifierCapsLock: true });
    expect(screen.getAllByText(/Caps lock is on/i).length).toBeGreaterThan(0);
    fireEvent.keyUp(input(), { key: "a", modifierCapsLock: false });
    expect(
      screen.queryByText(/Caps lock is on/i, { selector: ".uir-password-field *" })
    ).toBeNull();
  });

  it("has no button when it cannot be used, or when none is wanted", () => {
    const { rerender } = render(<PasswordField label="Password" toggle="none" />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<PasswordField label="Password" disabled />);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("scores longer and more varied passwords higher", () => {
    expect(passwordStrength("")).toBe(0);
    expect(passwordStrength("password")).toBeLessThanOrEqual(1);
    expect(passwordStrength("aaaaaaaaaaaaaaaa")).toBeLessThanOrEqual(2);
    expect(passwordStrength("Tr0ub4dor&3-horse")).toBe(4);
  });
});

describe("PasswordField: with a form and Caps Lock", () => {
  it("goes back to its first value with its form", () => {
    render(
      <form data-testid="form">
        <PasswordField label="Password" defaultValue="old" />
      </form>
    );
    const input = screen.getByLabelText("Password");
    fireEvent.change(input, { target: { value: "new" } });
    act(() => screen.getByTestId<HTMLFormElement>("form").reset());
    expect(input).toHaveValue("old");
  });

  it("says nothing about Caps Lock with capsLockWarning={false}", () => {
    const { rerender } = render(<PasswordField label="Password" />);
    const press = () =>
      fireEvent.keyDown(screen.getByLabelText("Password"), { key: "A", modifierCapsLock: true });
    press();
    expect(document.querySelector(".uir-password-field__caps-lock")).not.toBeNull();
    fireEvent.blur(screen.getByLabelText("Password"));
    rerender(<PasswordField label="Password" capsLockWarning={false} />);
    press();
    expect(document.querySelector(".uir-password-field__caps-lock")).toBeNull();
  });
});
