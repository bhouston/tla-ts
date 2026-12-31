/**
 * @ensures zero: implies(text === "0", result)
 * @ensures small: implies(result, text.length >= 1)
 * @ensures sign: implies(text.startsWith("-") || text === "", !result)
 */
export const isIndexKey = (text: string) =>
  /^(?:0|[1-9][0-9]*)$/.test(text) && Number(text) < 2 ** 32 - 1;
