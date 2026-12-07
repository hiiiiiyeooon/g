import type { Passage, Profile, PurposeId, Question, ReadingLevel, SchoolLevel, SubjectCategory } from '@/types';
import { getPurpose } from '@/types';
import { WIKI_TOPICS } from '@/data/wikiTopics';
import { countChars, splitSentences } from '@/data/questionBuilder';

const WIKI_API = 'https://ko.wikipedia.org/w/api.php';
const OPENALEX_API = 'https://api.openalex.org/works';

export type AcademicDifficulty = ReadingLevel;

/** Advanced track = 고등학생(고1~고3) or 대학생/일반인, combined with 실전/심화 level. */
export function isAdvancedTrack(profile: Profile, difficulty: ReadingLevel): boolean {
  const advancedGrade = profile.level === '고등학생' || profile.level === '대학생 / 일반인';
  const advancedLevel = difficulty === '실전 독해' || difficulty === '심화 비판적 읽기';
  return advancedGrade && advancedLevel;
}

interface Calib {
  minChars: number;
  maxChars: number;
  csat: boolean;
  hintPrefix: string;
  marker: boolean;
}

/**
 * 3-axis calibration: grade × level × purpose.
 * Purpose shapes question style (csat) or analysis framing (insight/media);
 * grade × level shape length and structural guidance (marker paragraphs).
 */
export function calibrate(profile: Profile, difficulty: ReadingLevel): Calib {
  const advanced = isAdvancedTrack(profile, difficulty);
  if (advanced) {
    return {
      minChars: 800,
      maxChars: 1000,
      csat: true,
      hintPrefix:
        difficulty === '심화 비판적 읽기'
          ? '수능 심화 관점에서'
          : '수능형 논리 전개를 따라가며',
      marker: true,
    };
  }
  if (profile.level === '중학생') {
    return {
      minChars: 500,
      maxChars: 650,
      csat: false,
      hintPrefix: '중학교 수준의 개념 정리로',
      marker: true,
    };
  }
  return {
    minChars: 550,
    maxChars: 700,
    csat: false,
    hintPrefix: '개념 중심으로',
    marker: false,
  };
}

/** Purpose → topic-domain preference order for generation. */
export function purposeCategories(purpose: PurposeId): SubjectCategory[] {
  return getPurpose(purpose).categories;
}

/** Purpose → label shown as the passage's subject badge. */
export function purposeSubjectLabel(purpose: PurposeId, csat: boolean): string {
  switch (purpose) {
    case 'media':
      return '미디어 팩트체크';
    case 'insight':
      return '시사·사회 심층 분석';
    case 'csat':
      return csat ? '학술·수능형' : '수능형 개념 훈련';
  }
}

async function fetchJson(url: string): Promise<unknown | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function fetchWikiExtract(title: string): Promise<{ title: string; extract: string } | null> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    prop: 'extracts',
    explaintext: 'true',
    redirects: '1',
    titles: title,
  });
  const data = (await fetchJson(`${WIKI_API}?${params.toString()}`)) as {
    query?: { pages?: Record<string, { title?: string; extract?: string; missing?: boolean }> };
  } | null;
  const page = data?.query?.pages ? Object.values(data.query.pages)[0] : undefined;
  if (!page || page.missing || !page.extract) return null;
  return { title: page.title ?? title, extract: page.extract };
}

/** OpenAlex: find an academic work related to the topic and rebuild its inverted-index abstract. */
async function fetchOpenAlexAbstract(topic: string): Promise<{ workTitle: string; abstract: string } | null> {
  const url = `${OPENALEX_API}?search=${encodeURIComponent(topic)}&filter=has_abstract:true&per-page=1&sort=relevance_score:desc`;
  const data = (await fetchJson(url)) as {
    results?: { title?: string; abstract_inverted_index?: Record<string, number[]> }[];
  } | null;
  const work = data?.results?.[0];
  if (!work?.abstract_inverted_index) return null;
  const positions: { pos: number; word: string }[] = [];
  for (const [word, idxs] of Object.entries(work.abstract_inverted_index)) {
    for (const pos of idxs) positions.push({ pos, word });
  }
  positions.sort((a, b) => a.pos - b.pos);
  const abstract = positions.map((p) => p.word).join(' ');
  if (abstract.length < 80) return null;
  return { workTitle: work.title ?? topic, abstract };
}

function cleanTitle(title: string): string {
  return title.replace(/\s*[（(][^)）]*[)）]\s*$/, '').trim();
}

