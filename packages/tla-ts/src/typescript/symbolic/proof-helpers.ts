/**
 * @ensures prefix: path.startsWith(result) && !result.includes(".")
 */
export const getRoot = (path: string) => path.split(".")[0];
