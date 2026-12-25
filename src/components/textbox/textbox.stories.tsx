/**
 * Textbox stories.
 *
 * Ordered to answer the questions a consumer actually has, in the order they ask
 * them: what does it look like, what states exist, what goes in it, what lands in
 * the DOM, and what are the sharp edges.
 *
 * Two conventions run through all of it.
 *
 * **Every field has an explicit `id`.** It is optional, because the component generates one,
 * but a fixed id keeps the rendered markup the same on every run.
 *
 * **State is demonstrated, never described.** Every story below renders real
 * components in a real state, because a prop combination that only exists in a
 * screenshot is a prop combination nobody has tested.
 *
 * **Omitting a prop is not the same as unsetting it.** Stories spread the shared
 * `args`, which carry a `label`. Leaving `label` off a `<Textbox>` therefore inherits
 * `"Full name"` rather than producing a field with no label, which quietly turns a
 * story about naming into a story about nothing. Where a story means to demonstrate
 * the absence of a prop it says so explicitly with `label={undefined}`.
 */

import { useState } from "react";
import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { IconButton } from "uireload/components/icon-button";
import { Textbox } from "uireload/components/textbox";

import AttachMoney from "uireload/icons/AttachMoney";
import MailOutlined from "uireload/icons/MailOutlined";
import Search from "uireload/icons/Search";
import VisibilityOffOutlined from "uireload/icons/VisibilityOffOutlined";
import VisibilityOutlined from "uireload/icons/VisibilityOutlined";

/** A labelled row, so a group of fields reads as a form rather than a grid of boxes. */
const Field = ({ children }: { children: ReactNode }) => (
  <div style={{ display: "grid", gap: "var(--uir-space-xs)", justifyItems: "stretch" }}>
    {children}
  </div>
);

/** The name of a group, in the same muted monospace the other stories use for section labels. */
const GroupLabel = ({ children }: { children: ReactNode }) => (
  <code style={{ color: "var(--uir-text-muted)", fontSize: "0.8125rem" }}>{children}</code>
);

const VARIANTS = ["simple", "outlined", "filled", "regular"] as const;
const TONES = ["primary", "secondary", "success", "warning", "danger", "info", "neutral"] as const;
const SIZES = ["sm", "md", "lg"] as const;

const meta = {
  title: "Components/Textbox",
  component: Textbox,
  parameters: { layout: "padded" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["simple", "outlined", "filled", "regular"],
      description:
        "`simple` keeps the label outside the box. The other three integrate it and float it when focused or populated.",
    },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    tone: {
      control: "inline-radio",
      options: ["primary", "secondary", "success", "warning", "danger", "info", "neutral"],
    },
    type: {
      control: "inline-radio",
      options: ["text", "email", "number", "password", "search", "tel", "url"],
    },
    invalid: { control: "boolean" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    required: { control: "boolean" },
    fullWidth: { control: "boolean" },
    multiline: { control: "boolean" },
    rows: { control: { type: "number", min: 1, max: 12 } },
    value: { description: "Controlled value. Leave unset for uncontrolled." },
    defaultValue: { description: "Initial value when uncontrolled." },
  },
  args: {
    id: "full-name",
    label: "Full name",
    variant: "simple",
    size: "md",
    tone: "primary",
    type: "text",
    invalid: false,
    disabled: false,
    readOnly: false,
    required: false,
    fullWidth: false,
    multiline: false,
  },
} satisfies Meta<typeof Textbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/* -------------------------------------------------------------------------- */
/* What it looks like                                                            */
/* -------------------------------------------------------------------------- */

/**
 * The default.
 *
 * `simple`, `md`, `neutral`, `text` — the field a consumer gets without asking
 * for anything. The label sits above a bordered box, which is the least
 * surprising rendering and also the one that costs no vertical reservation.
 */
export const Default: Story = {};

/**
 * The four variants as one family, empty above and populated below.
 *
 * The single comparison the whole variant axis exists to make: `simple` keeps its
 * label outside a bordered box, and the other three integrate the label and float
 * it over the top edge once the field is focused or has a value.
 *
 * Both states are shown because the floating behaviour is invisible in a single
 * screenshot of an empty field, and it is the only thing that separates the three
 * integrated variants from `simple`.
 *
 * Real components rather than drawings, so what is being compared is what ships.
 */
