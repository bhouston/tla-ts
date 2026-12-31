export const ATOM_BASE = 2 ** 32;

export const MASK_BITS = 31;

/**
 * @numeric int
 * @requires (Number.isInteger(value) && -2147483648 <= value && value <= 2147483647)
 * @ensures disjoint: (result & value) === 0
 * @ensures nonnegative: result >= 0
 * @ensures zero: implies(value === 0, result === 0)
 */
export const invertBits = (value: number) => ~value & (0x7fffffff >> (Math.clz32(value) - 1));

/**
 * @numeric int
 * @requires (Number.isInteger(value) && -2147483648 <= value && value <= 2147483647) && Number.isInteger(shift) && 0 <= shift && shift <= 31
 * @ensures int: (Number.isInteger(result) && -2147483648 <= result && result <= 2147483647)
 * @ensures none: implies(shift === 0, result === value)
 */
export const shiftRight = (value: number, shift: number) => (value >>> shift) | 0;

/**
 * @ensures length: implies(result, left.length === right.length && left.length > 0)
 * @ensures same: implies(left.length > 0 && right.length > 0 && left[0] === right[0], !result)
 */
export const isKeyClash = (left: number[], right: number[]) =>
  left.length === right.length && left.length > 0 && left[0] >= ATOM_BASE !== right[0] >= ATOM_BASE;

/**
 * @numeric int
 * @requires (Number.isInteger(value) && -2147483648 <= value && value <= 2147483647) && (Number.isInteger(offset) && 0 <= offset && offset <= 1073741824) && offset + 6 <= data.length
 * @ensures length: Number.isInteger(result) && offset + 2 <= result && result <= offset + 5
 * @ensures short: implies(-64 <= value && value < 64, result === offset + 2)
 */
export const writeVarint = (data: Uint8Array, offset: number, value: number) => {
  let zigzag = ((value << 1) ^ (value >> 31)) >>> 0;
  let cursor = offset;
  data[cursor++] = 128 | (zigzag & 127);
  zigzag >>>= 7;
  /**
   * @invariant (Number.isInteger(zigzag) && 0 <= zigzag && zigzag <= 4294967295) && Number.isInteger(cursor) && offset + 1 <= cursor && cursor <= offset + 5
   * @invariant implies(cursor === offset + 1, zigzag < 33554432) && implies(cursor === offset + 2, zigzag < 262144) && implies(cursor === offset + 3, zigzag < 2048) && implies(cursor === offset + 4, zigzag < 16) && cursor <= offset + 4
   * @invariant implies(-64 <= value && value < 64, cursor === offset + 1 && zigzag === 0)
   * @decreases zigzag
   */
  while (zigzag >= 128) {
    data[cursor++] = 128 | (zigzag & 127);
    zigzag >>>= 7;
  }
  data[cursor++] = zigzag;
  return cursor;
};

/**
 * @numeric int
 * @requires (Number.isInteger(selection) && 0 <= selection && selection <= 1073741824) && (Number.isInteger(all) && 0 <= all && all <= 1073741824)
 * @ensures int: (Number.isInteger(result) && -2147483648 <= result && result <= 2147483647)
 */
export const getNextSelection = (selection: number, all: number) => {
  const rest = ~selection & all;
  const lowest = rest & -rest;
  const ripple = rest + lowest;
  return ~((((ripple ^ rest) >>> 2) / lowest) | ripple) & all;
};

/**
 * @numeric int
 * @requires (Number.isInteger(mask) && -2147483648 <= mask && mask <= 2147483647)
 * @ensures set: result.every((bit) => Number.isInteger(bit) && 0 <= bit && bit < MASK_BITS && (mask & (1 << bit)) !== 0)
 * @ensures none: implies(mask === 0, result.length === 0)
 */
export const getBits = (mask: number) => {
  const bits: number[] = [];
  /**
   * @invariant Number.isInteger(bit) && 0 <= bit && bit <= MASK_BITS && bits.length <= bit
   * @invariant bits.every((known) => Number.isInteger(known) && 0 <= known && known < MASK_BITS && (mask & (1 << known)) !== 0)
   * @invariant implies(mask === 0, bits.length === 0)
   * @decreases MASK_BITS - bit
   */
  for (let bit = 0; bit < MASK_BITS; bit++) {
    if ((mask & (1 << bit)) !== 0) bits.push(bit);
  }
  return bits;
};

/**
 * @requires (Number.isInteger(hash) && -2147483648 <= hash && hash <= 2147483647)
 * @ensures int: (Number.isInteger(result) && -2147483648 <= result && result <= 2147483647)
 * @ensures zero: implies(hash === 0, result === 0)
 */
export const mixHash = (hash: number) => {
  const mixed = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  const remixed = Math.imul(mixed ^ (mixed >>> 13), 0xc2b2ae35);
  return remixed ^ (remixed >>> 16);
};
