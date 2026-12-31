/**
 * @requires (Number.isInteger(value) && 0 <= value && value <= 1073741824)
 * @ensures width: result.length >= 2 && result.endsWith(String(value))
 */
export const pad = (value: number) => String(value).padStart(2, "0");
