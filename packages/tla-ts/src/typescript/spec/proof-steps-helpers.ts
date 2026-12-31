/**
 * The label that the steps of a path give its decision index until writeBranches places it.
 *
 * @requires (Number.isInteger(index) && 0 <= index && index <= 1073741824)
 * @ensures label: result.startsWith("<0>") && result.length >= 4
 */
export const getDecisionLabel = (index: number) => `<0>${index + 1}`;
