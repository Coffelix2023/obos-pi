import type { ObosStatus, RuntimeEvent } from "./contracts.ts";

export function applyRuntimeEvent(
  status: ObosStatus,
  event: RuntimeEvent,
): ObosStatus {
  if (event.type === "error") {
    return {
      ...status,
      run: { ...status.run, state: "failed", stage: "failed" },
    };
  }
  if (event.stage === "cancelled") {
    return {
      ...status,
      run: { ...status.run, state: "cancelled", stage: "cancelled" },
    };
  }
  if (event.stage === "completed") {
    return {
      ...status,
      run: { ...status.run, state: "completed", stage: "completed" },
    };
  }
  return {
    ...status,
    run: {
      ...status.run,
      state: "running",
      stage: event.stage,
      id: event.operationId,
    },
  };
}
