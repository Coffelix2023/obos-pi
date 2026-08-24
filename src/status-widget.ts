import type { ObosStatus } from "./contracts.ts";

export function formatStatusWidget(status: ObosStatus): string[] {
  if (status.spec.state === "unbound" && status.run.state === "unbound") {
    return [];
  }

  const specDetail = status.spec.changeName
    ? `${status.spec.changeName} (${status.spec.state})`
    : status.spec.state;
  const runDetail = status.run.stage
    ? `${status.run.state} [${status.run.stage}]`
    : status.run.state;
  const piDetail = status.pi.state === "attached" ? "attached" : status.pi.state;

  return [
    `╭─ Obos Workflow ────────────────────────────`,
    `│ • Spec: ${specDetail}`,
    `│ • Run:  ${runDetail}`,
    `│ • Pi:   ${piDetail}`,
    `╰────────────────────────────────────────────`,
  ];
}
