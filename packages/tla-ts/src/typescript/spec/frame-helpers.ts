/**
 * @numeric int
 * @requires ids.length <= 1000000 && Number.isInteger(start) && Number.isInteger(end) && 0 <= start && start <= end && end <= ids.length
 * @ensures held: implies(result, !forall(0, ids.length, (at) => ids[at] !== id))
 */
export const hasId = (ids: Int32Array, start: number, end: number, id: number) => {
  let low = start;
  let high = end - 1;
  /**
   * @invariant Number.isInteger(low) && Number.isInteger(high) && start <= low && low <= high + 1 && high < end
   * @decreases high + 1 - low
   */
  while (low <= high) {
    const middle = (low + high) >> 1;
    const found = ids[middle];
    if (found === id) return true;
    if (found < id) low = middle + 1;
    else high = middle - 1;
  }
  return false;
};

/**
 * @requires (Number.isInteger(base) && 0 <= base && base <= 1073741824) && (depth === Infinity || (Number.isInteger(depth) && 0 <= depth && depth <= 1073741824))
 * @ensures none: (result === undefined) === (depth === Infinity)
 */
export const getStoredDepth = (depth: number, base: number) =>
  Number.isFinite(depth) ? depth - base : undefined;

/**
 * @numeric int
 * @requires (Number.isInteger(mask) && -2147483648 <= mask && mask <= 2147483647) && mask !== 0
 * @ensures bit: Number.isInteger(result) && 0 <= result && result <= 31
 */
export const getLowestRung = (mask: number) => 31 - Math.clz32(mask & -mask);

/**
 * @requires items.length > 0
 * @ensures one: implies(items.length === 1, result === items[0])
 * @ensures lines: implies(items.length > 1, result.startsWith("\n  "))
 */
export const junction = (bullet: string, items: readonly string[]) =>
  items.length === 1 ? items[0] : items.map((item) => `\n  ${bullet} ${item}`).join("");

/**
 * @ensures int: implies(result, value === (value | 0))
 */
export const isTlcInteger = (value: number) => Number.isInteger(value) && Math.abs(value) < 2 ** 31;
