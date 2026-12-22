/** Conversions between hex text and hue, saturation and brightness. */

export interface Hsva {
  /** 0 to 360. */
  h: number;
  /** The rest are 0 to 1. */
  s: number;
  v: number;
  a: number;
}

const pair = (value: number): string =>
  Math.round(Math.min(1, Math.max(0, value)) * 255)
    .toString(16)
    .padStart(2, "0");

/** `#abc`, `abc`, `#aabbcc` and, with `alpha`, `#aabbccdd` as `#aabbcc[dd]`. `null` for anything else. */
export function normalizeHex(text: string, alpha: boolean): string | null {
  const digits = text.trim().replace(/^#/, "").toLowerCase();
  if (!/^[\da-f]+$/.test(digits)) return null;
  const short = digits.length === 3 || (alpha && digits.length === 4);
  const full = short ? digits.replace(/./g, "$&$&") : digits;
  if (full.length === 6) return `#${full}`;
  if (full.length !== 8 || !alpha) return null;
  /* A colour that hides nothing is written without its opacity. */
  return full.endsWith("ff") ? `#${full.slice(0, 6)}` : `#${full}`;
}

export function hexToHsva(hex: string): Hsva {
  const channel = (at: number): number => parseInt(hex.slice(at, at + 2), 16) / 255;
  const [r, g, b] = [channel(1), channel(3), channel(5)];
  const v = Math.max(r, g, b);
  const range = v - Math.min(r, g, b);
  let h = 0;
  if (range > 0) {
    if (v === r) h = ((g - b) / range) % 6;
    else if (v === g) h = (b - r) / range + 2;
    else h = (r - g) / range + 4;
  }
  return {
    h: (h * 60 + 360) % 360,
    s: v === 0 ? 0 : range / v,
    v,
    a: hex.length === 9 ? channel(7) : 1,
  };
}

export function hsvaToHex({ h, s, v, a }: Hsva): string {
  const channel = (n: number): string => {
    const k = (n + h / 60) % 6;
    return pair(v - v * s * Math.max(0, Math.min(k, 4 - k, 1)));
  };
  const opacity = pair(a);
  return `#${channel(5)}${channel(3)}${channel(1)}${opacity === "ff" ? "" : opacity}`;
}
