/**
 * @requires (Number.isInteger(set) && 0 <= set && set <= 1073741824) && (Number.isInteger(index) && 0 <= index && index <= 1073741824)
 * @ensures name: result.startsWith("TsSymmetric") && result.includes("v")
 */
export const getSymmetricName = (set: number, index: number) =>
  `TsSymmetric${set + 1}v${index + 1}`;

/**
 * @ensures none: implies(names.length === 0, result.length === 0)
 * @ensures line: implies(names.length > 0, result.length === 1 && result[0].startsWith("CONSTANTS "))
 */
export const getConstants = (names: readonly string[]) =>
  names.length === 0 ? [] : [`CONSTANTS ${names.join(", ")}`];
