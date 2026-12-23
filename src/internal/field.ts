/**
 * The field context: what `FormField` tells the control inside it.
 *
 * A control reads it only to fill gaps - an `id` it was not given, a description to point
 * at, a required/invalid/disabled flag - and its own props always win. Kept in `internal`
 * so every control can read it without importing another component.
 *
 * Created lazily through a global registry, like the defaults context, so the copies of
 * this module bundled into separate CommonJS entry points still share one context.
 */

import { createContext, useContext, useId, type Context } from "react";
import type { FieldStatus } from "../foundations";

export interface FieldContextValue {
  /** The control's id. Labels point at it. */
  id: string;
  /** The label's id, for controls named by `aria-labelledby`. */
  labelId: string;
  /** The description's id, when a description is rendered. */
  helperId: string | undefined;
  invalid: boolean;
  /** What there is to say about the value when it is not wrong. */
  status?: FieldStatus | undefined;
  required: boolean;
  disabled: boolean;
}

const KEY = Symbol.for("uireload.field");

export function getFieldContext(): Context<FieldContextValue | null> {
  const registry = globalThis as unknown as Record<symbol, Context<FieldContextValue | null>>;
  registry[KEY] ??= createContext<FieldContextValue | null>(null);
  return registry[KEY];
}

/** The enclosing `FormField`, or `null`. */
export function useFieldContext(): FieldContextValue | null {
  return useContext(getFieldContext());
}

/**
 * A React id made safe for `querySelector("#" + id)`.
 *
 * `useId` emits `:` (or `«»`), both of which break a CSS selector. Only used where the
 * consumer did not supply an id and a generated one is the only way to wire a label.
 */
export function useSafeId(prefix = "uir"): string {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}
