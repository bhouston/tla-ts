/**
 * @ensures state: implies(code === "H.S", result)
 * @ensures slot: implies(result && code !== "H.S", code.length >= 2 && code[0] === "l")
 * @ensures empty: implies(code === "" || code === "l", !result)
 */
export const isPureSlotJs = (code: string): boolean => {
  if (code === "H.S") return true;
  if (code.length < 2 || code.charCodeAt(0) !== 108) {
    return false;
  }
  /**
   * @invariant Number.isInteger(index) && 1 <= index && index <= code.length
   * @decreases code.length - index
   */
  for (let index = 1; index < code.length; index++) {
    const unit = code.charCodeAt(index);
    if (unit < 48 || unit > 57) return false;
  }
  return true;
};

/**
 * @ensures same: implies(state === "H.S", result === expression)
 * @ensures both: result.includes(expression) && implies(state !== "H.S", result.includes(state))
 */
export const withState = (state: string, expression: string) =>
  state === "H.S" ? expression : `(${state},${expression})`;

/**
 * @requires ["+", "-", "*", "/", "%", "<<", ">>", ">>>", "&", "^", "|"].includes(operator)
 * @requires (Number.isInteger(left) && -2147483648 <= left && left <= 2147483647) && (Number.isInteger(right) && -2147483648 <= right && right <= 2147483647)
 * @ensures bits: implies(["<<", ">>", "&", "^", "|"].includes(operator), (Number.isInteger(result) && -2147483648 <= result && result <= 2147483647))
 * @ensures unsigned: implies(operator === ">>>", (Number.isInteger(result) && 0 <= result && result <= 4294967295))
 * @ensures remainder: implies(operator === "%" && right !== 0, Math.abs(result) < Math.abs(right))
 */
export const applyNumericBinary = (left: number, operator: string, right: number): number => {
  switch (operator) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      return left / right;
    case "%":
      return left % right;
    case "<<":
      return left << right;
    case ">>":
      return left >> right;
    case ">>>":
      return left >>> right;
    case "&":
      return left & right;
    case "^":
      return left ^ right;
    default:
      return left | right;
  }
};

/**
 * @ensures program: result !== key.startsWith("Program")
 */
export const isCrossPrefixCacheableKey = (key: string): boolean => !key.startsWith("Program");

/**
 * @requires (Number.isInteger(h) && -2147483648 <= h && h <= 2147483647)
 * @ensures int: (Number.isInteger(result) && -2147483648 <= result && result <= 2147483647)
 */
export const hashStrMix = (s: string, h: number): number => {
  /**
   * @invariant Number.isInteger(i) && 0 <= i && i <= s.length && (Number.isInteger(h) && -2147483648 <= h && h <= 2147483647)
   * @decreases s.length - i
   */
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  }
  return h;
};
