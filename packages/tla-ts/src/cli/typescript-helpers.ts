/**
 * @ensures line: !result.includes("\n") && !result.includes("\r")
 */
export const getGithubData = (text: string) =>
  text.replaceAll("%", "%25").replaceAll("\r", "%0D").replaceAll("\n", "%0A");

// Node's amaro widens a tab to the next multiple of 4 columns and counts these characters as one column.
/**
 * @requires Number.isInteger(unit) && 0 <= unit && unit <= 0xffff
 * @ensures ascii: implies(unit < 0x80, result === (unit >= " ".charCodeAt(0) && unit <= "~".charCodeAt(0)))
 * @ensures hyphen: implies(unit === "\u00ad".charCodeAt(0), !result)
 */
export const isOneColumn = (unit: number) =>
  (unit >= 0x20 && unit < 0x7f) || (unit >= 0xa0 && unit < 0x250 && unit !== 0xad);
