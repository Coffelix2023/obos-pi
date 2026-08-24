import assert from "node:assert/strict";
import { renderChangePreview } from "./preview.ts";

const preview = renderChangePreview({
  goal: "Ship Obos",
  scope: ["Pi"],
  constraints: ["No secrets"],
  acceptanceCriteria: ["Status is visible"],
  implementationPlan: ["Add extension"],
  evolutionPolicy: ["Review failures"],
});

assert.equal(preview.openSpecFiles.length, 4);
assert.match(preview.seedSummary, /1 acceptance criteria/);
assert.deepEqual(preview.warnings, [
  "evolutionPolicy is not represented in OpenSpec artifacts",
]);
