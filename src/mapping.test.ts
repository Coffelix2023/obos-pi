import { strict as assert } from "node:assert";
import { mapChangeModel } from "./mapping.ts";

const preview = mapChangeModel({
  goal: "Add a durable memory workflow",
  scope: ["Pi extension", "OpenSpec integration"],
  constraints: ["Do not store secrets"],
  acceptanceCriteria: ["Existing sessions remain usable"],
  implementationPlan: ["Add adapter", "Add status bar"],
  evolutionPolicy: ["Review failed runs"],
});

assert.equal(preview.openSpec.proposal.why, "Add a durable memory workflow");
assert.deepEqual(preview.seed.acceptanceCriteria, [
  "Existing sessions remain usable",
]);
assert.deepEqual(preview.unmapped, ["evolutionPolicy"]);
