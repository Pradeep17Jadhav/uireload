/** Decimal places in a number as written, so that 0.1 + 0.2 can be rounded back to 0.3. */
export function decimalsOf(value: number): number {
  const [mantissa = "", exponent] = String(value).split("e");
  const places = mantissa.split(".")[1]?.length ?? 0;
  return Math.max(0, places - Number(exponent ?? 0));
}
