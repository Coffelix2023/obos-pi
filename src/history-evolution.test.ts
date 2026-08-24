import assert from "node:assert/strict";
import { UnsupportedHistoryAdapter } from "./history.ts";
import { redactHistory } from "./history-view.ts";
import { requireEvolution } from "./evolve.ts";

assert.deepEqual(await new UnsupportedHistoryAdapter().list(), []);
const safe = redactHistory([{ id: "run", kind: "run", timestamp: "2026-01-01", source: "ouroboros", summary: "token", sensitive: true }]);
assert.equal(safe[0]?.summary, "[redacted]");
assert.throws(() => requireEvolution({ available: false, reason: "unsupported" }, true), /unsupported/);
