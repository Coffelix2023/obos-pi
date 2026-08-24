import { mapChangeModel, type MappingPreview } from "./mapping.ts";
import type { UnifiedChangeModel } from "./contracts.ts";

export interface UserPreview {
  openSpecFiles: Array<{ path: string; summary: string }>;
  seedSummary: string;
  warnings: string[];
}

export function renderChangePreview(model: UnifiedChangeModel): UserPreview {
  const mapping: MappingPreview = mapChangeModel(model);
  const warnings = mapping.unmapped.map(
    (field) => `${field} is not represented in OpenSpec artifacts`,
  );
  return {
    openSpecFiles: [
      { path: "proposal.md", summary: mapping.openSpec.proposal.why },
      { path: "design.md", summary: mapping.openSpec.design.goals.join("; ") },
      {
        path: "specs/",
        summary: mapping.openSpec.specs.acceptanceCriteria.join("; "),
      },
      { path: "tasks.md", summary: mapping.openSpec.tasks.join("; ") },
    ],
    seedSummary: `${mapping.seed.goal} (${mapping.seed.acceptanceCriteria.length} acceptance criteria)`,
    warnings,
  };
}
