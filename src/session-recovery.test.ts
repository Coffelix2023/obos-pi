import assert from "node:assert/strict";
import { validateBinding } from "./session-recovery.ts";

const binding = {
  cwd: "/tmp/project",
  adapterVersion: "pi-json-0.1",
  changeName: "change",
  seedId: "seed",
  runId: "run",
  status: {
    spec: { state: "ready" as const, changeName: "change" },
    run: { state: "running" as const, id: "run", stage: "running" as const },
    pi: { state: "attached" as const, cwd: "/tmp/project" },
  },
};

assert.equal(
  validateBinding(
    binding,
    { cwd: "/tmp/project", adapterVersion: "pi-json-0.1" },
    { id: "run", status: "running" },
  ).state,
  "recoverable",
);
assert.equal(
  validateBinding(
    binding,
    { cwd: "/tmp/other", adapterVersion: "pi-json-0.1" },
    { id: "run", status: "running" },
  ).state,
  "stale",
);
assert.equal(
  validateBinding(
    binding,
    { cwd: "/tmp/project", adapterVersion: "pi-json-0.2" },
    { id: "run", status: "running" },
  ).state,
  "stale",
);
assert.equal(
  validateBinding(
    binding,
    { cwd: "/tmp/project", adapterVersion: "pi-json-0.1" },
    { id: "run", status: "completed" },
  ).state,
  "stale",
);
