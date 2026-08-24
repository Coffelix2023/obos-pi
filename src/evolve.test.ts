import assert from "node:assert/strict";
import { canEvolve, requireEvolution } from "./evolve.ts";

assert.equal(canEvolve({ available: false }), false);
assert.equal(canEvolve({ available: true }), true);
assert.throws(() => requireEvolution({ available: false, reason: "No evolve API" }, true), /No evolve API/);
assert.throws(() => requireEvolution({ available: true }, false), /explicit confirmation/);
assert.doesNotThrow(() => requireEvolution({ available: true }, true));
