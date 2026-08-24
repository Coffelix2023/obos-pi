import assert from "node:assert/strict";
import { mergeInterviewAnswer, missingInterviewQuestions } from "./interview.ts";

const questions = missingInterviewQuestions({ goal: "Existing goal" });
assert.equal(questions.some((question) => question.field === "goal"), false);
assert.equal(questions.some((question) => question.field === "acceptanceCriteria"), true);

const merged = mergeInterviewAnswer({}, "goal", "  Add a workflow  ");
assert.equal(merged.goal, "Add a workflow");
