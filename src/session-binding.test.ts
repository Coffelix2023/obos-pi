import assert from "node:assert/strict";
import {
  createBinding,
  isBinding,
  persistBinding,
  SESSION_ENTRY,
} from "./session-binding.ts";

const entries: Array<{ type: string; data: unknown }> = [];
const binding = createBinding({
  cwd: "/tmp/project",
  adapterVersion: "pi-json-0.1",
  changeName: "add-memory",
  seedId: "seed-1",
  runId: "run-1",
  status: {
    spec: { state: "ready", changeName: "add-memory" },
    run: { state: "running", id: "run-1", stage: "running" },
    pi: { state: "attached", cwd: "/tmp/project" },
  },
});

persistBinding(
  { appendEntry: (type, data) => entries.push({ type, data }) },
  binding,
);
assert.equal(entries[0]?.type, SESSION_ENTRY);
assert.equal(isBinding(entries[0]?.data), true);
assert.equal(JSON.stringify(entries[0]?.data).includes("secret"), false);
