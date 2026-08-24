import assert from "node:assert/strict";
import { approveExecution, approvePlan, canStartRun, rejectPlan } from "./confirmation.ts";

const initial = { plan: "pending" as const, execution: "pending" as const };
const planned = approvePlan(initial);
assert.equal(canStartRun(planned), false);
assert.deepEqual(approveExecution(planned, false), { plan: "approved", execution: "unavailable" });
assert.equal(canStartRun(approveExecution(planned, true)), true);
assert.deepEqual(rejectPlan(planned), { plan: "rejected", execution: "rejected" });
