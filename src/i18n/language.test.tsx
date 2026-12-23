import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  Checkbox,
  DateField,
  DateRangeField,
  FileUpload,
  MultiCombobox,
  NumberField,
  Select,
  Snackbar,
  Textbox,
  UIReloadConfigProvider,
} from "uireload";
import { ar } from "../locales/ar";
import { de } from "../locales/de";
import { es } from "../locales/es";
import { fr } from "../locales/fr";
import { hi } from "../locales/hi";
import { ja } from "../locales/ja";
import { BASE_MESSAGES, SUPPORTED_LOCALES, type MessageKey } from "./index";

describe("the language of an app", () => {
  it("reaches every component, with no prop on any of them", async () => {
    render(
      <UIReloadConfigProvider locale="de" messages={de}>
        <Select label="A" options={[]} />
        <Checkbox label="B" required />
        <NumberField label="C" defaultValue={1234.5} precision={1} />
        <DateRangeField label="D" />
      </UIReloadConfigProvider>
    );
    expect(screen.getByText("Option auswählen")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /^B.*Erforderlich$/ })).toBeInTheDocument();
    expect(screen.getByLabelText("C")).toHaveValue("1.234,5");
    await userEvent.click(screen.getByRole("button", { name: "Zeitraum wählen" }));
    expect(screen.getByRole("button", { name: "Nächster Monat" })).toBeInTheDocument();
  });

  it("gives way to a component's own strings and locale, one string at a time", () => {
    render(
      <UIReloadConfigProvider locale="de" messages={de}>
        <DateField label="A" required locale="fr" messages={{ "date.choose": "Kalender" }} />
        <NumberField label="B" locale="en" defaultValue={1234.5} precision={1} />
      </UIReloadConfigProvider>
    );
    expect(screen.getByRole("button", { name: "Kalender" })).toBeInTheDocument();
    expect(screen.getByText("Erforderlich")).toBeInTheDocument();
    expect(screen.getByLabelText("B")).toHaveValue("1,234.5");
  });

  it("nests, and falls back to the outer language and then to English", () => {
    render(
      <UIReloadConfigProvider messages={es}>
        <UIReloadConfigProvider messages={{ "common.required": "Falta" }}>
          <Textbox label="A" required />
          <Snackbar open onChange={() => undefined}>
            Hola
          </Snackbar>
        </UIReloadConfigProvider>
      </UIReloadConfigProvider>
    );
    expect(screen.getByText("Falta")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cerrar" })).toBeInTheDocument();
  });

  it("uses the plural form of the language", async () => {
    const options = ["1", "2", "3", "4", "5"].map((value) => ({ value, label: `Nr ${value}` }));
    const messages = {
      "multiCombobox.count#one": "{count} wybrany",
      "multiCombobox.count#few": "{count} wybrane",
      "multiCombobox.count": "{count} wybranych",
    };
    render(
      <UIReloadConfigProvider locale="pl" messages={messages}>
        <MultiCombobox label="A" options={options} />
      </UIReloadConfigProvider>
    );
    await userEvent.click(screen.getByRole("combobox"));
    const said: string[] = [];
    for (const option of options) {
      await userEvent.click(screen.getByRole("option", { name: option.label }));
      said.push(/\d wybran(ych|[ey])/.exec(document.body.textContent ?? "")?.[0] ?? "");
    }
    expect(said).toEqual(["1 wybrany", "2 wybrane", "3 wybrane", "4 wybrane", "5 wybranych"]);
  });

  it("counts by the limit in a message about a limit", async () => {
    render(
      <UIReloadConfigProvider locale="ar" messages={ar}>
        <FileUpload label="A" multiple maxFiles={3} />
      </UIReloadConfigProvider>
    );
    const files = ["a", "b", "c", "d"].map((name) => new File([name], `${name}.txt`));
    await userEvent.upload(screen.getByLabelText(/^A/), files);
    expect(document.body.textContent).toContain("يمكنك إضافة 3 ملفات كحد أقصى");
  });
});

describe("a language pack", () => {
  const packs = { ar, de, es, fr, hi, ja };
  const placeholders = (text: string): string[] => (text.match(/\{\w+\}/g) ?? []).sort();

  it("exists for each language that is listed", () => {
    expect(["en", ...Object.keys(packs)]).toEqual([...SUPPORTED_LOCALES]);
  });

  it.each(Object.entries(packs))("%s has every string, with its placeholders", (code, pack) => {
    const forms = new Set(
      new Intl.PluralRules(code).resolvedOptions().pluralCategories as string[]
    );
    for (const [key, base] of Object.entries(BASE_MESSAGES)) {
      expect(placeholders(pack[key as MessageKey] ?? ""), key).toEqual(placeholders(base));
    }
    for (const [key, text] of Object.entries(pack)) {
      const [name = "", form] = key.split("#");
      expect(BASE_MESSAGES, key).toHaveProperty([name]);
      if (form === undefined) continue;
      expect(forms, key).toContain(form);
      /* "two" often has the number in the word itself. */
      if (form !== "two") {
        expect(placeholders(text), key).toEqual(placeholders(BASE_MESSAGES[name as MessageKey]));
      }
    }
  });
});
