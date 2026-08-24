import assert from "node:assert/strict";
import { evaluationReady, evaluationSummary } from "./evaluation.ts";

const results = [
  { gate: "mechanical" as const, state: "pass" as const },
  { gate: "semantic" as const, state: "pending" as const },
  { gate: "consensus" as const, state: "unavailable" as const },
];

assert.equal(evaluationReady(results), false);
assert.equal(
  evaluationSummary(results),
  "mechanical: pass · semantic: pending · consensus: unavailable",
);
assert.equal(
  evaluationReady(
    results.map((result) => ({ ...result, state: "pass" as const })),
  ),
  true,
);
