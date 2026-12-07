import { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import type { DailyGoal, Profile, PurposeId, ReadingLevel, SchoolLevel, ThemeDef } from '@/types';
import { PET_DEFS, PURPOSES, getPet, getTheme } from '@/types';
import { PetArt } from '@/components/PetArt';

interface Props {
  theme: ThemeDef;
  onComplete: (p: Profile) => void;
}

const LEVELS: SchoolLevel[] = ['초등학생', '중학생', '고등학생', '대학생 / 일반인'];
const GRADES: Record<SchoolLevel, string[]> = {
  초등학생: ['1학년', '2학년', '3학년', '4학년', '5학년', '6학년'],
  중학생: ['1학년', '2학년', '3학년'],
  고등학생: ['1학년', '2학년', '3학년'],
  '대학생 / 일반인': ['대학생', '일반인'],
};
const READING_LEVELS: ReadingLevel[] = ['기초 다지기', '실전 독해', '심화 비판적 읽기'];
const DAILY_GOALS: { value: DailyGoal; label: string }[] = [
  { value: 3, label: '하루 3지문' },
  { value: 5, label: '하루 5지문' },
  { value: 7, label: '하루 7지문' },
];
const GOAL_SUGGESTIONS = ['국어 1등급 달성', '비문학 독해 마스터', '시사·과학 상식왕'];
const PET_CATEGORIES = ['강아지', '고양이', '작은 동물', '식물'] as const;

export function Onboarding({ theme, onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [level, setLevel] = useState<SchoolLevel | null>(null);
  const [grade, setGrade] = useState<string | null>(null);
  const [readingLevel, setReadingLevel] = useState<ReadingLevel | null>(null);
  const [purpose, setPurpose] = useState<PurposeId | null>(null);
  const [dailyGoal, setDailyGoal] = useState<DailyGoal | null>(null);
  const [ultimateGoal, setUltimateGoal] = useState('');
  const [petId, setPetId] = useState<string | null>(null);
  const [petName, setPetName] = useState('');
  const [petCategory, setPetCategory] = useState<(typeof PET_CATEGORIES)[number]>('강아지');

  const pet = petId ? getPet(petId) : null;
  const petTheme = petId ? getTheme(getPet(petId).themeId as ThemeDef['id']) : theme;

  const stepValid = useMemo(() => {
    switch (step) {
      case 0: return level !== null && grade !== null;
      case 1: return readingLevel !== null;
      case 2: return purpose !== null;
      case 3: return dailyGoal !== null && ultimateGoal.trim().length > 0;
      case 4: return petId !== null && petName.trim().length > 0;
      default: return false;
    }
  }, [step, level, grade, readingLevel, purpose, dailyGoal, ultimateGoal, petId, petName]);

  const finish = () => {
    if (!stepValid || !level || !grade || !readingLevel || !purpose || !dailyGoal || !petId) return;
    onComplete({
      level,
      grade,
      readingLevel,
      purpose,
      dailyGoal,
      ultimateGoal: ultimateGoal.trim(),
      petId,
      petName: petName.trim(),
      createdAt: Date.now(),
    });
  };

  const chip = (selected: boolean) =>
    `w-full rounded-2xl border px-4 py-3.5 text-left text-[15px] font-medium transition-all duration-200 active:scale-[0.98] ${
      selected
        ? 'border-transparent text-white shadow-md'
        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
    }`;

  const selectedStyle = (selected: boolean) =>
    selected ? { backgroundColor: theme.accent } : {};

  const steps = [
    {
      title: '학교와 학년을 알려주세요',
      subtitle: '맞춤 문해력 훈련을 위해 필요해요',
      content: (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-2.5">
            {LEVELS.map((lv) => (
              <button
                key={lv}
                onClick={() => { setLevel(lv); setGrade(null); }}
                style={selectedStyle(level === lv)}
                className={`rounded-2xl border px-4 py-3.5 text-[15px] font-semibold transition-all duration-200 active:scale-[0.98] ${
                  level === lv ? 'border-transparent text-white shadow-md' : 'border-gray-200 bg-white text-gray-700'
                }`}
              >
                {lv}
              </button>
            ))}
          </div>
          {level && (
            <div className="space-y-2.5 animate-fadeIn">
              <p className="text-sm font-semibold text-gray-500">몇 학년이신가요?</p>
              <div className="grid grid-cols-3 gap-2.5">
                {GRADES[level].map((g) => (
                  <button
                    key={g}
                    onClick={() => setGrade(g)}
                    style={selectedStyle(grade === g)}
                    className={`rounded-2xl border px-3 py-3 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                      grade === g ? 'border-transparent text-white shadow-md' : 'border-gray-200 bg-white text-gray-700'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ),
    },
    {
      title: '현재 독해 실력은 어느 정도인가요?',
      subtitle: '지문 난이도 조절에 사용해요. 나중에 바꿀 수 있어요',
      content: (
        <div className="space-y-2.5">
          {READING_LEVELS.map((rl, i) => (
            <button
              key={rl}
              onClick={() => setReadingLevel(rl)}
              style={selectedStyle(readingLevel === rl)}
              className={`${chip(readingLevel === rl)} flex items-center justify-between`}
            >
              <span>
                {rl}
                <span className={`block text-xs font-normal mt-0.5 ${readingLevel === rl ? 'text-white/80' : 'text-gray-400'}`}>
                  {['기초 어휘와 짧은 글부터 시작', '시험형 지문으로 실전 연습', '근거 파악과 비판적 사고 훈련'][i]}
                </span>
              </span>
              {readingLevel === rl && <Check size={18} className="shrink-0" />}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: '독해 훈련 목적을 알려주세요',
      subtitle: '목적에 따라 지문 주제와 문제 스타일이 달라져요',
      content: (
        <div className="space-y-2.5">
          {PURPOSES.map((p) => (
            <button
              key={p.id}
              onClick={() => setPurpose(p.id)}
              style={selectedStyle(purpose === p.id)}
              className={`${chip(purpose === p.id)} flex items-center justify-between`}
            >
              <span>
                {p.label}
                <span className={`block text-xs font-normal mt-0.5 ${purpose === p.id ? 'text-white/80' : 'text-gray-400'}`}>
                  {p.desc}
                </span>
              </span>
              {purpose === p.id && <Check size={18} className="shrink-0" />}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: '목표를 설정해 주세요',
      subtitle: '매일의 훈련량과 최종 목표를 정해요',
      content: (
        <div className="space-y-6">
          <div>
            <p className="text-sm font-semibold text-gray-500 mb-2.5">하루 목표</p>
            <div className="grid grid-cols-3 gap-2.5">
              {DAILY_GOALS.map((g) => (
                <button
                  key={g.value}
                  onClick={() => setDailyGoal(g.value)}
                  style={selectedStyle(dailyGoal === g.value)}
                  className={`rounded-2xl border px-2 py-3 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                    dailyGoal === g.value ? 'border-transparent text-white shadow-md' : 'border-gray-200 bg-white text-gray-700'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-500 mb-2.5">최종 목표</p>
            <input
              value={ultimateGoal}
              onChange={(e) => setUltimateGoal(e.target.value)}
              maxLength={30}
              placeholder="예: 국어 1등급 달성"
              style={{ borderColor: ultimateGoal ? theme.accent : undefined, outlineColor: theme.accent }}
              className="w-full rounded-2xl border-2 border-gray-200 bg-white px-4 py-3.5 text-[15px] font-medium text-gray-800 placeholder:text-gray-300 focus:border-[var(--accent)] transition-colors"
            />
            <div className="flex flex-wrap gap-2 mt-3">
              {GOAL_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setUltimateGoal(s)}
                  style={ultimateGoal === s ? { backgroundColor: theme.accentSoft, borderColor: theme.accent } : {}}
                  className={`rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-all active:scale-95 ${
                    ultimateGoal === s ? 'text-gray-800 border-transparent' : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: '함께할 친구를 골라주세요',
      subtitle: '펫의 색상이 앱 테마가 됩니다',
      content: (
        <div className="space-y-4">
          <div className="flex gap-2">
            {PET_CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setPetCategory(c)}
                style={selectedStyle(petCategory === c)}
                className={`flex-1 rounded-full border px-2 py-2 text-[13px] font-semibold transition-all active:scale-95 ${
                  petCategory === c ? 'border-transparent text-white shadow-sm' : 'border-gray-200 bg-white text-gray-600'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {PET_DEFS.filter((p) => p.species === petCategory).map((p) => {
              const t = getTheme(p.themeId as ThemeDef['id']);
              const selected = petId === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setPetId(p.id)}
                  style={selected ? { borderColor: t.accent, backgroundColor: t.tint, boxShadow: `0 4px 14px ${t.accent}33` } : {}}
                  className={`rounded-2xl border-2 bg-white p-2.5 flex flex-col items-center gap-1 transition-all duration-200 active:scale-95 ${
                    selected ? '' : 'border-gray-100'
                  }`}
                >
                  <div
                    className="rounded-full p-1.5"
                    style={{ backgroundColor: t.tint }}
                  >
                    <PetArt petId={p.id} theme={t.id} size={52} />
                  </div>
                  <span className="text-[11px] font-semibold text-gray-700 leading-tight text-center">{p.name}</span>
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: t.accent }} title={t.name} />
                </button>
              );
            })}
          </div>
          {pet && (
            <div className="animate-fadeIn rounded-2xl border border-gray-100 bg-white p-4">
              <div className="flex items-center gap-3.5">
                <div className="rounded-2xl p-2" style={{ backgroundColor: petTheme.tint }}>
                  <PetArt petId={pet.id} theme={petTheme.id} size={64} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-800">{pet.name}</p>
                  <p className="text-xs text-gray-400 mb-2">친구의 이름을 지어주세요</p>
                  <input
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    maxLength={12}
                    placeholder="예: 복덩이"
                    style={{ outlineColor: petTheme.accent }}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-medium focus:border-[var(--accent)]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      ),
    },
  ];

  const current = steps[step];

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: theme.tint }}>
      <div className="flex-1 w-full max-w-[480px] mx-auto px-5 pt-10 pb-6 flex flex-col">
        <div className="flex items-center gap-1.5 mb-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className="h-1.5 rounded-full transition-all duration-300 flex-1"
              style={{ backgroundColor: i <= step ? theme.accent : '#E8E2E5' }}
            />
          ))}
        </div>
        <p className="text-xs font-semibold mb-6" style={{ color: theme.accent }}>
          {step + 1} / {steps.length}
        </p>

        <h1 className="text-[22px] font-extrabold text-gray-900 leading-snug">{current.title}</h1>
        <p className="text-sm text-gray-400 mt-1 mb-6">{current.subtitle}</p>

        <div className="flex-1">{current.content}</div>

        <div className="flex items-center gap-2.5 pt-6">
          {step > 0 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="rounded-2xl border border-gray-200 bg-white p-3.5 text-gray-500 active:scale-95 transition-transform"
              aria-label="이전"
            >
              <ChevronLeft size={20} />
            </button>
          )}
          <button
            onClick={() => (step === steps.length - 1 ? finish() : setStep((s) => s + 1))}
            disabled={!stepValid}
            style={stepValid ? { backgroundColor: theme.accent, boxShadow: `0 8px 20px ${theme.accent}44` } : {}}
            className={`flex-1 rounded-2xl py-4 text-[15px] font-bold text-white transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-1.5 ${
              stepValid ? 'shadow-md' : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
            }`}
          >
            {step === steps.length - 1 ? (
              <>
                <Sparkles size={18} />
                시작하기
              </>
            ) : (
              <>
                다음
                <ChevronRight size={18} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
