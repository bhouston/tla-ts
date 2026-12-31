/**
 * @ensures brackets: result.startsWith("<<") && result.endsWith(">>")
 * @ensures one: implies(elements.length === 1, result === "<<" + elements[0] + ">>")
 */
export const writeTuple = (elements: readonly string[]) => `<<${elements.join(", ")}>>`;
