export type PlanApproval = "pending" | "approved" | "rejected";
export type ExecutionApproval =
  | "pending"
  | "approved"
  | "rejected"
  | "unavailable";

export interface ConfirmationState {
  plan: PlanApproval;
  execution: ExecutionApproval;
}

export function approvePlan(state: ConfirmationState): ConfirmationState {
  return { ...state, plan: "approved" };
}

export function rejectPlan(state: ConfirmationState): ConfirmationState {
  return { plan: "rejected", execution: "rejected" };
}

export function approveExecution(
  state: ConfirmationState,
  runtimeAvailable: boolean,
): ConfirmationState {
  if (state.plan !== "approved") return state;
  return { ...state, execution: runtimeAvailable ? "approved" : "unavailable" };
}

export function canStartRun(state: ConfirmationState): boolean {
  return state.plan === "approved" && state.execution === "approved";
}
