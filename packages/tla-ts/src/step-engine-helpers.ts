import type { StepKind } from "./step-engine";

export const isStepKind = (kind: string): kind is StepKind =>
  kind === "CheckStepOf" || kind === "FaultStepOf" || kind === "SettledStepOf";
