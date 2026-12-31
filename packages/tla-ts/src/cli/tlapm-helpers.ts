/**
 * @ensures slash: result === "" || result.endsWith("/")
 * @ensures prefix: result.startsWith(directory)
 */
export const getDirectoryPrefix = (directory: string) =>
  directory === "" || directory.endsWith("/") ? directory : `${directory}/`;
