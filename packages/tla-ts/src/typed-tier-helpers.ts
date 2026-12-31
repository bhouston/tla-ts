export const NULL_FIELD = "\u0000";

export const parseSmallNonNegInt = (code: string, limit: number): number | undefined => {
  if (!/^\d+$/.test(code)) return undefined;
  const value = Number(code);
  return value < limit ? value : undefined;
};

export const isSimpleIdent = (code: string) => /^[a-zA-Z_$]\w*$/.test(code);

export const isNullShape = (names: string[]) => names.length === 1 && names[0] === NULL_FIELD;

export const getLazyCode = (name: string) => `(${name} ??= ${name}f())`;

export const canCall = (code: string) => /[\w$\])]\s*\(/.test(code);

const TABLE_LOAD = 7 / 8;

export const getTableCapacity = (mask: number) => (mask + 1) * TABLE_LOAD;
