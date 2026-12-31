export const ATOM_BASE = 2 ** 32;

export const MASK_BITS = 31;

export const invertBits = (value: number) => ~value & (0x7fffffff >> (Math.clz32(value) - 1));

export const shiftRight = (value: number, shift: number) => (value >>> shift) | 0;

export const isKeyClash = (left: number[], right: number[]) =>
  left.length === right.length && left.length > 0 && left[0] >= ATOM_BASE !== right[0] >= ATOM_BASE;

export const writeVarint = (data: Uint8Array, offset: number, value: number) => {
  let zigzag = ((value << 1) ^ (value >> 31)) >>> 0;
  let cursor = offset;
  data[cursor++] = 128 | (zigzag & 127);
  zigzag >>>= 7;
  while (zigzag >= 128) {
    data[cursor++] = 128 | (zigzag & 127);
    zigzag >>>= 7;
  }
  data[cursor++] = zigzag;
  return cursor;
};

export const getNextSelection = (selection: number, all: number) => {
  const rest = ~selection & all;
  const lowest = rest & -rest;
  const ripple = rest + lowest;
  return ~((((ripple ^ rest) >>> 2) / lowest) | ripple) & all;
};

export const getBits = (mask: number) => {
  const bits: number[] = [];
  for (let bit = 0; bit < MASK_BITS; bit++) {
    if ((mask & (1 << bit)) !== 0) bits.push(bit);
  }
  return bits;
};

export const mixHash = (hash: number) => {
  const mixed = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  const remixed = Math.imul(mixed ^ (mixed >>> 13), 0xc2b2ae35);
  return remixed ^ (remixed >>> 16);
};
