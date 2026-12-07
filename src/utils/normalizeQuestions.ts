import type { Passage, Question } from '@/types';

/**
 * Deterministically rotate the options of one question so the correct answer's
 * position is fixed by question order (0→0, 1→1, 2→2, 3→3, then repeats),
 * spreading correct answers evenly across 1–4 instead of clustering on 1.
 */
function rotateOptions(q: Question, position: number): Question {
  const n = q.options.length;
  if (n < 2) return q;
  const shift = position % n;
  const options = q.options.map((_, i) => q.options[(i + shift) % n]);
  const answerIndex = (q.answerIndex - shift + n) % n;
  return { ...q, options, answerIndex };
}

/** Safely normalize passages that may use either a `questions[]` array or legacy single-question fields. */
export function normalizeQuestions(p: Passage): Question[] {
  const arr = (p as { questions?: Question[] }).questions;
  if (Array.isArray(arr) && arr.length > 0) {
    return arr.map((q, i) =>
      rotateOptions(
        {
          text: q?.text ?? '',
          options: Array.isArray(q?.options) ? q.options : [],
          answerIndex: typeof q?.answerIndex === 'number' ? q.answerIndex : 0,
          hint1: q?.hint1 ?? '',
          hint2: q?.hint2 ?? '',
          kind: q?.kind ?? '이해',
        },
        i
      )
    );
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
      rotateOptions(
        {
          text: legacy.question,
          options: legacy.options,
          answerIndex: typeof legacy.answerIndex === 'number' ? legacy.answerIndex : 0,
          hint1: legacy.hint1 ?? '',
          hint2: legacy.hint2 ?? '',
          kind: '이해',
        },
        0
      ),
    ];
  }
  return [];
}
