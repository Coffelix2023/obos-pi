import assert from "node:assert/strict";
import { formatStatusWidget } from "./status-widget.ts";
import type { ObosStatus } from "./contracts.ts";

const readyStatus: ObosStatus = {
  spec: { state: "unbound" },
  run: { state: "unbound" },
  pi: { state: "attached" },
};
assert.deepEqual(formatStatusWidget(readyStatus), []);

const activeStatus: ObosStatus = {
  spec: { state: "partial", changeName: "auth-feature" },
  run: { state: "running", stage: "evaluating" },
  pi: { state: "attached" },
};
const lines = formatStatusWidget(activeStatus);
assert.equal(lines.length, 5);
assert.match(lines[1] ?? "", /auth-feature/);
assert.match(lines[2] ?? "", /evaluating/);
