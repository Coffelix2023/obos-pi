import type { ObosStatus } from "./contracts.ts";

function short(value: string | undefined, fallback: string): string {
  if (!value) return fallback;
  return value.length > 18 ? `${value.slice(0, 15)}...` : value;
}

export function formatStatusBar(status: ObosStatus, maxLength = 80): string {
  if (status.spec.state === "unbound" && status.run.state === "unbound")
    return "Obos: ready";
  const run = `Run: ${short(status.run.stage ?? status.run.state, status.run.state)}`;
  const spec = `Spec: ${short(status.spec.changeName, status.spec.state)}`;
  const pi = `Pi: ${status.pi.state}`;
  const full = `${spec} · ${run} · ${pi}`;
  if (full.length <= maxLength) return full;
  if (run.length + pi.length + 3 <= maxLength) return `${run} · ${pi}`;
  return run.length <= maxLength
    ? run
    : run.slice(0, Math.max(0, maxLength - 3)) + "...";
}
