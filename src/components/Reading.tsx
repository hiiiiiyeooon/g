import { useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Loader2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { Passage, Profile, SubjectCategory, ThemeDef } from '@/types';
import { allPassages, purposePassages } from '@/data/passages';
import { normalizeQuestions } from '@/utils/normalizeQuestions';
import { generateAcademicPassage } from '@/utils/academicGenerator';
import { PetArt } from '@/components/PetArt';

interface Props {
  theme: ThemeDef;
  profile: Profile;
  solvedIds: string[];
  generated: Passage[];
  onSolved: (passageId: string, usedHint: boolean, wrongAttempts: number) => void;
  onSaveToNote: (passageId: string) => void;
  onGenerated: (p: Passage) => void;
  onBack: () => void;
}

type SubTab = 'todo' | 'done';

const CATEGORIES: (SubjectCategory | '전체')[] = ['전체', '사회·경제', '법·미디어 리터러시', '과학·기술'];

export function Reading({
  theme,
  profile,
  solvedIds,
  generated,
  onSolved,
  onSaveToNote,
  onGenerated,
  onBack,
}: Props) {
  const [subTab, setSubTab] = useState<SubTab>('todo');
  const [category, setCategory] = useState<SubjectCategory | '전체'>('전체');
  const [active, setActive] = useState<Passage | null>(null);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds]);
  // Purpose-first list: built-in passages matching the user's learning purpose, then the rest.
  const all = useMemo(() => {
    const every = allPassages(generated);
    const matched = new Set(purposePassages(profile.purpose).map((p) => p.id));
    return [...every].sort(
      (a, b) => Number(matched.has(b.id)) - Number(matched.has(a.id))
    );
  }, [generated, profile.purpose]);

  const filtered = useMemo(
    () => (category === '전체' ? all : all.filter((p) => p.category === category)),
    [all, category]
  );
  const todo = useMemo(() => filtered.filter((p) => !solvedSet.has(p.id)), [filtered, solvedSet]);
  const done = useMemo(() => filtered.filter((p) => solvedSet.has(p.id)), [filtered, solvedSet]);
  const shown = subTab === 'todo' ? todo : done;

  const handleGenerate = async () => {
    setGenerating(true);
    setGenError(null);
    const usedTitles = all.filter((p) => p.source === 'wikipedia').map((p) => p.title);
    const result = await generateAcademicPassage(profile, profile.readingLevel, usedTitles, category);
    setGenerating(false);
    if (result.passage) {
      onGenerated(result.passage);
      setActive(result.passage);
    } else {
      setGenError(
        '새 지문을 만들지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.'
      );
    }
  };

  if (active) {
    return (
      <PassageRunner
        theme={theme}
        profile={profile}
        passage={active}
        onSolved={onSolved}
        onSaveToNote={onSaveToNote}
        onBack={() => setActive(null)}
      />
    );
  }

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-extrabold text-gray-900">오늘의 독해 훈련</h1>
        <button
          onClick={onBack}
          className="ml-auto text-xs font-semibold text-gray-400 hover:text-gray-600 transition-colors"
        >
          홈으로
        </button>
      </div>

      <button
        onClick={handleGenerate}
        disabled={generating}
        style={{ backgroundColor: theme.accent, boxShadow: `0 8px 20px ${theme.accent}44` }}
        className="w-full rounded-2xl py-4 text-white font-bold text-[15px] flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] disabled:opacity-70"
      >
        {generating ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            새 지문을 만들고 있어요…
          </>
        ) : (
          <>
            <GraduationCap size={18} />
            학술·수능형 고난도 지문 무한 생성
          </>
        )}
      </button>
      {genError && (
        <p className="text-xs text-red-400 text-center animate-fadeIn">{genError}</p>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setSubTab('todo')}
          style={subTab === 'todo' ? { backgroundColor: theme.accent, borderColor: theme.accent } : {}}
          className={`rounded-2xl border px-3 py-2.5 text-[13px] font-bold transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 ${
            subTab === 'todo' ? 'text-white border-transparent' : 'border-gray-200 bg-white text-gray-600'
          }`}
        >
          <BookOpen size={15} />
          미완료 지문 (학습할 지문)
          <span
            className="rounded-full px-1.5 py-0.5 text-[10px] font-extrabold"
            style={{
              backgroundColor: subTab === 'todo' ? 'rgba(255,255,255,0.25)' : theme.accentSoft,
              color: subTab === 'todo' ? '#fff' : theme.accentDark,
            }}
          >
            {todo.length}
          </span>
        </button>
        <button
          onClick={() => setSubTab('done')}
          style={subTab === 'done' ? { backgroundColor: theme.accent, borderColor: theme.accent } : {}}
          className={`rounded-2xl border px-3 py-2.5 text-[13px] font-bold transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 ${
            subTab === 'done' ? 'text-white border-transparent' : 'border-gray-200 bg-white text-gray-600'
          }`}
        >
          <CheckCircle2 size={15} />
          수행 완료 지문 (복습하기)
          <span
            className="rounded-full px-1.5 py-0.5 text-[10px] font-extrabold"
            style={{
              backgroundColor: subTab === 'done' ? 'rgba(255,255,255,0.25)' : theme.accentSoft,
              color: subTab === 'done' ? '#fff' : theme.accentDark,
            }}
          >
            {done.length}
          </span>
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            style={c === category ? { backgroundColor: theme.accent, borderColor: theme.accent } : {}}
            className={`shrink-0 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-all active:scale-95 ${
              c === category ? 'text-white border-transparent' : 'border-gray-200 bg-white text-gray-600'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center">
          {subTab === 'todo' ? (
            <>
              <p className="text-sm font-bold text-gray-700">학습할 지문이 없어요</p>
              <p className="text-xs text-gray-400 mt-1">
                위의 생성 버튼을 눌러 새 지문을 만들어 보세요!
              </p>
            </>
          ) : (
            <p className="text-sm text-gray-400">아직 완료한 지문이 없어요. 첫 지문을 해결해 보세요!</p>
          )}
        </div>
      )}

      <div className="space-y-3">
        {shown.map((p) => (
          <button
            key={p.id}
            onClick={() => setActive(p)}
            className="w-full text-left rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md active:scale-[0.99]"
          >
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                style={{ backgroundColor: theme.accentSoft, color: theme.accentDark }}
              >
                {p.category} · {p.subjectLabel}
              </span>
              {p.source === 'wikipedia' && (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-500 border border-emerald-100">
                  실시간 생성
                </span>
              )}
              {solvedSet.has(p.id) && (
                <span className="ml-auto flex items-center gap-1 text-[11px] font-bold" style={{ color: theme.accent }}>
                  <CheckCircle2 size={13} />
                  완료
                </span>
              )}
            </div>
            <p className="text-[15px] font-bold text-gray-900 leading-snug">{p.title}</p>
            <p className="text-xs text-gray-400 mt-1.5 line-clamp-2">{p.passage.replace(/\n+/g, ' ')}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[11px] font-semibold text-gray-400">{p.difficulty}</span>
              <span className="text-[11px] text-gray-300">· 문제 {(p.questions ?? []).length}개</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- passage runner ---------------- */

interface QState {
  disabled: number[];
  hintLevel: number;
  solved: boolean;
}
const freshQState = (): QState => ({ disabled: [], hintLevel: 0, solved: false });

function PassageRunner({
  theme,
  profile,
  passage,
  onSolved,
  onSaveToNote,
  onBack,
}: {
  theme: ThemeDef;
  profile: Profile;
  passage: Passage;
  onSolved: Props['onSolved'];
  onSaveToNote: Props['onSaveToNote'];
  onBack: () => void;
}) {
  const questions = useMemo(() => normalizeQuestions(passage), [passage]);
  const [qIndex, setQIndex] = useState(0);
  const [qStates, setQStates] = useState<QState[]>([]);
  const [savedToNote, setSavedToNote] = useState(false);

  const currentQ = questions[qIndex] ?? null;
  const current = qStates[qIndex] ?? freshQState();
  const allDone = questions.length > 0 && questions.every((_, i) => qStates[i]?.solved);
  const totalWrong = qStates.reduce((sum, s) => sum + (s?.disabled.length ?? 0), 0);
  const usedAnyHint = qStates.some((s) => (s?.hintLevel ?? 0) > 0);

  const pick = (idx: number) => {
    if (!currentQ || current.solved || current.disabled.includes(idx)) return;
    if (idx === currentQ.answerIndex) {
      setQStates((prev) => {
        const next = [...prev];
        next[qIndex] = { ...current, solved: true };
        return next;
      });
      const isLast = qIndex >= questions.length - 1;
      if (isLast) {
        onSolved(passage.id, usedAnyHint || current.hintLevel > 0, totalWrong + current.disabled.length);
        if (usedAnyHint || current.hintLevel > 0 || current.disabled.length > 0 || totalWrong > 0) {
          onSaveToNote(passage.id);
        }
      }
      return;
    }
    onSaveToNote(passage.id);
    const nextDisabled = [...current.disabled, idx];
    setQStates((prev) => {
      const next = [...prev];
      next[qIndex] = { ...current, disabled: nextDisabled, hintLevel: Math.min(current.hintLevel + 1, 2) };
      return next;
    });
  };

  const currentHint =
    !current.solved && current.hintLevel === 1
      ? currentQ?.hint1 || null
      : !current.solved && current.hintLevel === 2
        ? currentQ?.hint2 || null
        : null;

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-2">
        <button
          onClick={onBack}
          className="rounded-xl border border-gray-200 bg-white p-2 text-gray-500 active:scale-95 transition-transform"
          aria-label="목록으로"
        >
          <RotateCcw size={16} />
        </button>
        <span
          className="rounded-full px-2.5 py-1 text-[11px] font-bold"
          style={{ backgroundColor: theme.accentSoft, color: theme.accentDark }}
        >
          {passage.category} · {passage.subjectLabel}
        </span>
        {questions.length > 1 && (
          <span className="ml-auto text-[11px] font-bold text-gray-400">
            문제 {qIndex + 1} / {questions.length}
          </span>
        )}
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h1 className="text-lg font-extrabold text-gray-900 leading-snug mb-3">{passage.title}</h1>
        <p className="text-[14px] text-gray-700 leading-[1.75] whitespace-pre-line">{passage.passage}</p>
      </div>

      {allDone ? (
        <div className="space-y-3 animate-fadeIn">
          <div
            className="rounded-2xl p-4 flex items-center gap-3"
            style={{ backgroundColor: theme.tint, border: `1px solid ${theme.ring}` }}
          >
            <div className="rounded-2xl p-1.5" style={{ backgroundColor: '#fff' }}>
              <PetArt petId={profile.petId} theme={theme.id} size={44} />
            </div>
            <div>
              <p className="text-sm font-bold" style={{ color: theme.accentDark }}>
                모든 문제를 해결했어요!
              </p>
              <p className="text-xs text-gray-500">{profile.petName}가 경험치를 얻었어요.</p>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-4">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={15} style={{ color: theme.accent }} />
              <p className="text-[13px] font-bold text-gray-800">핵심 요약 & 어휘 정리</p>
            </div>
            <p className="text-[13px] text-gray-700 leading-relaxed mb-3">{passage.summary}</p>
            <div className="space-y-2">
              {(passage.vocab ?? []).map((v) => (
                <div key={v.word} className="rounded-xl bg-gray-50 px-3.5 py-2.5">
                  <p className="text-[13px] font-bold text-gray-800">{v.word}</p>
                  <p className="text-[12px] text-gray-500 mt-0.5">{v.meaning}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2.5">
            <button
              onClick={() => { onSaveToNote(passage.id); setSavedToNote(true); }}
              disabled={savedToNote}
              style={savedToNote ? {} : { borderColor: theme.accent, color: theme.accentDark }}
              className={`flex-1 rounded-2xl border-2 py-3 text-sm font-bold transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 ${
                savedToNote ? 'border-gray-200 text-gray-300 cursor-not-allowed' : 'bg-white'
              }`}
            >
              <BookMarked size={16} />
              {savedToNote ? '노트에 저장됨' : '오답·어휘 노트에 저장'}
            </button>
            <button
              onClick={onBack}
              className="flex-1 rounded-2xl py-3 text-sm font-bold text-white transition-all active:scale-[0.98]"
              style={{ backgroundColor: theme.accent }}
            >
              목록으로
            </button>
          </div>
        </div>
      ) : (
        currentQ && (
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <p className="text-[14px] font-bold text-gray-900 flex-1 whitespace-pre-line">{currentQ.text}</p>
              {currentQ.kind && (
                <span
                  className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold"
                  style={{ backgroundColor: theme.tint, color: theme.accentDark }}
                >
                  {currentQ.kind}
                </span>
              )}
            </div>
            <div className="space-y-2.5">
              {(currentQ.options ?? []).map((opt, idx) => {
                const isDisabled = current.disabled.includes(idx);
                const isCorrect = current.solved && idx === currentQ.answerIndex;
                return (
                  <button
                    key={idx}
                    onClick={() => pick(idx)}
                    disabled={isDisabled || current.solved}
                    style={isCorrect ? { backgroundColor: theme.tint, borderColor: theme.accent } : {}}
                    className={`w-full text-left rounded-2xl border px-4 py-3.5 text-[14px] font-medium leading-relaxed transition-all duration-200 flex items-start gap-2.5 ${
                      isDisabled
                        ? 'border-gray-100 bg-gray-50 text-gray-300 line-through cursor-not-allowed'
                        : current.solved
                          ? ''
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 active:scale-[0.99]'
                    } ${isCorrect ? 'shadow-sm' : ''} ${!isCorrect && !isDisabled && !current.solved ? 'active:scale-[0.99]' : ''}`}
                  >
                    <span
                      className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mt-0.5"
                      style={
                        isCorrect
                          ? { backgroundColor: theme.accent, color: '#fff' }
                          : { backgroundColor: '#F3F1F2', color: '#8A8288' }
                      }
                    >
                      {idx + 1}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {current.solved && (
              <div className="mt-4 flex items-center gap-2 rounded-2xl px-4 py-3 animate-fadeIn" style={{ backgroundColor: theme.tint }}>
                <CheckCircle2 size={17} style={{ color: theme.accent }} />
                <p className="text-[13px] font-bold" style={{ color: theme.accentDark }}>
                  정답이에요! {qIndex < questions.length - 1 ? '다음 문제로 넘어가 볼까요?' : '마지막 문제까지 완료했어요.'}
                </p>
              </div>
            )}

            {!current.solved && currentHint && (
              <div
                className="mt-4 rounded-2xl border p-4 animate-fadeIn"
                style={{ backgroundColor: theme.tint, borderColor: theme.ring }}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <Sparkles size={15} style={{ color: theme.accent }} />
                  <p className="text-[13px] font-bold" style={{ color: theme.accentDark }}>
                    독해 & 핵심 개념 힌트 {current.hintLevel}
                  </p>
                </div>
                <p className="text-[13px] text-gray-700 leading-relaxed">{currentHint}</p>
              </div>
            )}

            {current.solved && qIndex < questions.length - 1 && (
              <button
                onClick={() => setQIndex((i) => i + 1)}
                className="mt-4 w-full rounded-2xl py-3.5 text-sm font-bold text-white transition-all active:scale-[0.98]"
                style={{ backgroundColor: theme.accent }}
              >
                다음 문제 ({qIndex + 2} / {questions.length})
              </button>
            )}
          </div>
        )
      )}
    </div>
  );
}