export const Variants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-xl)" }}>
      <div
        style={{
          display: "grid",
          gap: "var(--uir-space-lg)",
          gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))",
        }}
      >
        {VARIANTS.map((variant) => (
          <Field key={variant}>
            <GroupLabel>{variant}</GroupLabel>
            <Textbox
              {...args}
              variant={variant}
              id={`variant-${variant}`}
              label="Email address"
              placeholder="you@example.com"
            />
          </Field>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gap: "var(--uir-space-lg)",
          gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))",
        }}
      >
        {VARIANTS.map((variant) => (
          <Field key={variant}>
            <GroupLabel>{variant} — populated</GroupLabel>
            <Textbox
              {...args}
              variant={variant}
              id={`variant-populated-${variant}`}
              label="Email address"
              defaultValue="ada@example.com"
            />
          </Field>
        ))}
      </div>
    </div>
  ),
};

/**
 * The label outside the box, against the label inside it.
 *
 * The distinction worth internalising: `simple` is the variant for when the box
 * should be as small as its content and the label still reads as the field's name.
 * The integrated variants spend vertical space on the label instead, because the
 * label has to live somewhere when it leaves the space above the box.
 */
export const LabelOutsideTheBox: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-xl)", maxWidth: "24rem" }}>
      <Field>
        <GroupLabel>simple — label outside</GroupLabel>
        <Textbox
          {...args}
          variant="simple"
          id="outside-simple"
          label="Reference"
          defaultValue="REF-0042"
          size="sm"
        />
      </Field>

      <Field>
        <GroupLabel>filled — label inside</GroupLabel>
        <Textbox
          {...args}
          variant="filled"
          id="outside-filled"
          label="Reference"
          defaultValue="REF-0042"
          size="sm"
        />
      </Field>
    </div>
  ),
};

/* -------------------------------------------------------------------------- */
/* States                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * The native form attributes, together, the way a form actually uses them.
 *
 * Grouped rather than one story per prop, because the point is that these are
 * ordinary HTML attributes on an ordinary `<input>`: `type`, `name`, `required`,
 * `disabled`, `readOnly`, `autoComplete` and `maxLength` all behave exactly as
 * they do on a bare element, with no wrapper in between.
 *
 * Submit the form to see the difference that matters: `disabled` fields are
 * omitted from submission, `readOnly` ones are not, and `maxLength` is enforced by
 * the browser rather than by this component.
 */
export const FormProps: Story = {
  render: (args) => (
    <form
      style={{ display: "grid", gap: "var(--uir-space-lg)", maxWidth: "26rem" }}
      onSubmit={(event) => event.preventDefault()}
    >
      <Textbox
        {...args}
        id="form-name"
        label="Full name"
        name="name"
        autoComplete="name"
        required
      />
      <Textbox
        {...args}
        id="form-email"
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        helperText="We will never share this."
      />
      <Textbox {...args} id="form-password" label="Password" name="password" type="password" />
      <Textbox {...args} id="form-search" label="Search" name="q" type="search" />
      <Textbox
        {...args}
        id="form-readonly"
        label="Account ID"
        name="id"
        defaultValue="ACC-0042"
        readOnly
      />
      <Textbox
        {...args}
        id="form-disabled"
        label="Tenant"
        name="tenant"
        defaultValue="acme"
        disabled
      />
      <Textbox
        {...args}
        id="form-length"
        label="Display name"
        name="display"
        defaultValue="Ada"
        maxLength={12}
        helperText="12 characters maximum, enforced by the browser."
      />
    </form>
  ),
};

/**
 * Controlled beside uncontrolled.
 *
 * Both are the same component and the same markup. The only difference is who
 * owns the value: on the left the consumer does, so the field cannot change
 * without the consumer agreeing; on the right the field does, and `defaultValue`
 * only decides where it starts.
 *
 * The reported value is printed under each so the difference is observable rather
 * than described.
 */
export const ControlledVsUncontrolled: Story = {
  render: function ControlledVsUncontrolledStory(args) {
    const [name, setName] = useState("Ada");
    const [seen, setSeen] = useState<string[]>([]);

    return (
      <div style={{ display: "grid", gap: "var(--uir-space-lg)", maxWidth: "30rem" }}>
        <Field>
          <GroupLabel>controlled</GroupLabel>
          <Textbox
            {...args}
            variant="outlined"
            id="cu-controlled"
            label="Name"
            value={name}
            onValueChange={(next) => {
              setName(next);
              setSeen((current) => [...current, next]);
            }}
            helperText="onValueChange fires on every keystroke; the value only moves if you move it."
          />
          <span style={{ color: "var(--uir-text-muted)", fontSize: "0.8125rem" }}>
            reported: <code>{seen.at(-1) ?? "—"}</code>
          </span>
        </Field>

        <Field>
          <GroupLabel>uncontrolled</GroupLabel>
          <Textbox
            {...args}
            variant="outlined"
            id="cu-uncontrolled"
            label="Name"
            defaultValue="Ada"
            helperText="defaultValue decides where it starts and then the field owns it."
          />
        </Field>
      </div>
    );
  },
};

