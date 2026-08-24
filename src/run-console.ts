import type { RunRef } from "./contracts.ts";

export type RunAction = "refresh" | "inspect" | "cancel" | "resume" | "clear";

export function availableRunActions(run: RunRef): RunAction[] {
  if (
    run.status === "running" ||
    run.status === "evaluating" ||
    run.status === "pending"
  )
    return ["refresh", "inspect", "cancel"];
  if (run.status === "stale") return ["refresh", "inspect", "clear"];
  if (run.status === "failed" || run.status === "cancelled")
    return ["refresh", "inspect", "resume", "clear"];
  return ["refresh", "inspect", "clear"];
}

export function runSummary(run: RunRef): string {
  const stage = run.stage ? ` · ${run.stage}` : "";
  const activity = run.lastEventAt ? ` · ${run.lastEventAt}` : "";
  return `${run.id} · ${run.status}${stage}${activity}`;
}
