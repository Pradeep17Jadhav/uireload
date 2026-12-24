import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Combobox, type ComboboxOption } from "uireload/components/combobox";
import Search from "uireload/icons/Search";

const COUNTRIES: ComboboxOption[] = [
  "Argentina",
  "Australia",
  "Brazil",
  "Canada",
  "Côte d'Ivoire",
  "Denmark",
  "Egypt",
  "France",
  "Germany",
  "India",
  "Japan",
  "Kenya",
  "Mexico",
  "Netherlands",
  "Norway",
  "Portugal",
  "Singapore",
  "Spain",
  "Sweden",
  "United Kingdom",
].map((name) => ({ value: name.toLowerCase(), label: name }));

const meta = {
  title: "Components/Combobox",
  component: Combobox,
  args: {
    id: "country",
    label: "Country",
    options: COUNTRIES,
    placeholder: "Start typing",
    helperText: "Where you pay tax",
  },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: "22rem", padding: "2rem" }}>
      <Combobox {...args} fullWidth />
    </div>
  ),
};

interface Stock {
  symbol: string;
  exchange: string;
  name: string;
}

const STOCKS: Stock[] = [
  { symbol: "RELIANCE", exchange: "NSE", name: "Reliance Industries" },
  { symbol: "TCS", exchange: "NSE", name: "Tata Consultancy Services" },
  { symbol: "INFY", exchange: "NSE", name: "Infosys" },
  { symbol: "TATASTEEL", exchange: "BSE", name: "Tata Steel" },
];

/** Async search with custom rows and free text, the shape of a symbol picker. */
export const AsyncSearch: Story = {
  render: function Render() {
    const [text, setText] = useState("");
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<Stock[]>([]);

    useEffect(() => {
      setLoading(true);
      const timer = window.setTimeout(() => {
        const needle = text.trim().toUpperCase();
        setResults(STOCKS.filter((s) => `${s.symbol} ${s.name.toUpperCase()}`.includes(needle)));
        setLoading(false);
      }, 300);
      return () => window.clearTimeout(timer);
    }, [text]);

    return (
      <div style={{ maxWidth: "22rem", padding: "2rem" }}>
        <Combobox<Stock>
          id="symbol"
          label="Stock symbol"
          placeholder="Search a company"
          fullWidth
          allowCustomValue
          loading={loading}
          options={results}
          startAdornment={<Search />}
          filterOptions={(items) => items}
          getOptionLabel={(s) => s.symbol}
          getOptionKey={(s) => `${s.exchange}:${s.symbol}`}
          renderOption={(s) => (
            <span>
              <strong>{s.symbol}</strong>{" "}
              <small style={{ color: "var(--uir-text-muted)" }}>
                {s.exchange} · {s.name}
              </small>
            </span>
          )}
          onInputChange={(next) => setText(next)}
        />
      </div>
    );
  },
};

const PLACES: ComboboxOption[] = [
  { value: "pune", label: "Pune", group: "India" },
  { value: "delhi", label: "Delhi", group: "India" },
  { value: "osaka", label: "Osaka", group: "Japan" },
  { value: "tokyo", label: "Tokyo", group: "Japan" },
  { value: "berlin", label: "Berlin", group: "Germany" },
];

/** Options with a `group` stand under its heading. `getOptionGroup` reads it from data of your own. */
export const Groups: Story = {
  ...Default,
  args: { id: "city", label: "City", options: PLACES, helperText: "Where you live" },
};

/** `highlightMatches` marks what was typed in each option. Type "an". */
export const HighlightMatches: Story = { args: { highlightMatches: true } };

/** The label rests in the box until there is a value, beside fields that do the same. */
export const FloatingLabel: Story = { args: { floatingLabel: true } };
