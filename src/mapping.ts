import type { UnifiedChangeModel } from "./contracts.ts";

export interface OpenSpecPreview {
    proposal: { why: string; changes: string[] };
    design: { goals: string[]; constraints: string[] };
    specs: { acceptanceCriteria: string[] };
    tasks: string[];
}

export interface SeedPreview {
    goal: string;
    constraints: string[];
    acceptanceCriteria: string[];
    exitConditions: string[];
}

export interface MappingPreview {
    openSpec: OpenSpecPreview;
    seed: SeedPreview;
    unmapped: string[];
}

export function mapChangeModel(model: UnifiedChangeModel): MappingPreview {
    const unmapped: string[] = [];
    if (model.evolutionPolicy?.length) unmapped.push("evolutionPolicy");

    return {
        openSpec: {
            proposal: {
                why: model.goal,
                changes: [...model.scope],
            },
            design: {
                goals: [model.goal],
                constraints: [...model.constraints],
            },
            specs: {
                acceptanceCriteria: [...model.acceptanceCriteria],
            },
            tasks: [...model.implementationPlan],
        },
        seed: {
            goal: model.goal,
            constraints: [...model.constraints],
            acceptanceCriteria: [...model.acceptanceCriteria],
            exitConditions: ["All acceptance criteria pass"],
        },
        unmapped,
    };
}