/**
 * Validation, across all four variants.
 *
 * Two independent signals, and both are required. `invalid` produces
 * `aria-invalid` and repaints the control in the danger role set; `helperText`
 * produces the words. A field that is only red is invisible to a screen reader,
 * and a field that is only labelled "invalid" is invisible to everyone else.
 *
 * `invalid` also overrides `tone`, so a `positive` field with `invalid` shows the
 * error rather than continuing to claim the value is fine.
 */
export const Validation: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-lg)", maxWidth: "34rem" }}>
      {VARIANTS.map((variant) => (
        <Field key={variant}>
          <GroupLabel>{variant}</GroupLabel>
          <Textbox
            {...args}
            variant={variant}
            id={`invalid-${variant}`}
            label="Email address"
            defaultValue="not-an-email"
            helperText="Enter an address in the form name@example.com."
            invalid
          />
        </Field>
      ))}
    </div>
  ),
};

/**
 * A disabled field, a read-only one, and a required one, together.
 *
 * The disabled/read-only distinction is the one worth seeing side by side, because
 * they look similar and behave nothing alike. `disabled` leaves the tab order and
 * is omitted from form submission. `readOnly` stays focusable and selectable, is
 * still submitted, and is still announced as a field — and it deliberately does
 * *not* dim, because its value is still meaningful.
 *
 * `required` adds both a visible asterisk and a visually hidden "Required", so a
 * screen reader hears the word rather than the symbol.
 */
export const InteractionStates: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-lg)", maxWidth: "30rem" }}>
      <Field>
        <GroupLabel>disabled — out of the tab order, not submitted</GroupLabel>
        <Textbox
          {...args}
          variant="outlined"
          id="state-disabled"
          label="Account ID"
          defaultValue="ACC-0042"
          disabled
        />
      </Field>

      <Field>
        <GroupLabel>readOnly — focusable, submitted, not dimmed</GroupLabel>
        <Textbox
          {...args}
          variant="outlined"
          id="state-readonly"
          label="Account ID"
          defaultValue="ACC-0042"
          readOnly
        />
      </Field>

      <Field>
        <GroupLabel>required — asterisk plus the hidden word</GroupLabel>
        <Textbox
          {...args}
          variant="outlined"
          id="state-required"
          label="Email address"
          type="email"
          required
        />
      </Field>

      <Field>
        <GroupLabel>required and populated</GroupLabel>
        <Textbox
          {...args}
          variant="outlined"
          id="state-required-filled"
          label="Email address"
          type="email"
          defaultValue="ada@example.com"
          required
        />
      </Field>
    </div>
  ),
};

/**
 * Every advisory tone, with the focus rings drawn.
 *
 * A tone supplies five roles — border at rest, border on hover, focus ring,
 * description text and the filled background — so a field's emphasis follows its
 * tone rather than always being the accent. The first field is focused so all four
 * rings are visible at once; focus the others to compare them.
 *
 * `invalid` overriding `tone` is shown in `Validation`, because the override is
 * easier to believe when it is seen losing to an error.
 */
export const Tones: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-lg)", maxWidth: "30rem" }}>
      {TONES.map((tone) => (
        <Field key={tone}>
          <GroupLabel>{tone}</GroupLabel>
          <Textbox
            {...args}
            variant="outlined"
            tone={tone}
            id={`tone-${tone}`}
            label={`${tone} field`}
            defaultValue="Focused highlight"
            autoFocus={tone === "neutral"}
          />
        </Field>
      ))}
    </div>
  ),
};

/**
 * Every size, across every variant.
 *
 * `sm` is the one to study: a floating label is proportionally largest in the
 * smallest field, so that is where the notch and the lift are easiest to get wrong.
 * All four variants keep the same control height within a size, which is what lets
 * a form mix them without the rows drifting.
 */
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-lg)" }}>
      {VARIANTS.map((variant) => (
        <Field key={variant}>
          <GroupLabel>{variant}</GroupLabel>
          <div
            style={{
              display: "grid",
              gap: "var(--uir-space-lg)",
              gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))",
            }}
          >
            {SIZES.map((size) => (
              <Textbox
                key={size}
                {...args}
                variant={variant}
                size={size}
                id={`size-${variant}-${size}`}
                label={size}
                defaultValue={size === "sm" ? "Populated" : undefined}
              />
            ))}
          </div>
        </Field>
      ))}
    </div>
  ),
};

