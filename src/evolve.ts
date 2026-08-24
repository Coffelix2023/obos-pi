export interface EvolutionCapability {
  available: boolean;
  reason?: string;
}

export interface EvolutionResult {
  generationId: string;
  parentId: string;
}

export function canEvolve(capability: EvolutionCapability): boolean {
  return capability.available;
}

export function requireEvolution(
  capability: EvolutionCapability,
  confirmed: boolean,
): void {
  if (!capability.available)
    throw new Error(capability.reason ?? "Evolution is unavailable");
  if (!confirmed) throw new Error("Evolution requires explicit confirmation");
}
