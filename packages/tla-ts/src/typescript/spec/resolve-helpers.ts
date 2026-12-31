export const comparePatternKeys = (left: string, right: string) => {
  const aIndex = left.indexOf("*");
  const bIndex = right.indexOf("*");
  const aBase = aIndex === -1 ? left.length : aIndex + 1;
  const bBase = bIndex === -1 ? right.length : bIndex + 1;
  return aBase !== bBase
    ? Math.sign(bBase - aBase)
    : aIndex === -1
      ? 1
      : bIndex === -1
        ? -1
        : Math.sign(right.length - left.length);
};
