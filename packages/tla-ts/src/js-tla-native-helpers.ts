export const INT_LIMIT = 1073741824;

/**
 * @ensures types: result === ["lobject", "larray", "lset", "lmap"].includes(type)
 */
export const isCompositeType = (type: string) =>
  type === "lobject" || type === "larray" || type === "lset" || type === "lmap";

/**
 * @ensures types: result === ["string", "number", "boolean", "undefined", "null"].includes(type)
 */
export const isPrimitiveType = (type: string) =>
  type === "string" ||
  type === "number" ||
  type === "boolean" ||
  type === "undefined" ||
  type === "null";

/**
 * @requires Number.isInteger(code) && 0 <= code && code <= 0xffff
 * @ensures printable: implies(32 <= code && code < 127, result)
 * @ensures control: implies(code < 32, result === (code === "\t".charCodeAt(0) || code === "\n".charCodeAt(0) || code === "\f".charCodeAt(0) || code === "\r".charCodeAt(0)))
 * @ensures high: implies(code >= 127, !result)
 */
export const isStringCharacter = (code: number) =>
  (code >= 32 && code <= 126) || code === 9 || code === 10 || code === 12 || code === 13;

export const PLAIN_BAIL = -INT_LIMIT;

/**
 * @requires Number.isInteger(int)
 * @ensures kept: result === int || result === PLAIN_BAIL
 * @ensures bail: (result === PLAIN_BAIL) === (Math.abs(int) >= INT_LIMIT)
 */
export const getPlainInt = (int: number) =>
  -INT_LIMIT < int && int < INT_LIMIT ? int : PLAIN_BAIL;

/**
 * @ensures product: implies(result, int * int <= INT_LIMIT)
 */
export const isPlainFactor = (int: number) => -32768 < int && int < 32768;

/**
 * @numeric int
 * @requires Number.isInteger(integer) && 0 <= integer && integer <= Number.MAX_SAFE_INTEGER
 * @ensures zero: implies(integer === 0, result === 0)
 */
export const getBitLength = (integer: number) =>
  integer < 2 ** 32 ? 32 - Math.clz32(integer) : 64 - Math.clz32(Math.floor(integer / 2 ** 32));

const INDEX_LIMIT = [52, 50, 57, 52, 57, 54, 55, 50, 57, 53];

/**
 * @ensures short: implies(units.length < 10, result)
 * @ensures long: implies(units.length > 10, !result)
 */
export const isBelowIndexLimit = (units: number[]) => {
  if (units.length !== INDEX_LIMIT.length) return units.length < INDEX_LIMIT.length;
  const index = units.findIndex((unit, position) => unit !== INDEX_LIMIT[position]);
  return index !== -1 && units[index] < INDEX_LIMIT[index];
};

/**
 * @numeric int
 * @requires Number.isInteger(lead) && Number.isInteger(trail) && 0 <= lead && lead <= 0xffff && 0 <= trail && trail <= 0xffff
 * @ensures pair: result === (lead >> 10 === 0x36 && trail >> 10 === 0x37)
 */
export const isSurrogatePair = (lead: number, trail: number) =>
  lead >= 0xd800 && lead <= 0xdbff && trail >= 0xdc00 && trail <= 0xdfff;
