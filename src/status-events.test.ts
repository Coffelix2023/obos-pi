import assert from "node:assert/strict";
import { applyRuntimeEvent } from "./status-events.ts";

const status = {
  spec: { state: "ready" as const, changeName: "obos-pi" },
  run: { state: "unbound" as const },
  pi: { state: "attached" as const },
};

const running = applyRuntimeEvent(status, {
  operationId: "run-1",
  type: "progress",
  stage: "running",
});
assert.deepEqual(running.run, {
  state: "running",
  stage: "running",
  id: "run-1",
});
assert.equal(
  applyRuntimeEvent(running, {
    operationId: "run-1",
    type: "error",
    stage: "failed",
  }).run.state,
  "failed",
);
assert.equal(
  applyRuntimeEvent(running, {
    operationId: "run-1",
    type: "terminal",
    stage: "cancelled",
  }).run.state,
  "cancelled",
);
assert.equal(
  applyRuntimeEvent(running, {
    operationId: "run-1",
    type: "terminal",
    stage: "completed",
  }).run.state,
  "completed",
);
