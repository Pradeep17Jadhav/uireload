import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { MentionField, type MentionOption } from "uireload/components/mention-field";
import { findMentions, findQuery } from "./find-mentions";

const people: MentionOption[] = [
  { value: "asha", label: "Asha Rao" },
  { value: "arun", label: "Arun" },
  { value: "ben", label: "Ben", disabled: true },
];
const input = () => screen.getByLabelText<HTMLTextAreaElement>("Comment");

describe("MentionField", () => {
  it("offers people after the sign, and puts the chosen one in the text", async () => {
    const onValueChange = vi.fn();
    const onMention = vi.fn();
    render(
      <MentionField
        label="Comment"
        options={people}
        onValueChange={onValueChange}
        onMention={onMention}
      />
    );
    await userEvent.type(input(), "Hi @a");
    expect((await screen.findAllByRole("option")).map((one) => one.textContent)).toEqual([
      "Asha Rao",
      "Arun",
    ]);
    expect(input()).toHaveAttribute("aria-controls", screen.getByRole("listbox").id);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(input().value).toMatch(/^Hi @Arun\s?$/);
    expect(onMention).toHaveBeenCalledWith(people[1], "@");
    const [, mentions] = onValueChange.mock.lastCall as [string, { option: MentionOption }[]];
    expect(mentions.map((one) => one.option.value)).toEqual(["arun"]);
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(input()).toHaveFocus();
  });

  it("closes with Escape and leaves the text", async () => {
    render(<MentionField label="Comment" options={people} />);
    await userEvent.type(input(), "@a");
    await screen.findByRole("listbox");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(input()).toHaveValue("@a");
  });

  it("ignores an answer to an older question", async () => {
    const answers = new Map<string, (options: MentionOption[]) => void>();
    const options = (query: string) =>
      new Promise<MentionOption[]>((resolve) => answers.set(query, resolve));
    render(<MentionField label="Comment" options={options} searchDelay={0} />);
    await userEvent.type(input(), "@a");
    await waitFor(() => expect(answers.has("a")).toBe(true));
    await userEvent.type(input(), "r");
    await waitFor(() => expect(answers.has("ar")).toBe(true));
    await act(async () => {
      answers.get("ar")?.([{ value: "arun", label: "Arun" }]);
      answers.get("a")?.([{ value: "asha", label: "Asha" }]);
      await Promise.resolve();
    });
    expect((await screen.findAllByRole("option")).map((one) => one.textContent)).toEqual(["Arun"]);
  });

  it("takes a whole mention away with one Backspace", async () => {
    render(<MentionField label="Comment" options={people} defaultValue="Hi @Arun" />);
    await userEvent.click(input());
    input().setSelectionRange(8, 8);
    await userEvent.keyboard("{Backspace}");
    expect(input()).toHaveValue("Hi ");
  });

  it("finds mentions and the word that is being typed", () => {
    const triggers = [{ sign: "@", options: people }];
    expect(findQuery("Hi @as", 6, triggers, [])).toMatchObject({ start: 3, text: "as" });
    expect(findQuery("me@home", 7, triggers, [])).toBeNull();
    const known = new Map(
      people.map((option) => [`@${option.label}`, { sign: "@", option }] as const)
    );
    const found = findMentions("@Asha Rao and @Arun", known);
    expect(found.map((one) => one.option.value)).toEqual(["asha", "arun"]);
  });
});
