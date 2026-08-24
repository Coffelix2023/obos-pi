import type { ObosSessionBinding, RunRef } from "./contracts.ts";

export type BindingCheck =
  | { state: "recoverable"; binding: ObosSessionBinding; run: RunRef }
  | { state: "stale"; binding: ObosSessionBinding; reason: string };

export function validateBinding(
  binding: ObosSessionBinding,
  current: { cwd: string; adapterVersion: string },
  run: RunRef,
): BindingCheck {
  if (binding.cwd !== current.cwd)
    return { state: "stale", binding, reason: "cwd changed" };
  if (binding.adapterVersion !== current.adapterVersion)
    return { state: "stale", binding, reason: "adapter version changed" };
  if (
    run.status !== "pending" &&
    run.status !== "running" &&
    run.status !== "evaluating"
  ) {
    return { state: "stale", binding, reason: `run is ${run.status}` };
  }
  return { state: "recoverable", binding, run };
}
