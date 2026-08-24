import {
  approveExecution,
  approvePlan,
  canStartRun,
  type ConfirmationState,
} from "./confirmation.ts";
import type { SeedRef, UnifiedChangeModel } from "./contracts.ts";

export interface WorkflowState {
  model?: UnifiedChangeModel;
  seed?: SeedRef;
  confirmation: ConfirmationState;
  phase: "idle" | "planned" | "ready" | "running" | "terminal";
}

export function createWorkflow(): WorkflowState {
  return {
    confirmation: { plan: "pending", execution: "pending" },
    phase: "idle",
  };
}

export function setPlan(
  state: WorkflowState,
  model: UnifiedChangeModel,
  seed: SeedRef,
): WorkflowState {
  return {
    ...state,
    model,
    seed,
    confirmation: approvePlan(state.confirmation),
    phase: "planned",
  };
}

export function confirmExecution(
  state: WorkflowState,
  runtimeAvailable: boolean,
): WorkflowState {
  const confirmation = approveExecution(state.confirmation, runtimeAvailable);
  return {
    ...state,
    confirmation,
    phase: canStartRun(confirmation) ? "ready" : state.phase,
  };
}

export function startRun(state: WorkflowState): WorkflowState {
  if (!canStartRun(state.confirmation) || !state.seed)
    throw new Error("Plan and execution confirmation are required");
  return { ...state, phase: "running" };
}
