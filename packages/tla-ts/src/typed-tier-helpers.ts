export const NULL_FIELD = "\u0000";

/**
 * @ensures range: implies(result !== undefined, (result ?? -1) >= 0 && (result ?? limit) < limit)
 * @ensures empty: implies(code === "", result === undefined)
 */
export const parseSmallNonNegInt = (code: string, limit: number): number | undefined => {
  if (!/^\d+$/.test(code)) return undefined;
  const value = Number(code);
  return value < limit ? value : undefined;
};

/**
 * @ensures some: implies(result, code.length > 0 && !code.includes(" ") && !code.includes("."))
 */
export const isSimpleIdent = (code: string) => /^[a-zA-Z_$]\w*$/.test(code);

/**
 * @ensures one: implies(result, names.length === 1)
 */
export const isNullShape = (names: string[]) => names.length === 1 && names[0] === NULL_FIELD;

/**
 * @ensures code: result.startsWith("(") && result.endsWith(")") && result.includes(name)
 */
export const getLazyCode = (name: string) => `(${name} ??= ${name}f())`;

/**
 * @ensures bracket: implies(result, code.includes("("))
 */
export const canCall = (code: string) => /[\w$\])]\s*\(/.test(code);

const TABLE_LOAD = 7 / 8;

/**
 * @requires (Number.isInteger(mask) && 0 <= mask && mask <= 1073741824)
 * @ensures room: 0 < result && result <= mask + 1
 */
export const getTableCapacity = (mask: number) => (mask + 1) * TABLE_LOAD;