/* -------------------------------------------------------------------------- */
/* Content                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * The label and the placeholder are different things.
 *
 * Worth a story because the integrated variants put the label exactly where a
 * placeholder would sit, which makes the two visually confusable at a glance.
 *
 * They are not interchangeable. The label is the field's name, is what a screen
 * reader announces, and floats when the field is in use. The placeholder is the
 * native hint about the expected format, is announced by nobody in most screen
 * readers, and disappears as soon as there is a value. A field with a placeholder
 * and no label has no accessible name at all.
 */
export const PlaceholderAndLabel: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-lg)", maxWidth: "30rem" }}>
      <Field>
        <GroupLabel>both — the normal case</GroupLabel>
        <Textbox
          {...args}
          variant="outlined"
          id="pl-both"
          label="Email address"
          placeholder="you@example.com"
          helperText="The placeholder shows the format; the label says what the field is."
        />
      </Field>

      <Field>
        <GroupLabel>label only — no format hint</GroupLabel>
        <Textbox {...args} variant="outlined" id="pl-label-only" label="Email address" />
      </Field>

      <Field>
        <GroupLabel>placeholder only — no accessible name</GroupLabel>
        <Textbox
          {...args}
          variant="outlined"
          id="pl-placeholder-only"
          label={undefined}
          placeholder="you@example.com"
          helperText="Avoid this: there is no accessible name."
        />
      </Field>

      <Field>
        <GroupLabel>with a value — the placeholder is gone</GroupLabel>
        <Textbox
          {...args}
          variant="outlined"
          id="pl-filled"
          label="Email address"
          placeholder="you@example.com"
          defaultValue="ada@example.com"
        />
      </Field>
    </div>
  ),
};

/**
 * Where a native attribute actually lands, and what the DOM has to look like.
 *
 * `data-testid`, `name`, `placeholder`, `maxLength` and every `on*` handler go to
 * the `<input>`, not to the wrapper — because the field is the element a consumer
 * queries, labels, serialises and wires to a form library. Only `className` and
 * `style` land on the root, and that is the documented exception.
 *
 * The structure the accessibility guidance asks for, which this component produces
 * on its own:
 *
 * ```html
 * <div class="uir-textbox">
 *   <label class="uir-textbox__label" for="dom-email">Email address</label>
 *   <div class="uir-textbox__control">
 *     <input id="dom-email" class="uir-textbox__input" aria-describedby="dom-email-helper" />
 *   </div>
 *   <div class="uir-textbox__helper" id="dom-email-helper">We'll never share this.</div>
 * </div>
 * ```
 *
 * Select the field in the DOM tree to confirm where the attributes went.
 */
export const NativeInputAttributes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space)", maxWidth: "32rem" }}>
      <Textbox
        {...args}
        variant="outlined"
        id="dom-email"
        label="Email address"
        name="email"
        type="email"
        placeholder="you@example.com"
        helperText="We'll never share this."
        data-testid="email-field"
        maxLength={80}
      />

      <p style={{ color: "var(--uir-text-muted)", fontSize: "0.875rem", margin: 0 }}>
        <code>data-testid</code>, <code>name</code>, <code>placeholder</code> and{" "}
        <code>maxLength</code> are all on the <code>&lt;input&gt;</code>.
      </p>
    </div>
  ),
};

/**
 * No visible label.
 *
 * Legitimate when the field's purpose is already obvious from context — a search
 * box beside a search button, a quantity field under a column heading — and a
 * failure when it is not.
 *
 * The name has to come from somewhere, and an accessible name is the only option
 * once the visible label is gone. `aria-label` is forwarded to the `<input>` like any
 * other native attribute, and it outranks the label element in the accessible-name
 * computation, so the two never have to be kept in agreement by hand.
 *
 * Both fields pass `label={undefined}` deliberately. The shared `args` carry a
 * `label`, so omitting the prop would inherit `"Full name"` and leave a visible label
 * on a story about having none — the aria attribute would still win the name, which
 * makes the mistake invisible in the accessibility tree and obvious only by looking.
 */
export const AriaLabelledOnly: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-lg)", maxWidth: "30rem" }}>
      <Textbox
        {...args}
        variant="outlined"
        id="aria-search"
        label={undefined}
        aria-label="Search projects"
        placeholder="Search…"
        startAdornment={<Search />}
      />

      <Textbox
        {...args}
        variant="outlined"
        id="aria-external-label"
        label={undefined}
        aria-labelledby="external-label"
        placeholder="Named by something outside the field"
      />
      <span id="external-label" style={{ color: "var(--uir-text-muted)", fontSize: "0.875rem" }}>
        This span is the accessible name for the field above it.
      </span>
    </div>
  ),
};

