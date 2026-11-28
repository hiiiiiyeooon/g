import type { Passage, ReadingLevel, SubjectCategory } from '@/types';
import { WIKI_TOPICS } from '@/data/wikiTopics';
import { buildQuestionSet, countChars, splitSentences } from '@/data/questionBuilder';

const EXTRACT_API = 'https://ko.wikipedia.org/w/api.php';

interface WikiExtract {
  title: string;
  extract: string;
}

/** Pick a random topic not yet used, matching difficulty (falls back to any). */
function pickTopic(difficulty: ReadingLevel, usedTitles: Set<string>): { topic: (typeof WIKI_TOPICS)[number]; isFallback: boolean } {
  const preferred = WIKI_TOPICS.filter(
    (t) => t.difficulties.includes(difficulty) && !usedTitles.has(t.title)
  );
  const unusedAny = WIKI_TOPICS.filter((t) => !usedTitles.has(t.title));
  const pool = preferred.length ? preferred : unusedAny.length ? unusedAny : WIKI_TOPICS;
  const topic = pool[Math.floor(Math.random() * pool.length)];
  return { topic, isFallback: !preferred.length };
}

async function fetchExtract(title: string): Promise<WikiExtract | null> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    prop: 'extracts',
    explaintext: '1',
    redirects: '1',
    titles: title,
  });
  try {
    const res = await fetch(`${EXTRACT_API}?${params.toString()}`);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      query?: { pages?: Record<string, { title?: string; extract?: string; missing?: boolean }> };
    };
    const pages = data.query?.pages;
    if (!pages) return null;
    const page = Object.values(pages)[0];
    if (!page || page.missing || !page.extract) return null;
    return { title: page.title ?? title, extract: page.extract };
  } catch {
    return null;
  }
}

/** Extract a dense 500-800 char body from the article text. */
function buildBody(extract: string): string | null {
  // Prefer paragraphs that read like explanation prose (avoid lists, references, disambiguation).
  const paragraphs = extract
    .split('\n')
    .map((p) => p.trim())
    .filter(
      (p) =>
        p.length > 120 &&
        !p.startsWith('|') &&
        !p.startsWith('*') &&
        !p.startsWith('==') &&
        !p.startsWith('-') &&
        !/참고 문헌|외부 링크|각주|같이 보기|분류:/.test(p) &&
        !/동음이의|다른 뜻/.test(p)
    );
  if (!paragraphs.length) return null;

  // Compose from densest paragraphs until we reach 500-800 chars.
  const chosen: string[] = [];
  let len = 0;
  for (const p of paragraphs) {
    if (len >= 500) break;
    const sentences = splitSentences(p);
    for (const s of sentences) {
      if (len >= 720) break;
      chosen.push(s);
      len += s.length;
    }
  }
  const body = chosen.join(' ');
  const trimmed = body.length > 800 ? body.slice(0, 800).replace(/[,.\s]\S*$/, '') + '...' : body;
  const c = countChars(trimmed);
  if (c < 350) return null;
  return trimmed;
}

function cleanTitle(title: string): string {
  // Remove parenthetical disambiguators for display.
  return title.replace(/\s*[（(][^)）]*[)）]\s*$/, '').trim();
}

function makeSummary(body: string, title: string): string {
  const sentences = splitSentences(body);
  const first = sentences[0] ?? body.slice(0, 80);
  return `${cleanTitle(title)}에 대한 설명문이다. ${first}`;
}

function guessVocab(body: string, title: string, topicCategory: SubjectCategory): { word: string; meaning: string }[] {
  // Use sentences defining the title term plus key noun candidates.
  const vocab: { word: string; meaning: string }[] = [];
  const sentences = splitSentences(body);
  const defSentence = sentences.find((s) => s.includes(title) && /(란|은|는|이|가)/.test(s.slice(0, 40)));
  vocab.push({
    word: cleanTitle(title),
    meaning: defSentence
      ? defSentence.length > 90
        ? defSentence.slice(0, 85) + '…'
        : defSentence
      : '이 글의 중심 개념으로, 본문 전반에서 정의되고 설명된다.',
  });
  const kwMatches = body.match(/[가-힣]{3,8}(?:론|법|체계|현상|효과|원리|시스템|기술|정책|제도|원칙|조직)/g) ?? [];
  const seen = new Set<string>([cleanTitle(title)]);
  for (const w of kwMatches) {
    if (seen.has(w)) continue;
    seen.add(w);
    vocab.push({ word: w, meaning: '본문에서 핵심 용어로 사용되며, 문맥 안에서 그 의미가 설명된다.' });
    if (vocab.length >= 3) break;
  }
  return vocab;
}

export interface GenerateResult {
  passage: Passage | null;
  isFallbackDifficulty: boolean;
  error?: 'network' | 'unsuitable';
}

/** Fetch a fresh passage from Korean Wikipedia. Returns null on failure. */
export async function generateWikipediaPassage(
  difficulty: ReadingLevel,
  usedTitles: string[]
): Promise<GenerateResult> {
  const used = new Set(usedTitles);
  const { topic, isFallback } = pickTopic(difficulty, used);

  // Try the picked topic, then up to 3 random alternatives.
  const candidates = [topic.title, ...shuffle(WIKI_TOPICS.filter((t) => !used.has(t.title)).map((t) => t.title)).slice(0, 3)];
  for (const candidateTitle of candidates) {
    const extract = await fetchExtract(candidateTitle);
    if (!extract) continue;
    const body = buildBody(extract.extract);
    if (!body) continue;
    const title = cleanTitle(extract.title);
    const vocab = guessVocab(body, extract.title, topic.category);
    const passage: Passage = {
      id: `wiki-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      category: topic.category,
      title,
      subjectLabel: '위키피디아 실전',
      difficulty,
      passage: body,
      questions: buildQuestionSet(body, title, vocab),
      summary: makeSummary(body, extract.title),
      vocab,
      source: 'wikipedia',
    };
    return { passage, isFallbackDifficulty: isFallback };
  }

  return { passage: null, isFallbackDifficulty: false, error: 'network' };
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
