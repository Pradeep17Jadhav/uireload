/**
 * The inline script that applies a saved colour scheme before first paint.
 *
 * Its own entry point, `uireload/color-scheme-script`, with no React import, so a server-only module
 * such as a root layout can use it.
 */

/** Where `useColorScheme` keeps the preference unless told otherwise. */
export const COLOR_SCHEME_STORAGE_KEY = "uir-color-scheme";

export interface ColorSchemeOptions {
  /**
   * The `localStorage` key. Use the same one for the hook and the script.
   *
   * @default "uir-color-scheme"
   */
  storageKey?: string | undefined;
}

/**
 * The source of a script that pins the saved scheme on `<html>` before anything is painted.
 *
 * Put it in `<head>`. Without it, a user who chose dark on a light system sees a light page until
 * React has hydrated.
 *
 * ```tsx
 * <script dangerouslySetInnerHTML={{ __html: colorSchemeScript() }} />
 * ```
 *
 * It is a constant string for a given key, so a content security policy can allow it by hash or by
 * a `nonce` on the tag.
 */
export function colorSchemeScript(options: ColorSchemeOptions = {}): string {
  // `<` is escaped so that no key can close the script element it is written into.
  const key = JSON.stringify(options.storageKey ?? COLOR_SCHEME_STORAGE_KEY).replace(
    /</g,
    "\\u003c"
  );
  return (
    `try{var s=localStorage.getItem(${key});` +
    `if(s==="light"||s==="dark"||s==="high-contrast")` +
    `document.documentElement.setAttribute("data-uir-scheme",s)}catch(e){}`
  );
}