/* -------------------------------------------------------------------------- */
/* Adornments                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * A prefix, a suffix, and an action — the three things an adornment is for.
 *
 * An adornment here is **always decorative**. The element carries `aria-hidden`,
 * so an icon beside the field can neither join its accessible name nor add a tab
 * stop, and that is a deliberate constraint rather than a limitation of the
 * implementation.
 *
 * It is also why the password reveal below is a real button placed *beside* the
 * field rather than inside `endAdornment`: an interactive control in an
 * `aria-hidden` subtree would be announced as unavailable and unreachable by
 * keyboard. The pattern is a decorative glyph in the slot and the control next to
 * the field.
 */
export const Adornments: Story = {
  render: function AdornmentsStory(args) {
    const [revealed, setRevealed] = useState(false);

    return (
      <div style={{ display: "grid", gap: "var(--uir-space-lg)", maxWidth: "32rem" }}>
        <Field>
          <GroupLabel>prefix — an icon</GroupLabel>
          <Textbox
            {...args}
            variant="outlined"
            id="ad-search"
            label="Search"
            startAdornment={<Search />}
          />
        </Field>

        <Field>
          <GroupLabel>prefix and suffix — units</GroupLabel>
          <Textbox
            {...args}
            variant="outlined"
            id="ad-amount"
            label="Amount"
            type="text"
            inputMode="decimal"
            startAdornment={<AttachMoney />}
            endAdornment="USD"
          />
        </Field>

        <Field>
          <GroupLabel>action — the control is a sibling, not an adornment</GroupLabel>
          <div style={{ alignItems: "flex-end", display: "flex", gap: "var(--uir-space-xs)" }}>
            <Textbox
              {...args}
              variant="outlined"
              id="ad-password"
              label="Password"
              type={revealed ? "text" : "password"}
              startAdornment={revealed ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
              style={{ flex: 1 }}
            />
            <IconButton
              variant="outline"
              aria-label={revealed ? "Hide password" : "Show password"}
              onClick={() => setRevealed((current) => !current)}
            >
              {revealed ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
            </IconButton>
          </div>
        </Field>

        <Field>
          <GroupLabel>every variant, adorned</GroupLabel>
          <div style={{ display: "grid", gap: "var(--uir-space)" }}>
            {VARIANTS.map((variant) => (
              <Textbox
                key={variant}
                {...args}
                variant={variant}
                id={`ad-${variant}`}
                label="Email address"
                startAdornment={<MailOutlined />}
                endAdornment="required"
              />
            ))}
          </div>
        </Field>
      </div>
    );
  },
};

/**
 * Reacting to the label's floated state from your own CSS.
 *
 * `data-populated` is the component publishing whether it currently holds a value,
 * and it exists for exactly this kind of consumer styling: a suffix that should
 * only appear once the field is in use needs to know whether it is.
 *
 * Reading it from CSS rather than from React state is the point. The attribute is
 * derived from the value the component already holds, so there is no second copy of
 * the value to keep in step, and no focus flag to track.
 *
 * The rule below is scoped to this story's own class and lives in a `<style>`
 * element, because it is consumer CSS demonstrating a public hook — not something
 * the component does.
 */
export const AdornmentRevealOnFloat: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space)", maxWidth: "30rem" }}>
      <style>{`
        .uir-demo-reveal .uir-textbox__adornment--end {
          opacity: 0;
          transition: opacity 150ms linear;
        }
        .uir-demo-reveal .uir-textbox[data-populated] .uir-textbox__adornment--end,
        .uir-demo-reveal .uir-textbox__control:focus-within .uir-textbox__adornment--end {
          opacity: 1;
        }
      `}</style>

      <div className="uir-demo-reveal">
        <Textbox
          {...args}
          variant="outlined"
          id="reveal-domain"
          label="Domain"
          endAdornment=".example.com"
          helperText="The suffix fades in once the label has floated."
        />
      </div>

      <p style={{ color: "var(--uir-text-muted)", fontSize: "0.875rem", margin: 0 }}>
        Focus the field or type into it. The suffix keys off <code>data-populated</code> on the
        root.
      </p>
    </div>
  ),
};

