import type { StepKind } from "./step-engine";

/**
 * @ensures kinds: result === ["CheckStepOf", "FaultStepOf", "SettledStepOf"].includes(kind)
 */
export const isStepKind = (kind: string): kind is StepKind =>
  kind === "CheckStepOf" || kind === "FaultStepOf" || kind === "SettledStepOf";
