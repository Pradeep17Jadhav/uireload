import type { ReactNode } from "react";

export interface FloatingNotchProps {
  /** The floating label's text. Repeated, hidden, inside the outline; the real `<label>` stays the accessible name. */
  label: ReactNode;
  /** Adds the same " *" marker the real label shows. */
  required?: boolean;
}

/**
 * The outline of a field with a floating label, drawn by two decorative fieldsets.
 *
 * A field's own border cannot have a gap cut in it: a background behind the label would show on any
 * page that is not the one it was painted for, and a box-shadow or outline paints across the gap. A
 * fieldset's legend does cut its border, to the width of the legend's own box, whatever colour is
 * behind it. So the legend repeats the label's text, is laid out invisibly, and opens the gap only while
 * the label floats.
 *
 * The host is the element that holds the field's box and has `position: relative`. It must carry
 * `data-floating-notch`, and may carry `data-notch-raised` (the label floats), `data-notch-inert`
 * (no focus ring or hover colour: disabled or read-only) and `data-notch-disabled` (dimmed), and set
 * the `--uir-floating-notch-*` variables that `floating-notch.css` reads. The two fieldsets are
 * `aria-hidden`, so the label is still the only thing a screen reader announces.
 *
 * The focus halo is a second, thicker fieldset outside the box, so it leaves the gap in the same way.
 */
export function FloatingNotch({ label, required = false }: FloatingNotchProps) {
  const text = (
    <>
      {label}
      {required ? " *" : null}
    </>
  );

  return (
    <>
      <fieldset className="uir-floating-notch uir-floating-notch__halo" aria-hidden="true">
        <legend>{text}</legend>
      </fieldset>
      <fieldset className="uir-floating-notch uir-floating-notch__outline" aria-hidden="true">
        <legend>{text}</legend>
      </fieldset>
    </>
  );
}
