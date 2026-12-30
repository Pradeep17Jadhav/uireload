/** The first letter of a name, with the first letter of its last word when there are several, in capitals. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  // `Array.from`, because a letter outside the basic plane is two units of a string.
  return letters
    .map((word) => Array.from(word ?? "")[0] ?? "")
    .join("")
    .toUpperCase();
}
