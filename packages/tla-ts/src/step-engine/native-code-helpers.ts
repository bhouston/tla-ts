export const isPureSlotJs = (code: string): boolean => {
  if (code === "H.S") return true;
  if (code.length < 2 || code.charCodeAt(0) !== 108) {
    return false;
  }
  for (let index = 1; index < code.length; index++) {
    const unit = code.charCodeAt(index);
    if (unit < 48 || unit > 57) return false;
  }
  return true;
};

export const withState = (state: string, expression: string) =>
  state === "H.S" ? expression : `(${state},${expression})`;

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

export const isCrossPrefixCacheableKey = (key: string): boolean => !key.startsWith("Program");

export const hashStrMix = (s: string, h: number): number => {
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  }
  return h;
};
