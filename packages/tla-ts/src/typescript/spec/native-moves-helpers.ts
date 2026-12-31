/**
 * @ensures empty: implies(prefix.length === 0, result)
 * @ensures first: implies(result && prefix.length > 0, path[0] === prefix[0])
 */
export const isStartingWith = (path: readonly string[], prefix: readonly string[]) =>
  prefix.every((step, index) => index < path.length && path[index] === step);
