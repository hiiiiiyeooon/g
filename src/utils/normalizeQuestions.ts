import type { Passage, Question } from '@/types';

/** Safely normalize passages that may use either a `questions[]` array or legacy single-question fields. */
export function normalizeQuestions(p: Passage): Question[] {
  const arr = (p as { questions?: Question[] }).questions;
  if (Array.isArray(arr) && arr.length > 0) {
    return arr.map((q) => ({
      text: q?.text ?? '',
      options: Array.isArray(q?.options) ? q.options : [],
      answerIndex: typeof q?.answerIndex === 'number' ? q.answerIndex : 0,
      hint1: q?.hint1 ?? '',
      hint2: q?.hint2 ?? '',
      kind: q?.kind ?? '이해',
    }));
  }
  const legacy = p as unknown as {
    question?: string;
    options?: string[];
    answerIndex?: number;
    hint1?: string;
    hint2?: string;
  };
  if (legacy.question && Array.isArray(legacy.options) && legacy.options.length > 0) {
    return [
      {
        text: legacy.question,
        options: legacy.options,
        answerIndex: typeof legacy.answerIndex === 'number' ? legacy.answerIndex : 0,
        hint1: legacy.hint1 ?? '',
        hint2: legacy.hint2 ?? '',
        kind: '이해',
      },
    ];
  }
  return [];
}
