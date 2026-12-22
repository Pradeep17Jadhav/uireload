/** The queue behind `toast`, and `toast` itself. No component is needed to add to it. */

import { isBrowser } from "../../internal";
import type {
  Toast,
  ToastCloseReason,
  ToastOptions,
  ToastPromiseMessages,
  ToastRecord,
} from "./toaster.types";

interface Store {
  toasts: readonly ToastRecord[];
  listeners: Set<() => void>;
  count: number;
}

/*
 * One queue per page, not per copy of this module. An app can load `uireload` and
 * `uireload/components/toaster` as two files, and a toast has to reach the `Toaster` either way.
 */
const KEY = Symbol.for("uireload.toasts");

function store(): Store {
  const registry = globalThis as unknown as Record<symbol, Store>;
  registry[KEY] ??= { toasts: [], listeners: new Set(), count: 0 };
  return registry[KEY];
}

function write(toasts: readonly ToastRecord[]): void {
  const current = store();
  current.toasts = toasts;
  for (const listener of [...current.listeners]) listener();
}

export function subscribe(listener: () => void): () => void {
  const { listeners } = store();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function snapshot(): readonly ToastRecord[] {
  return store().toasts;
}

const NONE: readonly ToastRecord[] = [];

export function serverSnapshot(): readonly ToastRecord[] {
  return NONE;
}

export function close(id: string, reason: ToastCloseReason): void {
  const found = store().toasts.find((entry) => entry.id === id);
  if (found === undefined) return;
  write(store().toasts.filter((entry) => entry.id !== id));
  found.onClose?.(reason);
}

function show(message: ToastRecord["message"], options: ToastOptions = {}): string {
  const current = store();
  const id = options.id ?? `toast-${(current.count += 1)}`;
  /* On a server the queue would be shared by every request, so nothing is kept there. */
  if (!isBrowser()) return id;
  const existing = current.toasts.find((entry) => entry.id === id);
  const next: ToastRecord = {
    ...options,
    id,
    message,
    version: (existing?.version ?? 0) + 1,
  };
  write(
    existing === undefined
      ? [...current.toasts, next]
      : current.toasts.map((entry) => (entry === existing ? next : entry))
  );
  return id;
}

function promise<T>(
  work: Promise<T>,
  messages: ToastPromiseMessages<T>,
  options: ToastOptions = {}
): Promise<T> {
  const id = toast.loading(messages.loading, options);
  const settle = (tone: "success" | "danger", message: ToastRecord["message"]): void => {
    /* Closed by the user in the meantime: bringing it back would be a surprise only for success. */
    const gone = isBrowser() && !store().toasts.some((entry) => entry.id === id);
    if (gone && tone === "success") return;
    show(message, { ...options, id, tone });
  };
  work.then(
    (result) =>
      settle(
        "success",
        typeof messages.success === "function" ? messages.success(result) : messages.success
      ),
    (error: unknown) =>
      settle(
        "danger",
        typeof messages.error === "function" ? messages.error(error) : messages.error
      )
  );
  return work;
}

/**
 * Shows a short message in the page's `Toaster`, from anywhere in your code.
 *
 * **Use when** something finished and needs a word, not an answer: saved, sent, failed to load.
 *
 * **Use instead:** `Alert` for a message that belongs to a place on the page, `ConfirmDialog` to ask.
 *
 * **Note:** put one `Toaster` in the app. Toasts sent before it appears wait for it.
 *
 * @example
 * ```tsx
 * import { Button } from "uireload/components/button";
 * import { toast, Toaster } from "uireload/components/toaster";
 *
 * <>
 *   <Button
 *     onClick={() =>
 *       toast.success("Report archived", {
 *         action: { label: "Undo", onClick: () => toast("Report restored") },
 *       })
 *     }
 *   >
 *     Archive
 *   </Button>
 *   <Toaster />
 * </>;
 * ```
 */
export const toast: Toast = Object.assign(show, {
  success: (message: ToastRecord["message"], options?: ToastOptions) =>
    show(message, { tone: "success", ...options }),
  error: (message: ToastRecord["message"], options?: ToastOptions) =>
    show(message, { tone: "danger", ...options }),
  warning: (message: ToastRecord["message"], options?: ToastOptions) =>
    show(message, { tone: "warning", ...options }),
  info: (message: ToastRecord["message"], options?: ToastOptions) =>
    show(message, { tone: "info", ...options }),
  loading: (message: ToastRecord["message"], options?: ToastOptions) =>
    show(message, { duration: null, ...options, loading: true }),
  promise,
  dismiss: (id?: string) => {
    if (id !== undefined) close(id, "code");
    else for (const entry of store().toasts) close(entry.id, "code");
  },
});