function usableParagraphs(extract: string): string[] {
  return extract
    .split('\n')
    .map((p) => p.trim())
    .filter(
      (p) =>
        p.length > 100 &&
        !p.startsWith('|') && !p.startsWith('*') && !p.startsWith('==') && !p.startsWith('-') &&
        !/참고 문헌|외부 링크|각주|같이 보기|분류:|동음이의|다른 뜻/.test(p)
    );
}

/** Media-literacy body: 사실 vs. 의견 구분 + 편향·논리 오류 팩트체크 프레임. */
function composeMediaBody(sentences: string[], topic: string): string {
  const core = sentences.slice(0, 7).join(' ');
  const tail = sentences.slice(-3).join(' ') || core;
  return `사례 소개: 어느 날 인터넷에 "${topic}"에 관한 짧은 영상이 퍼졌다. 영상 속 주장은 겉보기에 그럴듯했지만, 사실 여부는 확인되지 않았다. ${core}

사실과 의견 구분: 사실은 검증 가능한 진술이고, 의견은 사람의 판단이 들어간 진술이다. 예컨대 "${topic}에 대한 해석은 다를 수 있다"는 의견이지만, "${topic}이 실제로 존재한다"는 사실 확인이 선행되어야 한다.

논리적 오류·편향 분석: 이 영상은 극적인 사례 하나로 일반화하는 "확증편향"과 "넘어가는 논리(성급한 일반화)"를 보인다. 반대 입장의 자료는 인용하지 않았다.

팩트체크 및 시사점: 그러나 ${tail} 팩트체크 결과, 출처가 분명한 자료와 그렇지 않은 자료를 구분하는 것이 무엇보다 중요하다는 시사점을 얻는다.`;
}

/** 사회·경제 현상 심층 분석 body: 현상 제시 → 원인 분석 → 쟁점과 시사점. */
function composeInsightBody(sentences: string[], topic: string): string {
  const core = sentences.slice(0, 8).join(' ');
  const mid = sentences.slice(4, 10).join(' ') || core;
  const tail = sentences.slice(-3).join(' ') || core;
  return `현상 제시: 최근 사회에서 "${topic}"은 뉴스와 일상 대화에서 자주 등장하는 쟁점이 되었다. ${core}

원인 및 배경 분석: 이러한 현상이 나타난 데에는 경제적·제도적 배경이 있다. ${mid}

쟁점 및 시사점: ${tail} 결국 "${topic}"을 둘러싼 찬반 논거를 정확히 파악하고, 자료에 기반해 판단하는 습관이 필요하다는 시사점을 얻는다.`;
}

/** Arrange sentences into a CSAT-style argument: 배경·문제 제기 → 상반된 관점 → 한계·시사점. */
function composeCsatBody(sentences: string[], topic: string, academic: { workTitle: string; abstract: string } | null): string {
  const pick = (from: number, to: number, n: number) => sentences.slice(from, to).slice(0, n);
  const bg = pick(0, Math.min(6, sentences.length), 3).join(' ');
  const mid = sentences.slice(3, Math.max(9, Math.min(14, sentences.length)));
  const half = Math.max(1, Math.floor(mid.length / 2));
  const viewA = mid.slice(0, half).slice(0, 3).join(' ');
  const viewB = mid.slice(half).slice(0, 3).join(' ') || viewA;
  const tail = sentences.slice(-3).join(' ');

  const open = `"${topic}"에 대한 논의는 오랜 탐구의 대상이었다. `;
  const p1 = `연구 배경과 문제 제기: ${open}${bg || topic + '은 여러 학문 분야에서 주목해 온 개념이다.'}`;
  const p2 = `상반된 학술적 관점: 한편에서는 ${viewA || bg}라는 관점이 제기된다. 그러나 다른 관점에서는 ${viewB || bg}라고 본다.`;
  const p3 = academic
    ? `실증적 접근: 실제로 "${academic.workTitle}"라는 학술 논의에서도 ${academic.abstract.slice(0, 180)}…라는 분석이 제시된다.`
    : `실증적 접근: 실제 사례와 자료 분석에서도 ${tail}`;
  const p4 = `실증적 한계 및 시사점: 그러나 ${tail || bg} 이러한 점에서 논의는 여전히 열려 있으며, 다면적 검토가 필요하다는 시사점을 얻는다.`;
  return [p1, p2, p3, p4].join('\n\n');
}

