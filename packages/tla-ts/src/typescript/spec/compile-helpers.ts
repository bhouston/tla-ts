/**
 * @requires text.length > 0
 * @ensures capital: implies(result, text.length > 0 && text[0] >= "A" && text[0] <= "Z")
 * @ensures one: implies(text.length === 1, result === (text >= "A" && text <= "Z"))
 */
export const isSimpleCapitalWord = (text: string): boolean => {
  const first = text.charCodeAt(0);
  if (first < 65 || first > 90) return false;
  /**
   * @invariant Number.isInteger(index) && 1 <= index && index <= text.length
   * @decreases text.length - index
   */
  for (let index = 1; index < text.length; index++) {
    const code = text.charCodeAt(index);
    if (!(
      (code >= 65 && code <= 90) ||
      (code >= 97 && code <= 122) ||
      (code >= 48 && code <= 57) ||
      code === 95
    )) {
      return false;
    }
  }
  return true;
};

/**
 * @numeric int
 * @requires Number.isInteger(ch) && 0 <= ch && ch <= 0xffff
 * @ensures word: result === (("0".charCodeAt(0) <= ch && ch <= "9".charCodeAt(0)) || ("A".charCodeAt(0) <= ch && ch <= "Z".charCodeAt(0)) || ("a".charCodeAt(0) <= ch && ch <= "z".charCodeAt(0)) || ch === "_".charCodeAt(0))
 */
export const isWordCharCode = (ch: number): boolean =>
  (ch >= 65 && ch <= 90) || (ch >= 97 && ch <= 122) || (ch >= 48 && ch <= 57) || ch === 95;

/**
 * @ensures shebang: !result.startsWith("#!")
 * @ensures length: result.length === source.length
 * @ensures kept: implies(!source.startsWith("#!"), result === source)
 */
export const getEvalBody = (source: string) =>
  source.startsWith("#!") ? `//${source.slice(2)}` : source;

/**
 * @ensures name: result.startsWith("node:") && result.endsWith(":commonjs")
 */
export const getBuiltinModuleFile = (id: string) =>
  `${id.startsWith("node:") ? id : `node:${id}`}:commonjs`;

/**
 * @requires !Number.isNaN(start) && !Number.isNaN(end)
 * @requires positions.length <= 1000000 && positions.every((position) => Number.isInteger(position))
 * @requires positions.every((position, index) => index === 0 || positions[index - 1] <= position)
 * @ensures found: implies(result, positions.some((position) => start <= position && position < end))
 */
export const hasPositionInRange = (
  positions: readonly number[],
  start: number,
  end: number,
): boolean => {
  let low = 0;
  let high = positions.length;
  /**
   * @invariant Number.isInteger(low) && Number.isInteger(high) && 0 <= low && low <= high && high <= positions.length
   * @invariant low === 0 || positions[low - 1] < start
   * @invariant high === positions.length || positions[high] >= start
   * @decreases high - low
   */
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (positions[mid] < start) low = mid + 1;
    else high = mid;
  }
  return low < positions.length && positions[low] < end;
};

/**
 * @ensures kept: implies(owner !== "TypedArray", result === owner)
 */
export const getPrimordialOwner = (owner: string) =>
  owner === "TypedArray" ? "Reflect.getPrototypeOf(Uint8Array)" : owner;
