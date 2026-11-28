import { useMemo, useState } from 'react';
import { BookMarked, ChevronLeft, KeyRound, Lightbulb, Plus, Sparkles, X } from 'lucide-react';
import type { Passage, SubjectCategory, ThemeDef } from '@/types';
import { PASSAGES } from '@/data/passages';
import { PetArt } from '@/components/PetArt';

interface Props {
  theme: ThemeDef;
  petId: string;
  petName: string;
  initialCategory?: SubjectCategory | '전체';
  onSolved: (passageId: string, usedHint: boolean, wrongAttempts: number) => void;
  onSaveToNote: (passageId: string) => void;
  onBack: () => void;
}

const CATEGORIES: (SubjectCategory | '전체')[] = ['전체', '사회·경제', '법·미디어 리터러시', '과학·기술'];

const EXP_FIRST_TRY = 20;
const EXP_WITH_HINT = 10;

export function Reading({
  theme,
  petId,
  petName,
  initialCategory = '전체',
  onSolved,
  onSaveToNote,
  onBack,
}: Props) {
  const [category, setCategory] = useState<SubjectCategory | '전체'>(initialCategory);
  const [passageId, setPassageId] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [disabled, setDisabled] = useState<number[]>([]);
  const [hintLevel, setHintLevel] = useState(0);
  const [solved, setSolved] = useState(false);
  const [savedToNote, setSavedToNote] = useState(false);
  const [shakeIdx, setShakeIdx] = useState<number | null>(null);
  const [showCategory, setShowCategory] = useState(false);

  const list = useMemo(
    () => (category === '전체' ? PASSAGES : PASSAGES.filter((p) => p.category === category)),
    [category]
  );
  const passage = useMemo(
    () => PASSAGES.find((p) => p.id === passageId) ?? null,
    [passageId]
  );

  const resetQuestionState = () => {
    setSelected(null);
    setDisabled([]);
    setHintLevel(0);
    setSolved(false);
    setSavedToNote(false);
    setShakeIdx(null);
  };

  const openPassage = (id: string) => {
    setPassageId(id);
    resetQuestionState();
  };

  const pick = (idx: number) => {
    if (!passage || solved || disabled.includes(idx)) return;
    setSelected(idx);
    if (idx === passage.answerIndex) {
      setSolved(true);
      onSolved(passage.id, hintLevel > 0, disabled.length);
      if (hintLevel > 0 || disabled.length > 0) onSaveToNote(passage.id);
      return;
    }
    onSaveToNote(passage.id);
    const nextDisabled = [...disabled, idx];
    setDisabled(nextDisabled);
    setShakeIdx(idx);
    setTimeout(() => setShakeIdx(null), 450);
    setSelected(null);
    setHintLevel((h) => Math.min(h + 1, 2));
  };

  if (!passage) {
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
        {showCategory && (
          <div className="grid grid-cols-2 gap-2 animate-fadeIn">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => { setCategory(c); setShowCategory(false); }}
                style={c === category ? { backgroundColor: theme.accent, borderColor: theme.accent } : {}}
                className={`rounded-full border px-3 py-2 text-[13px] font-semibold transition-all active:scale-95 ${
                  c === category ? 'text-white border-transparent' : 'border-gray-200 bg-white text-gray-600'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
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
        <div className="space-y-3">
          {list.map((p) => (
            <button
              key={p.id}
              onClick={() => openPassage(p.id)}
              className="w-full text-left rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md active:scale-[0.99]"
            >
              <span
                className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold mb-2"
                style={{ backgroundColor: theme.accentSoft, color: theme.accentDark }}
              >
                {p.category} · {p.subjectLabel}
              </span>
              <p className="text-[15px] font-bold text-gray-900 leading-snug">{p.title}</p>
              <p className="text-xs text-gray-400 mt-1.5 line-clamp-2">{p.passage}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const currentHint = hintLevel === 1 ? passage.hint1 : hintLevel === 2 ? passage.hint2 : null;

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-2">
        <button
          onClick={() => { setPassageId(null); resetQuestionState(); }}
          className="rounded-xl border border-gray-200 bg-white p-2 text-gray-500 active:scale-95 transition-transform"
          aria-label="목록으로"
        >
          <ChevronLeft size={18} />
        </button>
        <span
          className="rounded-full px-2.5 py-1 text-[11px] font-bold"
          style={{ backgroundColor: theme.accentSoft, color: theme.accentDark }}
        >
          {passage.category} · {passage.subjectLabel}
        </span>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h1 className="text-lg font-extrabold text-gray-900 leading-snug mb-3">{passage.title}</h1>
        <p className="text-[14px] text-gray-700 leading-[1.75] whitespace-pre-line">{passage.passage}</p>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <p className="text-[14px] font-bold text-gray-900 mb-4">{passage.question}</p>
        <div className="space-y-2.5">
          {passage.options.map((opt, idx) => {
            const isDisabled = disabled.includes(idx);
            const isCorrect = solved && idx === passage.answerIndex;
            const isWrongPick = shakeIdx === idx;
            return (
              <button
                key={idx}
                onClick={() => pick(idx)}
                disabled={isDisabled || solved}
                style={isCorrect ? { backgroundColor: theme.tint, borderColor: theme.accent } : {}}
                className={`w-full text-left rounded-2xl border px-4 py-3.5 text-[14px] font-medium leading-relaxed transition-all duration-200 flex items-start gap-2.5 ${
                  isDisabled
                    ? 'border-gray-100 bg-gray-50 text-gray-300 line-through cursor-not-allowed'
                    : solved
                      ? ''
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 active:scale-[0.99]'
                } ${isCorrect ? 'shadow-sm' : ''} ${isWrongPick ? 'animate-shake' : ''}`}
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

        {!solved && currentHint && (
          <div
            className="mt-4 rounded-2xl border p-4 animate-fadeIn"
            style={{ backgroundColor: theme.tint, borderColor: theme.ring }}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <Lightbulb size={16} style={{ color: theme.accent }} />
              <p className="text-[13px] font-bold" style={{ color: theme.accentDark }}>
                독해 & 핵심 개념 힌트 {hintLevel}
              </p>
            </div>
            <p className="text-[13px] text-gray-700 leading-relaxed">{currentHint}</p>
            <p className="text-[11px] text-gray-400 mt-2">
              힌트를 참고해 다시 골라 보세요. 남은 선택지 중에 정답이 있어요!
            </p>
          </div>
        )}

        {!solved && disabled.length >= 2 && (
          <p className="mt-3 text-[12px] text-gray-400 text-center">
            거의 다 왔어요! 힌트를 다시 읽고 남은 선택지를 비교해 보세요.
          </p>
        )}

        {solved && (
          <div className="mt-4 space-y-3 animate-fadeIn">
            <div
              className="rounded-2xl p-4 flex items-center gap-3"
              style={{ backgroundColor: theme.tint, border: `1px solid ${theme.ring}` }}
            >
              <div className="rounded-2xl p-1.5" style={{ backgroundColor: '#fff' }}>
                <PetArt petId={petId} theme={theme.id} size={44} />
              </div>
              <div>
                <p className="text-sm font-bold" style={{ color: theme.accentDark }}>
                  정답이에요! {disabled.length === 0 && hintLevel === 0 ? `+${EXP_FIRST_TRY} EXP` : `+${EXP_WITH_HINT} EXP`}
                </p>
                <p className="text-xs text-gray-500">{petName}가 경험치를 얻었어요.</p>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={15} style={{ color: theme.accent }} />
                <p className="text-[13px] font-bold text-gray-800">핵심 요약 & 어휘 정리</p>
              </div>
              <p className="text-[13px] text-gray-700 leading-relaxed mb-3">{passage.summary}</p>
              <div className="space-y-2">
                {passage.vocab.map((v) => (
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
                onClick={() => { setPassageId(null); resetQuestionState(); }}
                className="flex-1 rounded-2xl py-3 text-sm font-bold text-white transition-all active:scale-[0.98] flex items-center justify-center gap-1.5"
                style={{ backgroundColor: theme.accent }}
              >
                <Plus size={16} />
                다음 지문 풀기
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        onClick={() => setShowCategory((s) => !s)}
        className="w-full rounded-2xl border border-gray-100 bg-white p-3 text-xs font-semibold text-gray-400 flex items-center justify-center gap-1.5"
      >
        <KeyRound size={13} />
        카테고리 바꾸기
      </button>
      {showCategory && (
        <div className="grid grid-cols-2 gap-2 animate-fadeIn">
          {CATEGORIES.filter((c) => c !== '전체').map((c) => (
            <button
              key={c}
              onClick={() => { setCategory(c); setPassageId(null); resetQuestionState(); setShowCategory(false); }}
              className="rounded-2xl border border-gray-200 bg-white px-3 py-2.5 text-[13px] font-semibold text-gray-600 active:scale-95 transition-transform flex items-center justify-between"
            >
              {c}
              <X size={13} className="text-gray-300" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
