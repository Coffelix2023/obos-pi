import assert from "node:assert/strict";
import { createBinding, isBinding, SESSION_ENTRY } from "./session-binding.ts";
import { validateBinding } from "./session-recovery.ts";

const binding = createBinding({
  cwd: "/tmp/project",
  adapterVersion: "pi-json-0.1",
  runId: "run-1",
  status: {
    spec: { state: "ready" },
    run: { state: "running", id: "run-1", stage: "running" },
    pi: { state: "attached", cwd: "/tmp/project" },
  },
});

const entries: Array<{ type: string; data: unknown }> = [];
const pi = {
  appendEntry: (type: string, data: unknown) => entries.push({ type, data }),
};
pi.appendEntry(SESSION_ENTRY, binding);
assert.equal(isBinding(entries[0]?.data), true);
assert.equal(
  validateBinding(
    binding,
    { cwd: "/tmp/project", adapterVersion: "pi-json-0.1" },
    { id: "run-1", status: "evaluating" },
  ).state,
  "recoverable",
);
assert.equal(JSON.stringify(entries).includes("token"), false);
