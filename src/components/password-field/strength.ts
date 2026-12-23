import type { PasswordStrength } from "./password-field.types";

/** How many letters in a row are the same, or follow each other as in "abc" and "321". */
function runs(password: string): number {
  let count = 0;
  for (let index = 1; index < password.length; index += 1) {
    const step = password.charCodeAt(index) - password.charCodeAt(index - 1);
    if (Math.abs(step) <= 1) count += 1;
  }
  return count;
}

/**
 * How hard a password is to guess, from its length and how mixed it is.
 *
 * Length counts most, so a phrase of four words is strong with no signs in it. It knows nothing of words
 * or of leaked passwords. Check those on your server.
 */
export function passwordStrength(password: string): PasswordStrength {
  if (password === "") return 0;
  const kinds = [/\p{Ll}/u, /\p{Lu}/u, /\p{N}/u, /[^\p{L}\p{N}]/u].filter((kind) =>
    kind.test(password)
  ).length;
  /* Letters that follow from the one before add next to nothing. */
  const length = [...password].length - runs(password) * 0.75;
  const different = new Set(password.toLowerCase()).size;
  const score = length + (kinds - 1) * 1.5;
  if (length < 6 || different < 5 || score < 8) return 1;
  if (score < 10) return 2;
  if (score < 14) return 3;
  return 4;
}
