export type EvaluationGate = "mechanical" | "semantic" | "consensus";
export type GateState = "pass" | "fail" | "pending" | "unavailable";

export interface EvaluationResult {
  gate: EvaluationGate;
  state: GateState;
  summary?: string;
}

export function evaluationReady(results: EvaluationResult[]): boolean {
  return ["mechanical", "semantic", "consensus"].every((gate) =>
    results.some((result) => result.gate === gate && result.state === "pass"),
  );
}

export function evaluationSummary(results: EvaluationResult[]): string {
  return ["mechanical", "semantic", "consensus"]
    .map((gate) => {
      const result = results.find((item) => item.gate === gate);
      return `${gate}: ${result?.state ?? "pending"}`;
    })
    .join(" · ");
}