/** Simpler conceptual body with guided logical markers. */
function composeSimpleBody(sentences: string[], topic: string): string {
  const core = sentences.slice(0, 8).join(' ');
  return `먼저, "${topic}"이 무엇인지부터 살펴보자. ${core}\n\n다음으로, 이 개념이 왜 중요한지 생각해 볼 수 있다. ${sentences.slice(8, 11).join(' ') || core}\n\n정리하면, ${topic}은 여러 상황에서 중요한 개념으로 쓰이며, 개념을 정확히 이해하면 관련 글을 읽는 데 큰 도움이 된다.`;
}

function buildVocab(body: string, topic: string): { word: string; meaning: string }[] {
  const sentences = splitSentences(body.replace(/\n+/g, ' '));
  const def = sentences.find((s) => s.includes(topic) && /(란|이라|는|은)/.test(s.slice(0, 60)));
  const out = [
    {
      word: topic,
      meaning: def ? (def.length > 90 ? def.slice(0, 85) + '…' : def) : '본문의 중심 개념으로, 글 전반에서 정의·논의된다.',
    },
  ];
  const matches = body.match(/[가-힣]{3,8}(?:론|법|체계|현상|효과|원리|기술|정책|제도|원칙|관점|피드백)/g) ?? [];
  const seen = new Set([topic]);
  for (const w of matches) {
    if (seen.has(w)) continue;
    seen.add(w);
    out.push({ word: w, meaning: '본문의 논지 전개에 쓰인 핵심 용어로, 문맥 속에서 의미가 설명된다.' });
    if (out.length >= 3) break;
  }
  return out;
}

/** Media-literacy questions: 사실 vs. 의견, 논리 오류, 팩트체크 판단. */
function mediaQuestions(
  body: string,
  topic: string,
  calib: Calib,
  vocab: { word: string; meaning: string }[]
): Question[] {
  const hp = calib.hintPrefix;
  const v = vocab[0] ?? { word: topic, meaning: '본문의 중심 개념' };
  return [
    {
      text: '윗글의 내용과 일치하는 것은?',
      options: [
        '영상 속 주장은 겉보기에 그럴듯했지만 사실 여부는 확인되지 않았다.',
        '영상 속 주장은 전문가가 모두 검증한 사실이다.',
        '영상은 반대 입장의 자료를 충분히 인용했다.',
        '영상의 주장은 별도 확인 없이 사실로 받아들여야 한다.',
      ],
      answerIndex: 0,
      kind: '이해',
      hint1: `${hp} "사례 소개" 문단에서 주장이 "확인되지 않았다"는 표현에 주목하세요.`,
      hint2: '정답은 "겉보기에 그럴듯했지만 사실 여부는 확인되지 않았다"는 문장을 그대로 옮긴 것입니다.',
    },
    {
      text: '윗글의 "논리적 오류·편향 분석" 부분에 근거할 때, 영상이 보인 논리적 오류로 가장 적절한 것은?',
      options: [
        '극적인 사례 하나로 일반화하고 반대 자료를 인용하지 않은 성급한 일반화',
        '모든 자료의 출처를 밝히는 성실한 인용 태도',
        '반대 입장 자료를 먼저 찾아 비교한 균형적 판단',
        '사실과 의견을 엄격히 구분한 담백한 보도',
      ],
      answerIndex: 0,
      kind: '논리',
      hint1: `${hp} 본문이 비판하는 태도인지, 칭찬하는 태도인지 먼저 구분해 보세요.`,
      hint2: '본문은 이 영상의 오류를 "확증편향"과 "성급한 일반화"로 지적합니다. 비판받는 쪽이 정답입니다.',
    },
    {
      text: `문맥상 "${v.word}"의 의미로 가장 적절한 것은?`,
      options: [v.meaning, '글에서 전혀 다루지 않은 무관한 개념이다.', '오직 감정 표현에 쓰이는 감탄사이다.', '글의 결론을 부정하는 반대어이다.'],
      answerIndex: 0,
      kind: '어휘',
      hint1: `${hp} "${v.word}"가 등장하는 문장 앞뒤를 읽고 문맥상 자연스러운 뜻을 고르세요.`,
      hint2: '정답은 본문의 설명 문장을 옮긴 것입니다.',
    },
  ];
}