/* -------------------------------------------------------------------------- */
/* Multiline                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * The multiline states, across the integrated variants.
 *
 * All four ways of setting the height in one place: unset, so the browser's own
 * two-row default applies; explicit `rows`; a `defaultValue` the box has to grow
 * to fit; and a placeholder, which stays a native attribute.
 *
 * The integrated variants reserve a line inside the box for the resting label, so
 * their first line of text starts *below* it rather than under it. That reservation
 * is why an integrated multiline field is taller than the same `rows` on `simple`,
 * and it is not a jump — the space is there in both label states.
 *
 * The browser's resize grip is kept. Horizontal resizing is off, because it would
 * break the control's width contract with no way back.
 */
export const Multiline: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-lg)", maxWidth: "34rem" }}>
      {(["simple", "outlined"] as const).map((variant) => (
        <Field key={variant}>
          <GroupLabel>{variant}</GroupLabel>

          <Textbox
            {...args}
            variant={variant}
            multiline
            id={`ml-unset-${variant}`}
            label="Notes"
            helperText="rows unset, so the browser's own default applies."
          />
          <Textbox
            {...args}
            variant={variant}
            multiline
            rows={5}
            id={`ml-rows-${variant}`}
            label="Notes"
            helperText="rows={5}."
          />
          <Textbox
            {...args}
            variant={variant}
            multiline
            rows={3}
            id={`ml-value-${variant}`}
            label="Notes"
            defaultValue="Populated, so the label is already floated."
          />
          <Textbox
            {...args}
            variant={variant}
            multiline
            rows={3}
            id={`ml-placeholder-${variant}`}
            label="Notes"
            placeholder="The placeholder stays native."
          />
        </Field>
      ))}
    </div>
  ),
};

/* -------------------------------------------------------------------------- */
/* Layout                                                                        */
/* -------------------------------------------------------------------------- */

/** The field filling its container, in every variant. */
export const FullWidth: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-lg)" }}>
      {VARIANTS.map((variant) => (
        <Textbox
          key={variant}
          {...args}
          fullWidth
          variant={variant}
          id={`full-${variant}`}
          label={variant}
          placeholder="Fills the width of its container"
        />
      ))}
    </div>
  ),
};

/**
 * Helper text really does change the field's height, and the usual fix does not work.
 *
 * `helperText` occupies a line below the control, so a field with it is 22.4px taller
 * than one without at `md`. Measured, not assumed: the control is 39.6px either way
 * and the helper line is 22.4px.
 *
 * **A single space does not reserve that line.** `helperText=""` and `helperText=" "`
 * both produce a helper element 0px tall, because a lone collapsible space generates
 * no line box. A non-breaking space does — `helperText={"\u00a0"}` reserves the line
 * and the two fields come out the same height.
 *
 * Every pair below sets `alignItems: "start"` on purpose. In a default grid the rows
 * stretch to the tallest item and the fields *look* aligned whether or not anything
 * reserved anything, which is exactly why this bug survives a visual check.
 *
 * The non-breaking space is announced as a blank description, so reserve the line
 * this way only where a row of fields genuinely shares one rhythm; where it does not,
 * let the fields be different heights.
 */
export const HelperTextHeight: Story = {
  render: (args) => {
    const row = {
      display: "grid",
      gap: "var(--uir-space)",
      gridTemplateColumns: "1fr 1fr",
      alignItems: "start",
    };

    return (
      <div style={{ display: "grid", gap: "var(--uir-space-xl)", maxWidth: "40rem" }}>
        <Field>
          <GroupLabel>mismatched — 22.4px apart</GroupLabel>
          <div style={row}>
            <Textbox
              {...args}
              variant="outlined"
              id="hh-a"
              label="Name"
              helperText="Please enter your name."
            />
            <Textbox {...args} variant="outlined" id="hh-b" label="Name" />
          </div>
        </Field>

        <Field>
          <GroupLabel>still mismatched — a plain space reserves nothing</GroupLabel>
          <div style={row}>
            <Textbox
              {...args}
              variant="outlined"
              id="hh-space"
              label="Name"
              helperText="Please enter your name."
            />
            <Textbox {...args} variant="outlined" id="hh-space2" label="Name" helperText=" " />
          </div>
        </Field>

        <Field>
          <GroupLabel>aligned — a non-breaking space reserves the line</GroupLabel>
          <div style={row}>
            <Textbox
              {...args}
              variant="outlined"
              id="hh-c"
              label="Name"
              helperText="Please enter your name."
            />
            <Textbox {...args} variant="outlined" id="hh-d" label="Name" helperText={"\u00a0"} />
          </div>
        </Field>

        <Field>
          <GroupLabel>the accident — default grid stretch hides all of it</GroupLabel>
          <div style={{ ...row, alignItems: "normal" }}>
            <Textbox
              {...args}
              variant="outlined"
              id="hh-e"
              label="Name"
              helperText="Please enter your name."
            />
            <Textbox {...args} variant="outlined" id="hh-f" label="Name" />
          </div>
        </Field>
      </div>
    );
  },
};

