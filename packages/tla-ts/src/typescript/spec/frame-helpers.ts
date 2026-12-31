export const hasId = (ids: Int32Array, start: number, end: number, id: number) => {
  let low = start;
  let high = end - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const found = ids[middle];
    if (found === id) return true;
    if (found < id) low = middle + 1;
    else high = middle - 1;
  }
  return false;
};

export const getStoredDepth = (depth: number, base: number) =>
  Number.isFinite(depth) ? depth - base : undefined;

export const getLowestRung = (mask: number) => 31 - Math.clz32(mask & -mask);

export const junction = (bullet: string, items: readonly string[]) =>
  items.length === 1 ? items[0] : items.map((item) => `\n  ${bullet} ${item}`).join("");

export const isTlcInteger = (value: number) => Number.isInteger(value) && Math.abs(value) < 2 ** 31;
