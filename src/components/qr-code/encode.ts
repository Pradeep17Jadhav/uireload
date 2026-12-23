/**
 * Text to the squares of a QR code, by ISO/IEC 18004: numbers, capitals and any other text as UTF-8, in
 * the smallest of the 40 sizes that holds it.
 */

import type { QRCodeErrorLevel } from "./qr-code.types";

/** Error correction codewords in each block, by level and size. */
const CHECK_LENGTH: Record<QRCodeErrorLevel, readonly number[]> = {
  L: [
    7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30,
    26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  M: [
    10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28,
    28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28,
  ],
  Q: [
    13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30,
    30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  H: [
    17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30,
    30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
};

/** Number of blocks, by level and size. */
const BLOCKS: Record<QRCodeErrorLevel, readonly number[]> = {
  L: [
    1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15,
    16, 17, 18, 19, 19, 20, 21, 22, 24, 25,
  ],
  M: [
    1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25,
    26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49,
  ],
  Q: [
    1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34,
    35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68,
  ],
  H: [
    1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37,
    40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81,
  ],
};

const LEVEL_BITS: Record<QRCodeErrorLevel, number> = { L: 1, M: 0, Q: 3, H: 2 };
const CAPITALS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";

/** The middles of the small squares, on both axes. */
function alignmentAt(version: number): number[] {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = Math.floor((version * 8 + count * 3 + 5) / (count * 4 - 4)) * 2;
  const places = [6];
  for (let at = version * 4 + 10; places.length < count; at -= step) places.splice(1, 0, at);
  return places;
}

/** How many bits of data and correction a size has room for. */
function roomFor(version: number): number {
  let room = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const count = Math.floor(version / 7) + 2;
    room -= (25 * count - 10) * count - 55;
    if (version >= 7) room -= 36;
  }
  return room;
}

function dataLength(version: number, level: QRCodeErrorLevel): number {
  return (
    Math.floor(roomFor(version) / 8) -
    (CHECK_LENGTH[level][version - 1] ?? 0) * (BLOCKS[level][version - 1] ?? 0)
  );
}

/* ---- Arithmetic of the error correction --------------------------------- */

function multiply(a: number, b: number): number {
  let result = 0;
  for (let bit = 7; bit >= 0; bit -= 1) {
    result = (result << 1) ^ ((result >>> 7) * 0x11d);
    result ^= ((b >>> bit) & 1) * a;
  }
  return result;
}

function divisorOf(length: number): number[] {
  const result = new Array<number>(length).fill(0);
  result[length - 1] = 1;
  let root = 1;
  for (let round = 0; round < length; round += 1) {
    for (let index = 0; index < length; index += 1) {
      result[index] = multiply(result[index] ?? 0, root) ^ (result[index + 1] ?? 0);
    }
    root = multiply(root, 2);
  }
  return result;
}

function checkOf(data: readonly number[], divisor: readonly number[]): number[] {
  const result = divisor.map(() => 0);
  for (const byte of data) {
    const factor = byte ^ (result.shift() ?? 0);
    result.push(0);
    divisor.forEach((one, index) => {
      result[index] = (result[index] ?? 0) ^ multiply(one, factor);
    });
  }
  return result;
}

/* ---- Text to bits -------------------------------------------------------- */

interface Segment {
  mode: number;
  /** Letters, or bytes. */
  count: number;
  /** Bits of the count, for sizes up to 9, up to 26 and up to 40. */
  countBits: readonly [number, number, number];
  bits: number[];
}

function push(bits: number[], value: number, length: number): void {
  for (let bit = length - 1; bit >= 0; bit -= 1) bits.push((value >>> bit) & 1);
}

function segmentOf(text: string): Segment {
  const bits: number[] = [];
  if (/^[0-9]+$/.test(text)) {
    for (let at = 0; at < text.length; at += 3) {
      const group = text.slice(at, at + 3);
      push(bits, Number(group), group.length * 3 + 1);
    }
    return { mode: 1, count: text.length, countBits: [10, 12, 14], bits };
  }
  if (/^[0-9A-Z $%*+\-./:]+$/.test(text)) {
    for (let at = 0; at + 1 < text.length; at += 2) {
      push(bits, CAPITALS.indexOf(text[at] ?? "") * 45 + CAPITALS.indexOf(text[at + 1] ?? ""), 11);
    }
    if (text.length % 2 === 1) push(bits, CAPITALS.indexOf(text.at(-1) ?? ""), 6);
    return { mode: 2, count: text.length, countBits: [9, 11, 13], bits };
  }
  const bytes = new TextEncoder().encode(text);
  for (const byte of bytes) push(bits, byte, 8);
  return { mode: 4, count: bytes.length, countBits: [8, 16, 16], bits };
}

const countBitsAt = (segment: Segment, version: number): number =>
  segment.countBits[version < 10 ? 0 : version < 27 ? 1 : 2];

/* ---- Drawing -------------------------------------------------------------- */

const MASKS: readonly ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** How hard a pattern is to scan: long runs, blocks, look-alikes of the corners, and too much of one colour. */
function penaltyOf(dark: readonly (readonly boolean[])[]): number {
  const size = dark.length;
  let penalty = 0;
  let total = 0;
  const lines = [...dark, ...dark.map((_, x) => dark.map((row) => row[x] === true))];
  for (const line of lines) {
    let run = 0;
    line.forEach((cell, index) => {
      run = cell === line[index - 1] ? run + 1 : 1;
      if (run === 5) penalty += 3;
      else if (run > 5) penalty += 1;
    });
    const text = line.map((cell) => (cell ? "1" : "0")).join("");
    for (const look of ["10111010000", "00001011101"]) {
      for (let at = text.indexOf(look); at !== -1; at = text.indexOf(look, at + 1)) penalty += 40;
    }
  }
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const cell = dark[y]?.[x] === true;
      if (cell) total += 1;
      if (x === 0 || y === 0) continue;
      if (dark[y - 1]?.[x] === cell && dark[y]?.[x - 1] === cell && dark[y - 1]?.[x - 1] === cell) {
        penalty += 3;
      }
    }
  }
  const share = (total * 100) / (size * size);
  return penalty + Math.floor(Math.abs(share - 50) / 5) * 10;
}

