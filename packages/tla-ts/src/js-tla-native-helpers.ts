export const INT_LIMIT = 1073741824;

export const isCompositeType = (type: string) =>
  type === "lobject" || type === "larray" || type === "lset" || type === "lmap";

export const isPrimitiveType = (type: string) =>
  type === "string" ||
  type === "number" ||
  type === "boolean" ||
  type === "undefined" ||
  type === "null";

export const isStringCharacter = (code: number) =>
  (code >= 32 && code <= 126) || code === 9 || code === 10 || code === 12 || code === 13;

export const PLAIN_BAIL = -INT_LIMIT;

export const getPlainInt = (int: number) =>
  -INT_LIMIT < int && int < INT_LIMIT ? int : PLAIN_BAIL;

export const isPlainFactor = (int: number) => -32768 < int && int < 32768;

export const getBitLength = (integer: number) =>
  integer < 2 ** 32 ? 32 - Math.clz32(integer) : 64 - Math.clz32(Math.floor(integer / 2 ** 32));

const INDEX_LIMIT = [52, 50, 57, 52, 57, 54, 55, 50, 57, 53];

export const isBelowIndexLimit = (units: number[]) => {
  if (units.length !== INDEX_LIMIT.length) return units.length < INDEX_LIMIT.length;
  const index = units.findIndex((unit, position) => unit !== INDEX_LIMIT[position]);
  return index !== -1 && units[index] < INDEX_LIMIT[index];
};

export const isSurrogatePair = (lead: number, trail: number) =>
  lead >= 0xd800 && lead <= 0xdbff && trail >= 0xdc00 && trail <= 0xdfff;