/**
 * Density, which is this library's answer to per-field spacing.
 *
 * There is no per-field margin prop. Density is a subtree-level setting applied to
 * `[data-uir-density]`, so a whole form shares one rhythm instead of each field
 * choosing its own — and two fields in the same form cannot disagree about it.
 *
 * Switch the density control in the toolbar to see every field here change
 * together.
 */
export const Density: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space)", maxWidth: "26rem" }}>
      <Textbox
        {...args}
        id="density-name"
        label="Name"
        helperText="Compact and comfortable both come from here."
      />
      <Textbox {...args} id="density-email" label="Email address" type="email" />
      <Textbox {...args} id="density-ref" label="Reference" defaultValue="REF-0042" readOnly />
    </div>
  ),
};

/* -------------------------------------------------------------------------- */
/* Sharp edges                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * `type="number"`, and what to use instead.
 *
 * Kept as a story because the prop is offered and none of this is visible from the
 * attribute name.
 *
 * Type `1,5` into the first field. It is refused outright and the value reads back as
 * `""`, because a number input only ever accepts `.` as the decimal separator whatever
 * the user's locale is — so in a comma-decimal locale it rejects the correct local
 * input. `12abc` and `"  7  "` are discarded the same way, silently, with no error.
 * Meanwhile `1e5` is *kept*, so the field can hold something that is not a plain
 * number.
 *
 * The second field is the construction to reach for instead: `type="text"` with
 * `inputMode="decimal"` keeps the numeric keypad on a phone, accepts what the locale
 * actually produces, and cannot be changed by clicking a stepper. Validate the string
 * yourself. Both fields are shown so the difference is something you can type rather
 * than something you have to be told.
 */
export const NumberType: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-lg)", maxWidth: "30rem" }}>
      <Textbox
        {...args}
        variant="outlined"
        id="number-native"
        label="Amount"
        type="number"
        helperText={'type="number" — accepts "e" and "+", and changes on scroll.'}
      />
      <Textbox
        {...args}
        variant="outlined"
        id="number-text"
        label="Amount"
        type="text"
        inputMode="decimal"
        helperText={'type="text" with inputMode="decimal" — the value is yours to validate.'}
      />
    </div>
  ),
};

/**
 * Every input type, side by side.
 *
 * The seven the component offers, and nothing else. Date, time, month, week,
 * colour, range and file are not text entry and are deliberately not reachable
 * through this prop — a date picker needs locale-aware parsing and a calendar
 * surface, which is a component of its own rather than a variant of this one.
 */
export const InputTypes: Story = {
  render: (args) => (
    <div
      style={{
        display: "grid",
        gap: "var(--uir-space-lg)",
        gridTemplateColumns: "repeat(2, 1fr)",
        maxWidth: "34rem",
      }}
    >
      {(["text", "email", "password", "search", "tel", "url", "number"] as const).map((type) => (
        <Field key={type}>
          <GroupLabel>{type}</GroupLabel>
          <Textbox
            {...args}
            variant="outlined"
            id={`type-${type}`}
            type={type}
            label={type}
            placeholder={type === "email" ? "you@example.com" : undefined}
          />
        </Field>
      ))}
    </div>
  ),
};

/**
 * A short field beside a long one.
 *
 * The field is as wide as its label or its value and never wider than its
 * container, so a short label gives a short field. This is the behaviour to check
 * before assuming a field will fill its form — `fullWidth` is the opt-in.
 */
export const IntrinsicWidth: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-lg)", maxWidth: "34rem" }}>
      <Textbox {...args} variant="outlined" id="iw-short" label="PIN" />
      <Textbox
        {...args}
        variant="outlined"
        id="iw-long"
        label="A considerably longer label than the one above it"
      />
      <Textbox {...args} variant="outlined" id="iw-value" label="Code" defaultValue="ABC-123-XYZ" />
    </div>
  ),
};

/* -------------------------------------------------------------------------- */
/* Scheme and direction                                                          */
/* -------------------------------------------------------------------------- */

/**
 * High contrast and RTL, in the states most likely to break.
 *
 * The filled label is included because it is the one whose notch has to be painted
 * out: under a forced-colours theme the control becomes the system canvas colour,
 * and the label has to become the same colour or it sits on the border as a patch.
 */
