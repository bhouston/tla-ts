export const getDirectoryPrefix = (directory: string) =>
  directory === "" || directory.endsWith("/") ? directory : `${directory}/`;
