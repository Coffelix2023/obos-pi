import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { applyOpenSpecBootstrap, planOpenSpecBootstrap } from "./openspec-bootstrap.ts";

const cwd = await mkdtemp(join(tmpdir(), "obos-pi-bootstrap-"));
const plan = await planOpenSpecBootstrap(cwd);
assert.deepEqual(plan.files.map((file) => file.action), ["create", "create"]);
assert.equal(await readFile(join(cwd, ".openspec.yaml")).catch(() => "missing"), "missing");

const created = await applyOpenSpecBootstrap(plan);
assert.equal(created.length, 2);
const secondPlan = await planOpenSpecBootstrap(cwd);
assert.deepEqual(secondPlan.files.map((file) => file.action), ["unchanged", "unchanged"]);

const controller = new AbortController();
controller.abort();
await assert.rejects(() => applyOpenSpecBootstrap(secondPlan, controller.signal), { name: "AbortError" });
