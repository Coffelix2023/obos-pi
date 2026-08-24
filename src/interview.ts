import type { UnifiedChangeModel } from "./contracts.ts";

export type InterviewField = keyof UnifiedChangeModel;

export interface InterviewQuestion {
  field: InterviewField;
  prompt: string;
  required: boolean;
}

const QUESTIONS: Array<InterviewQuestion> = [
  { field: "goal", prompt: "What is the primary goal?", required: true },
  { field: "scope", prompt: "What is in scope?", required: true },
  {
    field: "constraints",
    prompt: "What constraints must be preserved?",
    required: false,
  },
  {
    field: "acceptanceCriteria",
    prompt: "How will we know this is complete?",
    required: true,
  },
  {
    field: "implementationPlan",
    prompt: "What implementation steps are expected?",
    required: true,
  },
  {
    field: "executionPolicy",
    prompt: "Are there execution or safety policies?",
    required: false,
  },
  {
    field: "evolutionPolicy",
    prompt: "Should failed runs produce an evolution plan?",
    required: false,
  },
];

export function missingInterviewQuestions(
  partial: Partial<UnifiedChangeModel>,
): InterviewQuestion[] {
  return QUESTIONS.filter(({ field, required }) => {
    const value = partial[field];
    if (value === undefined || value === "") return required;
    if (Array.isArray(value)) return required && value.length === 0;
    return false;
  });
}

export function mergeInterviewAnswer(
  partial: Partial<UnifiedChangeModel>,
  field: InterviewField,
  answer: string | string[],
): Partial<UnifiedChangeModel> {
  return {
    ...partial,
    [field]: Array.isArray(answer) ? answer : answer.trim(),
  };
}
