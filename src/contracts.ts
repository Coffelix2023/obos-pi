export type ObosStage =
  | "ready"
  | "bootstrap"
  | "interview"
  | "planning"
  | "seed"
  | "running"
  | "evaluating"
  | "evolving"
  | "completed"
  | "cancelled"
  | "failed";

export type ObosErrorKind =
  | "pi"
  | "openspec"
  | "ouroboros"
  | "cancelled"
  | "permission"
  | "protocol"
  | "unknown";

export interface UnifiedChangeModel {
  goal: string;
  scope: string[];
  constraints: string[];
  acceptanceCriteria: string[];
  implementationPlan: string[];
  executionPolicy?: string[];
  evolutionPolicy?: string[];
}

export interface OpenSpecChangeRef {
  name: string;
  path: string;
  status: "missing" | "partial" | "ready" | "complete";
}

export interface SeedRef {
  id: string;
  path?: string;
  status: "draft" | "ready" | "running" | "terminal" | "stale";
}

export interface RunRef {
  id: string;
  status:
    | "pending"
    | "running"
    | "evaluating"
    | "completed"
    | "cancelled"
    | "failed"
    | "stale";
  stage?: ObosStage;
  lastEventAt?: string;
}

export interface ObosStatus {
  spec: {
    state: OpenSpecChangeRef["status"] | "unbound";
    changeName?: string;
  };
  run: {
    state: RunRef["status"] | "unbound";
    id?: string;
    stage?: ObosStage;
  };
  pi: {
    state: "attached" | "detached" | "stale";
    cwd?: string;
  };
}

export interface RedactedDiagnostic {
  kind: ObosErrorKind;
  code: string;
  message: string;
  retryable: boolean;
  reference?: string;
}

export interface RuntimeEvent {
  operationId: string;
  type: "session" | "progress" | "message" | "terminal" | "error";
  stage: ObosStage;
  message?: string;
  progress?: number;
  diagnostic?: RedactedDiagnostic;
}

export interface OpenSpecAdapter {
  detect(cwd: string): Promise<OpenSpecChangeRef[]>;
  initialize(cwd: string): Promise<{ created: string[]; unchanged: string[] }>;
  renderChange(
    cwd: string,
    model: UnifiedChangeModel,
  ): Promise<OpenSpecChangeRef>;
}

export interface OuroborosAdapter {
  createSeed(model: UnifiedChangeModel): Promise<SeedRef>;
  run(
    seed: SeedRef,
    options?: { cwd?: string; signal?: AbortSignal },
  ): AsyncIterable<RuntimeEvent>;
  cancel(runId: string): Promise<void>;
  status(runId: string): Promise<RunRef>;
}

export interface ObosSessionBinding {
  changeName?: string;
  seedId?: string;
  runId?: string;
  cwd: string;
  adapterVersion: string;
  status: ObosStatus;
}
