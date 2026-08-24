import assert from "node:assert/strict";
import { linkHistory, redactHistory } from "./history-view.ts";

const linked = linkHistory(
  [{ id: "change", kind: "change", timestamp: "2026-01-01", summary: "plan" }],
  [
    {
      id: "run",
      kind: "run",
      timestamp: "2026-01-02",
      parentId: "change",
      summary: "result",
      sensitive: true,
    } as never,
  ],
);
assert.deepEqual(
  linked.map((record) => record.source),
  ["openspec", "ouroboros"],
);
assert.equal(redactHistory(linked)[1]?.summary, "[redacted]");
