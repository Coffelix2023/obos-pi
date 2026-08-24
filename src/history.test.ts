import assert from "node:assert/strict";
import { UnsupportedHistoryAdapter } from "./history.ts";

const history = new UnsupportedHistoryAdapter();
assert.deepEqual(await history.list(), []);
assert.equal(await history.get("missing"), undefined);