/**
 * The squares of the code, `true` for dark, row by row. `null` when the text does not fit in the largest one.
 *
 * With a level that still fits in the same size, the better one is used.
 */
export function encode(text: string, atLeast: QRCodeErrorLevel): boolean[][] | null {
  const segment = segmentOf(text);
  let version = 1;
  const needed = (): number => 4 + countBitsAt(segment, version) + segment.bits.length;
  while (needed() > dataLength(version, atLeast) * 8) {
    version += 1;
    if (version > 40) return null;
  }
  let level = atLeast;
  for (const better of ["M", "Q", "H"] as const) {
    if ("LMQH".indexOf(better) <= "LMQH".indexOf(level)) continue;
    if (needed() <= dataLength(version, better) * 8) level = better;
  }

  /* The bits, filled up to the size of the code. */
  const bits: number[] = [];
  push(bits, segment.mode, 4);
  push(bits, segment.count, countBitsAt(segment, version));
  for (const bit of segment.bits) bits.push(bit);
  const room = dataLength(version, level) * 8;
  push(bits, 0, Math.min(4, room - bits.length));
  push(bits, 0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < room; pad ^= 0xec ^ 0x11) push(bits, pad, 8);
  const data: number[] = [];
  for (let at = 0; at < bits.length; at += 8) {
    data.push(Number.parseInt(bits.slice(at, at + 8).join(""), 2));
  }

  /* Blocks, each with its own correction, then one codeword of each in turn. */
  const blocks = BLOCKS[level][version - 1] ?? 1;
  const checkLength = CHECK_LENGTH[level][version - 1] ?? 0;
  const all = Math.floor(roomFor(version) / 8);
  const short = Math.floor(all / blocks) - checkLength;
  const shortBlocks = blocks - (all % blocks);
  const divisor = divisorOf(checkLength);
  const parts: { data: number[]; check: number[] }[] = [];
  for (let block = 0, at = 0; block < blocks; block += 1) {
    const length = short + (block < shortBlocks ? 0 : 1);
    const piece = data.slice(at, at + length);
    at += length;
    parts.push({ data: piece, check: checkOf(piece, divisor) });
  }
  const words: number[] = [];
  for (let index = 0; index <= short; index += 1) {
    for (const part of parts) {
      const word = part.data[index];
      if (word !== undefined) words.push(word);
    }
  }
  for (let index = 0; index < checkLength; index += 1) {
    for (const part of parts) words.push(part.check[index] ?? 0);
  }

  /* The fixed patterns. `undefined` is still free for data. */
  const size = version * 4 + 17;
  const fixed = Array.from({ length: size }, () => new Array<boolean | undefined>(size));
  const set = (x: number, y: number, dark: boolean): void => {
    const row = fixed[y];
    if (row !== undefined && x >= 0 && x < size) row[x] = dark;
  };
  for (let index = 0; index < size; index += 1) {
    set(6, index, index % 2 === 0);
    set(index, 6, index % 2 === 0);
  }
  for (const [cx, cy] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ] as const) {
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const ring = Math.max(Math.abs(dx), Math.abs(dy));
        set(cx + dx, cy + dy, ring !== 2 && ring !== 4);
      }
    }
  }
  const places = alignmentAt(version);
  const last = places.length - 1;
  places.forEach((cy, row) => {
    places.forEach((cx, column) => {
      const corner =
        (row === 0 && column === 0) ||
        (row === 0 && column === last) ||
        (row === last && column === 0);
      if (corner) return;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    });
  });
  const drawFormat = (mask: number): void => {
    const value = (LEVEL_BITS[level] << 3) | mask;
    let rest = value;
    for (let round = 0; round < 10; round += 1) rest = (rest << 1) ^ ((rest >>> 9) * 0x537);
    const format = ((value << 10) | rest) ^ 0x5412;
    const bit = (index: number): boolean => ((format >>> index) & 1) === 1;
    for (let index = 0; index <= 5; index += 1) set(8, index, bit(index));
    set(8, 7, bit(6));
    set(8, 8, bit(7));
    set(7, 8, bit(8));
    for (let index = 9; index < 15; index += 1) set(14 - index, 8, bit(index));
    for (let index = 0; index < 8; index += 1) set(size - 1 - index, 8, bit(index));
    for (let index = 8; index < 15; index += 1) set(8, size - 15 + index, bit(index));
    set(8, size - 8, true);
  };
  drawFormat(0);
  if (version >= 7) {
    let rest = version;
    for (let round = 0; round < 12; round += 1) rest = (rest << 1) ^ ((rest >>> 11) * 0x1f25);
    const information = (version << 12) | rest;
    for (let index = 0; index < 18; index += 1) {
      const dark = ((information >>> index) & 1) === 1;
      const far = size - 11 + (index % 3);
      const near = Math.floor(index / 3);
      set(far, near, dark);
      set(near, far, dark);
    }
  }

  /* The data, in columns of two that go up and down from the end. */
  const free: [x: number, y: number, dark: boolean][] = [];
  let at = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step += 1) {
      const up = ((right + 1) & 2) === 0;
      const y = up ? size - 1 - step : step;
      for (const x of [right, right - 1]) {
        if (fixed[y]?.[x] !== undefined) continue;
        const word = words[at >>> 3] ?? 0;
        free.push([x, y, at < words.length * 8 && ((word >>> (7 - (at & 7))) & 1) === 1]);
        at += 1;
      }
    }
  }

  /* Whichever of the eight masks is easiest to scan. */
  let best: boolean[][] | null = null;
  let least = Number.POSITIVE_INFINITY;
  MASKS.forEach((inverts, mask) => {
    drawFormat(mask);
    const drawn = fixed.map((row) => Array.from(row, (cell) => cell === true));
    for (const [x, y, dark] of free) {
      const row = drawn[y];
      if (row !== undefined) row[x] = dark !== inverts(x, y);
    }
    const penalty = penaltyOf(drawn);
    if (penalty >= least) return;
    least = penalty;
    best = drawn;
  });
  return best;
}
