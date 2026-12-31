export const getSymmetricName = (set: number, index: number) =>
  `TsSymmetric${set + 1}v${index + 1}`;

export const getConstants = (names: readonly string[]) =>
  names.length === 0 ? [] : [`CONSTANTS ${names.join(", ")}`];