export const HighContrastRtl: Story = {
  globals: { scheme: "high-contrast", direction: "rtl" },
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-lg)", maxWidth: "34rem" }}>
      {(["simple", "outlined"] as const).map((variant) => (
        <Field key={variant}>
          <GroupLabel>{variant}</GroupLabel>
          <Textbox
            {...args}
            variant={variant}
            id={`hcr-${variant}-empty`}
            label="البريد الإلكتروني"
            placeholder="you@example.com"
          />
          <Textbox
            {...args}
            variant={variant}
            id={`hcr-${variant}-full`}
            label="البريد الإلكتروني"
            defaultValue="ada@example.com"
            invalid
            helperText="عنوان البريد الإلكتروني غير صالح."
          />
        </Field>
      ))}
    </div>
  ),
};

/**
 * All four variants in RTL.
 *
 * The check that matters for the integrated variants: their label is placed with
 * `inset-inline-start` and pulled back by the notch padding, so a left-to-right
 * assumption anywhere in that chain puts the label on the wrong edge — or keeps it
 * on the right edge but no longer level with the text it labels.
 *
 * `simple` is here as the control case. Its label is a sibling of the box rather
 * than positioned inside it, so it has no inline positioning to get wrong, and
 * seeing it stay put is what makes a fault in the other three attributable to the
 * integration rather than to the direction.
 *
 * Adornments are included because that is where the inline chain is longest.
 */
export const RtlVariants: Story = {
  globals: { direction: "rtl" },
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-lg)", maxWidth: "40rem" }}>
      {VARIANTS.map((variant) => (
        <Field key={variant}>
          <GroupLabel>{variant}</GroupLabel>
          <div style={{ display: "grid", gap: "var(--uir-space)", gridTemplateColumns: "1fr 1fr" }}>
            <Textbox
              {...args}
              variant={variant}
              id={`rtl-${variant}-empty`}
              label="البريد الإلكتروني"
            />
            <Textbox
              {...args}
              variant={variant}
              id={`rtl-${variant}-full`}
              label="البريد الإلكتروني"
              defaultValue="ada@example.com"
            />
          </div>
          <Textbox
            {...args}
            variant={variant}
            id={`rtl-${variant}-adorned`}
            label="المبلغ"
            startAdornment="$"
            endAdornment="USD"
          />
        </Field>
      ))}
    </div>
  ),
};

/**
 * Every variant in the dark scheme.
 *
 * The notch is the thing to check here. `outlined`'s label has to be the same
 * colour as the control it straddles, in every scheme — otherwise it is a patch of
 * the wrong colour sitting on the border.
 */
export const Dark: Story = {
  globals: { scheme: "dark" },
  render: (args) => (
    <div style={{ display: "grid", gap: "var(--uir-space-lg)", maxWidth: "34rem" }}>
      {VARIANTS.map((variant) => (
        <Field key={variant}>
          <GroupLabel>{variant}</GroupLabel>
          <Textbox
            {...args}
            variant={variant}
            id={`dark-${variant}`}
            label="Email address"
            defaultValue="ada@example.com"
            startAdornment={<MailOutlined />}
          />
        </Field>
      ))}
    </div>
  ),
};

/** What there is to say about a value that is not wrong. The icon and the word go with the colour. */
export const Statuses: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1.5rem", maxInlineSize: "20rem", padding: "2rem" }}>
      <Textbox
        label="Amount"
        defaultValue="90,000"
        status="warning"
        helperText="This is more than you usually send"
      />
      <Textbox label="Coupon" defaultValue="DIWALI" status="success" helperText="10% off" />
      <Textbox
        label="Username"
        defaultValue="asha"
        status="info"
        helperText="Everyone can see this"
      />
      <Textbox label="GST number" defaultValue="27AAPFU0939F1ZV" status="success" />
    </div>
  ),
};

/** `showCount` counts under the box. `allowOver` lets people write on, and marks the field instead. */
export const Count: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1rem", maxInlineSize: "24rem" }}>
      <Textbox
        id="count-title"
        label="Title"
        showCount
        maxLength={60}
        defaultValue="Sales in March"
        helperText="Shown at the top of the page"
        fullWidth
      />
      <Textbox
        id="count-about"
        label="About you"
        multiline
        rows={3}
        showCount
        allowOver
        maxLength={40}
        defaultValue="I look after the shop in Pune, and the one in Delhi."
        fullWidth
      />
      <Textbox id="count-note" label="Note" showCount defaultValue="No limit" fullWidth />
    </div>
  ),
};

/** A button that empties the field and keeps the focus in it. */
export const Clearable: Story = {
  args: { label: "Website", defaultValue: "https://example.com", clearable: true },
};
