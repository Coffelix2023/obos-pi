import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { detectProject } from "./bootstrap.ts";

const cwd = await mkdtemp(join(tmpdir(), "obos-pi-"));
await mkdir(join(cwd, "openspec", "changes"), { recursive: true });
await writeFile(join(cwd, "AGENTS.md"), "project rules");
await writeFile(join(cwd, "CLAUDE.md"), "additional rules");
await writeFile(join(cwd, ".openspec.yaml"), "schema: spec-driven\n");

const report = await detectProject(cwd);
assert.equal(report.openSpec.initialized, true);
assert.deepEqual(report.projectRules, ["AGENTS.md", "CLAUDE.md"]);
assert.equal(report.openSpec.configPath, join(cwd, ".openspec.yaml"));
assert.equal(report.ouroboros.available, false);
