import assert from "node:assert/strict";
import {
  createWorkflow,
  confirmExecution,
  setPlan,
  startRun,
} from "./workflow.ts";

const model = {
  goal: "Ship Obos",
  scope: ["Pi"],
  constraints: [],
  acceptanceCriteria: ["Runs"],
  implementationPlan: ["Implement"],
};
const seed = { id: "seed-1", path: "seed.yaml", status: "ready" as const };

const planned = setPlan(createWorkflow(), model, seed);
assert.equal(planned.phase, "planned");
assert.equal(confirmExecution(planned, false).phase, "planned");
assert.equal(startRun(confirmExecution(planned, true)).phase, "running");
assert.throws(() => startRun(createWorkflow()), /confirmation/);
