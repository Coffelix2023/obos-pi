import assert from "node:assert/strict";
import { chmod, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PiRuntimeAdapter } from "./pi-runtime.ts";

const dir = await mkdtemp(join(tmpdir(), "obos-pi-runtime-"));
const fakePi = join(dir, "pi");
await writeFile(fakePi, '#!/bin/sh\nprintf \'{"type":"session","session":"s1"}\\n\'\nprintf \'{"type":"message_update","assistantMessageEvent":{"delta":"hello"}}\\n\'\nprintf \'{"type":"agent_end"}\\n\'\n');
await chmod(fakePi, 0o755);

const events = [];
for await (const event of new PiRuntimeAdapter({ executable: fakePi }).run({ id: "seed-1", path: "seed.yaml", status: "ready" })) events.push(event);
assert.equal(events[0].type, "session");
assert.equal(events[1].message, "hello");
assert.equal(events.at(-1)?.type, "terminal");
