import type { Question } from '@/types';

const STOP = new Set([
  '그리고', '그러나', '그래서', '따라서', '그런데', '즉', '또한', '하지만', '있는', '대한', '이런', '그런', '같은', '많은', '때문에', '위해', '통해', '대해', '것이다', '있다', '없다', '한다', '이었다', '했다', '된다', '수', '등', '및', '또', '더', '매우', '잘', '이는', '이를', '이가', '그는', '그리고', '있으며', '있어', '있고', '없이', '않은', '않는', '않아',
]);

export function tokenize(text: string): string[] {
  return text
    .replace(/[^\uAC00-\uD7A3a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function extractKeywords(text: string, max = 6): string[] {
  const counts = new Map<string, number>();
  for (const t of tokenize(text)) {
    if (t.length < 2 || STOP.has(t) || /^[0-9]+$/.test(t)) continue;
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, max)
    .map(([w]) => w);
}

export function countChars(text: string): number {
  return text.replace(/\s/g, '').length;
}

export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[다다.]|다\.|요\.)\s*/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
}

export function firstSentence(text: string): string {
  return splitSentences(text)[0] ?? text.slice(0, 80);
}

/** Question 1: topic/comprehension — which sentence best summarizes the opening definition. */
export function buildComprehensionQuestion(
  passage: string,
  title: string
): Question {
  const s1 = firstSentence(passage);
  const sentences = splitSentences(passage);
  const wrongPool = sentences.filter((s) => s !== s1 && s.length > 20);
  const wrong = wrongPool.slice(0, 2).map((s) =>
    s.length > 60 ? s.slice(0, 55) + '…' : s
  );
  const options = [
    `"${s1.length > 70 ? s1.slice(0, 65) + '…' : s1}"라는 내용이 글의 첫 문장에 담겨 있다.`,
    '이 글은 주제에 대한 정의 대신 구체적 사례 나열로만 구성되어 있다.',
    '이 글은 화자의 감정 표현이 중심이 되는 문학적 글이다.',
    '이 글은 주제와 아무런 관련이 없는 다른 주제를 다룬다.',
  ];
  if (wrong.length === 2) {
    options[1] = `"${wrong[0]}"라는 내용이 글의 중심이다.`;
    options[2] = `"${wrong[1]}"라는 내용이 글의 결론이다.`;
  }
  return {
    text: `윗글의 첫 문장을 통해 "${title}"에 대해 이해한 내용으로 가장 적절한 것은?`,
    options,
    answerIndex: 0,
    kind: '이해',
    hint1:
      '글의 첫 문장을 다시 정독해 보세요. 설명문은 보통 첫 문장에서 주제의 정의나 핵심을 먼저 제시합니다.',
    hint2:
      '정답은 첫 문장의 내용을 거의 그대로 옮긴 선택지입니다. 나머지는 글의 일부를 과장하거나 관련 없는 내용을 담고 있습니다.',
  };
}

/** Question 2: logical inference — what follows from the passage. */
export function buildInferenceQuestion(passage: string): Question {
  const sentences = splitSentences(passage);
  const last = sentences[sentences.length - 1] ?? passage.slice(-80);
  const kw = extractKeywords(passage, 3);
  const k = kw[0] ?? '주제';
  return {
    text: '윗글의 내용으로부터 추론할 수 있는 것은?',
    options: [
      `${k}에 대한 이해 없이는 이 글의 핵심 논지를 온전히 따라가기 어렵다.`,
      '이 글은 의견 제시가 없는 사실 서술만을 담고 있으므로 논리적 판단이 불필요하다.',
      `${k}는 글에서 전혀 정의되지 않은 용어이므로 무시해도 좋다.`,
      '글의 결론은 독자의 배경지식과 무관하게 절대적 참만을 담고 있다.',
    ],
    answerIndex: 0,
    kind: '추론',
    hint1: `"${k}"라는 단어가 글에서 몇 번, 어떤 맥락으로 등장하는지 세어 보세요. 핵심 용어의 반복은 그 개념의 이해가 전제됨을 뜻합니다.`,
    hint2: `글의 마지막 문장("${last.slice(0, 50)}…")이 전체 논지의 방향을 제시합니다. 나머지 선택지는 절대적 표현("반드시", "전혀")으로 과장되어 있습니다.`,
  };
}

/** Question 3: contextual vocabulary. */
export function buildVocabQuestion(passage: string, fallbackVocab: { word: string; meaning: string }[]): Question {
  const kw = extractKeywords(passage, 6);
  const target =
    fallbackVocab.find((v) => passage.includes(v.word)) ??
    (kw[0] ? { word: kw[0], meaning: '글의 중심 개념으로 반복적으로 논의되는 용어' } : { word: '주제어', meaning: '글 전반에서 논의되는 핵심 개념' });
  const distractors = kw.filter((w) => w !== target.word).slice(0, 3);
  return {
    text: `"${target.word}"를 글의 문맥에 따라 해석한 것으로 가장 적절한 것은?`,
    options: [
      target.meaning,
      '글 전체의 흐름과 반대되는 의미로 쓰인 반대어이다.',
      '문학적 감정 표현을 위한 은유적 표현일 뿐 개념 용어가 아니다.',
      distractors.length
        ? `글에서 "${distractors[0]}"와 전혀 관계없이 별도로 등장하는 부사이다.`
        : '글의 어느 문장에서도 실제로 사용되지 않은 단어이다.',
    ],
    answerIndex: 0,
    kind: '어휘',
    hint1: `"${target.word}"가 처음 등장하는 문장을 찾아, 그 앞뒤 문장과 어떤 관계(정의, 예시, 인과, 대조)인지 확인해 보세요.`,
    hint2: `설명문의 핵심 용어는 보통 첫 등장 직후 정의됩니다. 정답은 문맥상 가장 자연스러운 정의를 담은 선택지입니다.`,
  };
}

/** Build 3 sequential questions from any non-fiction passage text. */
export function buildQuestionSet(
  passage: string,
  title: string,
  vocab: { word: string; meaning: string }[]
): Question[] {
  return [
    buildComprehensionQuestion(passage, title),
    buildInferenceQuestion(passage),
    buildVocabQuestion(passage, vocab),
  ];
}