function csatQuestions(
  body: string,
  topic: string,
  calib: Calib,
  vocab: { word: string; meaning: string }[]
): Question[] {
  const flat = splitSentences(body.replace(/\n+/g, ' '));
  const key = flat.find((s) => s.includes(topic)) ?? flat[0] ?? body.slice(0, 80);
  const tail = flat[flat.length - 1] ?? '';
  const hp = calib.hintPrefix;

  const q1: Question = {
    text: '위 지문의 논지 전개 방식과 핵심 추론으로 가장 적절한 것은?',
    options: [
      `핵심 쟁점을 제기한 뒤 서로 다른 관점을 대비하고, 실증적 한계를 인정하며 열린 결론에 도달한다.`,
      '문제 제기 없이 해결책만을 나열하며, 반대 관점을 전혀 다루지 않는다.',
      '핵심 개념을 정의한 뒤 오직 한 관점만을 절대적 사실로 단정한다.',
      '주제와 무관한 사례만을 이어 붙여 논지를 전개한다.',
    ],
    answerIndex: 0,
    kind: '논리',
    hint1: `${hp} 각 문단의 첫 문장("연구 배경과 문제 제기:", "상반된 학술적 관점:", "실증적 한계 및 시사점:")에 주목하세요. 글의 구조가 그대로 드러납니다.`,
    hint2: `글의 마지막 문장("${tail.slice(0, 45)}…")이 "논의가 열려 있다"고 마무리하는지 확인하세요. 절대적 단정을 하는 선택지는 정답이 아닙니다.`,
  };

  const q2: Question = {
    text: '<보기>\n어떤 학생이 위 글의 원리를 일상의 사례에 적용하려 한다. 적용한 사례로 가장 적절한 것은?\n(가) 핵심 개념을 먼저 정확히 정의한 뒤 판단에 활용한다.\n(나) 결론부터 정해 두고 자신에게 유리한 근거만 모은다.\n(다) 반대 관점의 자료는 아예 찾아보지 않는다.',
    options: [
      '(가) — 글 역시 개념 제시에서 출발해 대비 관점과 한계 검토로 판단을 정교화한다.',
      '(나) — 글도 결론을 먼저 내놓고 근거를 뒤집어 씌우는 방식을 택한다.',
      '(다) — 글은 반대 관점을 다루지 않으므로 (다)와 같은 태도가 옳다.',
      '(나)와 (다) — 글의 결론이 절대적이므로 두 태도 모두 정당하다.',
    ],
    answerIndex: 0,
    kind: '보기',
    hint1: `${hp} <보기> (나)와 (다)는 "확증편향"적 태도입니다. 위 글은 상반된 관점을 모두 소개하며 균형 있게 판단합니다.`,
    hint2: `(가)는 글의 전개 구조(개념 제시 → 관점 대비 → 한계 검토)와 정확히 일치합니다. 나머지는 글이 비판하는 태도입니다.`,
  };

  const v = vocab[0] ?? { word: topic, meaning: '본문의 중심 개념' };
  const q3: Question = {
    text: `윗글의 문맥으로 볼 때, "${v.word}"를 이해한 것으로 가장 적절한 것은?`,
    options: [
      v.meaning,
      '글에서 한 번도 정의되지 않은 채 장식적으로만 쓰인 단어이다.',
      '본문의 결론과 정반대되는 의미로 사용된 반대어이다.',
      '오직 감정 표현을 위한 은유일 뿐 개념적 의미를 갖지 않는다.',
    ],
    answerIndex: 0,
    kind: '어휘',
    hint1: `${hp} "${v.word}"가 처음 등장하는 문장을 찾아 그 앞뒤 문장과의 관계(정의·예시·인과·대조)를 확인하세요.`,
    hint2: `정답은 본문 첫 문단의 정의 문장을 옮긴 것입니다. "${key.slice(0, 45)}…"라는 문장과 비교해 보세요.`,
  };

  return [q1, q2, q3];
}

