import assert from "node:assert/strict";
import { availableRunActions, runSummary } from "./run-console.ts";

const running = { id: "run-1", status: "running" as const, stage: "running" as const, lastEventAt: "2026-08-24T00:00:00Z" };
assert.deepEqual(availableRunActions(running), ["refresh", "inspect", "cancel"]);
assert.deepEqual(availableRunActions({ id: "run-1", status: "stale" }), ["refresh", "inspect", "clear"]);
assert.deepEqual(availableRunActions({ id: "run-1", status: "failed", stage: "failed" }), ["refresh", "inspect", "resume", "clear"]);
assert.match(runSummary(running), /run-1 · running · running/);
