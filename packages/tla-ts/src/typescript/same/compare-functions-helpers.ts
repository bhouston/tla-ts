/**
 * @requires (Number.isInteger(code) && 0 <= code && code <= 1073741824)
 * @ensures range: implies(code < 1200, result) && implies(code > 2451, !result)
 */
export const isSyntaxError = (code: number) => code < 1200 || code === 2300 || code === 2451;
