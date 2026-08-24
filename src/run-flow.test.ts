import assert from "node:assert/strict";
import { applyRuntimeEvent } from "./status-events.ts";
import { validateBinding } from "./session-recovery.ts";
import { createWorkflow, confirmExecution, setPlan, startRun } from "./workflow.ts";

const model = { goal: "Run", scope: [], constraints: [], acceptanceCriteria: ["Done"], implementationPlan: ["Execute"] };
const seed = { id: "seed", path: "seed.yaml", status: "ready" as const };
const planned = setPlan(createWorkflow(), model, seed);
const started = startRun(confirmExecution(planned, true));
assert.equal(started.phase, "running");

const status = { spec: { state: "ready" as const, changeName: "run" }, run: { state: "running" as const, id: "run", stage: "running" as const }, pi: { state: "attached" as const } };
assert.equal(applyRuntimeEvent(status, { operationId: "run", type: "terminal", stage: "completed" }).run.state, "completed");
assert.equal(applyRuntimeEvent(status, { operationId: "run", type: "terminal", stage: "cancelled" }).run.state, "cancelled");
assert.equal(applyRuntimeEvent(status, { operationId: "run", type: "error", stage: "failed" }).run.state, "failed");
assert.equal(confirmExecution(planned, false).confirmation.execution, "unavailable");
assert.equal(validateBinding({ cwd: "/tmp", adapterVersion: "v1", runId: "run", status }, { cwd: "/tmp", adapterVersion: "v1" }, { id: "run", status: "running" }).state, "recoverable");
