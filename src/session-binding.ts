import type { ObosSessionBinding, ObosStatus } from "./contracts.ts";

export const SESSION_ENTRY = "obos-binding";

export function createBinding(input: {
  cwd: string;
  adapterVersion: string;
  changeName?: string;
  seedId?: string;
  runId?: string;
  status: ObosStatus;
}): ObosSessionBinding {
  return {
    cwd: input.cwd,
    adapterVersion: input.adapterVersion,
    ...(input.changeName ? { changeName: input.changeName } : {}),
    ...(input.seedId ? { seedId: input.seedId } : {}),
    ...(input.runId ? { runId: input.runId } : {}),
    status: input.status,
  };
}

export function isBinding(value: unknown): value is ObosSessionBinding {
  if (!value || typeof value !== "object") return false;
  const binding = value as Partial<ObosSessionBinding>;
  return (
    typeof binding.cwd === "string" &&
    typeof binding.adapterVersion === "string" &&
    Boolean(binding.status)
  );
}

export function persistBinding(
  pi: { appendEntry<T>(type: string, data: T): void },
  binding: ObosSessionBinding,
): void {
  pi.appendEntry(SESSION_ENTRY, binding);
}
