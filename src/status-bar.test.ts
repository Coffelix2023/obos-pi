import assert from "node:assert/strict";
import { formatStatusBar } from "./status-bar.ts";

const base = {
  spec: { state: "ready" as const, changeName: "obos-pi" },
  run: {
    state: "evaluating" as const,
    id: "run-1",
    stage: "evaluating" as const,
  },
  pi: { state: "attached" as const, cwd: "/tmp/project" },
};

assert.equal(
  formatStatusBar({
    spec: { state: "unbound" },
    run: { state: "unbound" },
    pi: base.pi,
  }),
  "Obos: ready",
);
assert.equal(
  formatStatusBar(base),
  "Spec: obos-pi · Run: evaluating · Pi: attached",
);
assert.match(formatStatusBar(base, 20), /^Run:/);
assert.match(
  formatStatusBar({ ...base, run: { state: "cancelled", stage: "cancelled" } }),
  /Run: cancelled/,
);
assert.match(
  formatStatusBar({
    ...base,
    run: { state: "failed", stage: "failed" },
    pi: { state: "stale" },
  }),
  /Run: failed/,
);
assert.match(
  formatStatusBar({ ...base, run: { state: "completed", stage: "completed" } }),
  /Run: completed/,
);
