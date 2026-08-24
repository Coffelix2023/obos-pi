import assert from "node:assert/strict";
import { chmod, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PiRuntimeAdapter } from "./pi-runtime.ts";

async function fakePi(script: string): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), "obos-pi-runtime-error-"));
  const path = join(dir, "pi");
  await writeFile(path, script);
  await chmod(path, 0o755);
  return path;
}

const failing = await fakePi("#!/bin/sh\necho secret-token >&2\nexit 2\n");
const failureEvents = [];
for await (const event of new PiRuntimeAdapter({ executable: failing }).run({
  id: "seed-fail",
  path: "seed.yaml",
  status: "ready",
}))
  failureEvents.push(event);
assert.equal(failureEvents.at(-1)?.diagnostic?.code, "PI_EXIT");
assert.equal(
  failureEvents.some((event) => event.message?.includes("secret-token")),
  false,
);

const controller = new AbortController();
const slow = await fakePi("#!/bin/sh\nsleep 2\n");
const iterator = new PiRuntimeAdapter({ executable: slow }).run(
  { id: "seed-cancel", path: "seed.yaml", status: "ready" },
  { signal: controller.signal },
);
controller.abort();
const cancelled = [];
for await (const event of iterator) cancelled.push(event);
assert.equal(cancelled.at(-1)?.diagnostic?.code, "CANCELLED");