function simpleQuestions(
  body: string,
  topic: string,
  calib: Calib,
  vocab: { word: string; meaning: string }[]
): Question[] {
  const flat = splitSentences(body.replace(/\n+/g, ' '));
  const first = flat[0] ?? '';
  const hp = calib.hintPrefix;
  const v = vocab[0] ?? { word: topic, meaning: '본문의 중심 개념' };

  return [
    {
      text: `윗글에서 "${topic}"에 대해 이해한 내용으로 가장 적절한 것은?`,
      options: [
        `이 글은 "${topic}"이 무엇인지 정의하고, 왜 중요한지 순서대로 설명한다.`,
        '이 글은 주제와 관련 없는 다른 개념만을 설명한다.',
        '이 글은 화자의 슬픈 감정을 노래하는 시이다.',
        `이 글은 "${topic}"를 전혀 정의하지 않고 사례만 나열한다.`,
      ],
      answerIndex: 0,
      kind: '이해',
      hint1: `${hp} 첫 문장("${first.slice(0, 40)}…")을 다시 읽어 보세요. 설명문은 처음에 정의를 제시합니다.`,
      hint2: '정답은 "정의 → 중요성 → 정리"의 순서를 말하는 선택지입니다.',
    },
    {
      text: '윗글의 내용으로부터 알 수 있는 것은?',
      options: [
        `${topic}을 정확히 이해하면 관련 글을 읽는 데 도움이 된다.`,
        `${topic}은 배워도 실생활에 쓸모가 없다.`,
        '개념을 이해하지 못해도 글 읽기에는 아무 차이가 없다.',
        '이 글의 결론은 아직 아무도 검증하지 못했다.',
      ],
      answerIndex: 0,
      kind: '추론',
      hint1: `${hp} 마지막 문단("정리하면, …")에 주목하세요. 글쓴이의 결론이 거기에 담겨 있습니다.`,
      hint2: '"쓸모없다", "차이가 없다" 같은 선택지는 글의 내용과 정반대입니다.',
    },
    {
      text: `문맥상 "${v.word}"의 뜻으로 가장 적절한 것은?`,
      options: [v.meaning, '글과 반대되는 의미의 반대어이다.', '감정 표현을 위한 감탄사이다.', '글에 실제로 없는 외래어이다.'],
      answerIndex: 0,
      kind: '어휘',
      hint1: `${hp} "${v.word}"가 포함된 문장을 소리 내어 읽고, 문맥상 자연스러운 뜻을 골라 보세요.`,
      hint2: '정답은 본문의 정의 문장을 그대로 옮긴 것입니다.',
    },
  ];
}

export interface AcademicGenerateResult {
  passage: Passage | null;
  error?: 'network' | 'unsuitable';
}

/**
 * Generate a 3-axis (grade × level × purpose) calibrated academic passage.
 * Purpose drives body composition + question style; grade × level drive length/structure.
 */
export async function generateAcademicPassage(
  profile: Profile,
  difficulty: ReadingLevel,
  usedTitles: string[],
  preferredCategory?: SubjectCategory | '전체'
): Promise<AcademicGenerateResult> {
  const calib = calibrate(profile, difficulty);
  const used = new Set(usedTitles);

  let pool = WIKI_TOPICS.filter((t) => !used.has(t.title));
  if (preferredCategory && preferredCategory !== '전체') {
    const cat = pool.filter((t) => t.category === preferredCategory);
    if (cat.length) pool = cat;
  }
  // Purpose-first ordering: prefer the purpose's own domains, fall back gracefully.
  const purposeCats = purposeCategories(profile.purpose);
  const byPurpose = pool.filter((t) => purposeCats.includes(t.category));
  if (byPurpose.length) pool = byPurpose;
  if (!pool.length) pool = WIKI_TOPICS;
  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 4);

  for (const topic of shuffled) {
    const extract = await fetchWikiExtract(topic.title);
    if (!extract) continue;
    const sentences = usableParagraphs(extract.extract).flatMap((p) => splitSentences(p)).filter((s) => s.length > 15);
    if (sentences.length < 6) continue;

    // Advanced track enriches with OpenAlex abstract; failure degrades gracefully.
    const academic = calib.csat ? await fetchOpenAlexAbstract(topic.title) : null;

    const title = cleanTitle(extract.title);
    let body: string;
    let questions: Question[];
    if (profile.purpose === 'media' && !calib.csat) {
      body = composeMediaBody(sentences, title);
      questions = mediaQuestions(body, title, calib, buildVocab(body, title));
    } else if (profile.purpose === 'insight' && !calib.csat) {
      body = composeInsightBody(sentences, title);
      questions = simpleQuestions(body, title, calib, buildVocab(body, title));
    } else {
      body = calib.csat
        ? composeCsatBody(sentences, title, academic)
        : composeSimpleBody(sentences, title);
      questions = calib.csat
        ? csatQuestions(body, title, calib, buildVocab(body, title))
        : simpleQuestions(body, title, calib, buildVocab(body, title));
    }
    if (countChars(body) < calib.minChars * 0.7) continue;

    const vocab = buildVocab(body, title);
    const passage: Passage = {
      id: `acad-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      category: topic.category,
      title,
      subjectLabel: purposeSubjectLabel(profile.purpose, calib.csat),
      difficulty,
      passage: body,
      questions,
      summary: `${title}에 관한 ${purposeSubjectLabel(profile.purpose, calib.csat)} 지문이다. ${splitSentences(body.replace(/\n+/g, ' '))[0]?.slice(0, 80) ?? ''}…`,
      vocab,
      source: 'wikipedia',
    };
    return { passage };
  }

  return { passage: null, error: 'network' };
}
