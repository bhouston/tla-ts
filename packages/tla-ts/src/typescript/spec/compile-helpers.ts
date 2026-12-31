export const isSimpleCapitalWord = (text: string): boolean => {
  const first = text.charCodeAt(0);
  if (first < 65 || first > 90) return false;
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

export const isWordCharCode = (ch: number): boolean =>
  (ch >= 65 && ch <= 90) || (ch >= 97 && ch <= 122) || (ch >= 48 && ch <= 57) || ch === 95;

export const getEvalBody = (source: string) =>
  source.startsWith("#!") ? `//${source.slice(2)}` : source;

export const getBuiltinModuleFile = (id: string) =>
  `${id.startsWith("node:") ? id : `node:${id}`}:commonjs`;

export const hasPositionInRange = (
  positions: readonly number[],
  start: number,
  end: number,
): boolean => {
  let low = 0;
  let high = positions.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (positions[mid] < start) low = mid + 1;
    else high = mid;
  }
  return low < positions.length && positions[low] < end;
};

export const getPrimordialOwner = (owner: string) =>
  owner === "TypedArray" ? "Reflect.getPrototypeOf(Uint8Array)" : owner;
