import { useState } from 'react';
import { Palette, RotateCcw, Save, Target } from 'lucide-react';
import type { DailyGoal, Profile, PurposeId, ReadingLevel, SchoolLevel, ThemeDef, ThemeId } from '@/types';
import { PET_DEFS, PURPOSES, THEMES, getPet, getTheme } from '@/types';
import { PetArt } from '@/components/PetArt';

interface Props {
  theme: ThemeDef;
  profile: Profile;
  themeOverride: ThemeId | null;
  onChangeTheme: (t: ThemeId | null) => void;
  onUpdateProfile: (p: Profile) => void;
  onReset: () => void;
}

const LEVELS: SchoolLevel[] = ['초등학생', '중학생', '고등학생', '대학생 / 일반인'];
const GRADES: Record<SchoolLevel, string[]> = {
  초등학생: ['1학년', '2학년', '3학년', '4학년', '5학년', '6학년'],
  중학생: ['1학년', '2학년', '3학년'],
  고등학생: ['1학년', '2학년', '3학년'],
  '대학생 / 일반인': ['대학생', '일반인'],
};
const READING_LEVELS: ReadingLevel[] = ['기초 다지기', '실전 독해', '심화 비판적 읽기'];
const DAILY: DailyGoal[] = [3, 5, 7];

export function Settings({
  theme,
  profile,
  themeOverride,
  onChangeTheme,
  onUpdateProfile,
  onReset,
}: Props) {
  const [ultimateGoal, setUltimateGoal] = useState(profile.ultimateGoal);
  const [dailyGoal, setDailyGoal] = useState<DailyGoal>(profile.dailyGoal);
  const [readingLevel, setReadingLevel] = useState<ReadingLevel>(profile.readingLevel);
  const [purpose, setPurpose] = useState<PurposeId>(profile.purpose);
  const [grade, setGrade] = useState(profile.grade);
  const [level, setLevel] = useState<SchoolLevel>(profile.level);
  const [petName, setPetName] = useState(profile.petName);
  const [petId, setPetId] = useState(profile.petId);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const previewTheme = themeOverride ? getTheme(themeOverride) : getTheme(getPet(petId).themeId as ThemeId);
  const dirty =
    ultimateGoal !== profile.ultimateGoal ||
    dailyGoal !== profile.dailyGoal ||
    readingLevel !== profile.readingLevel ||
    purpose !== profile.purpose ||
    grade !== profile.grade ||
    level !== profile.level ||
    petName !== profile.petName ||
    petId !== profile.petId;

  const save = () => {
    onUpdateProfile({ ...profile, ultimateGoal: ultimateGoal.trim() || profile.ultimateGoal, dailyGoal, readingLevel, purpose, grade, level, petId, petName: petName.trim() || profile.petName });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const label = 'text-sm font-bold text-gray-800 mb-2';

  return (
    <div className="space-y-5 pb-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900">내 설정</h1>
        <p className="text-xs text-gray-400 mt-0.5">목표와 펫, 테마를 자유롭게 바꿔보세요</p>
      </div>

      <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Target size={16} style={{ color: theme.accent }} />
          <h2 className="text-sm font-extrabold text-gray-900">목표</h2>
        </div>
        <p className={label}>최종 목표</p>
        <input
          value={ultimateGoal}
          onChange={(e) => setUltimateGoal(e.target.value)}
          maxLength={30}
          className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm font-medium focus:border-[var(--accent)] outline-none mb-4"
        />
        <p className={label}>하루 목표</p>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {DAILY.map((d) => (
            <button
              key={d}
              onClick={() => setDailyGoal(d)}
              style={dailyGoal === d ? { backgroundColor: theme.accent, borderColor: theme.accent } : {}}
              className={`rounded-xl border px-2 py-2.5 text-[13px] font-semibold transition-all active:scale-95 ${
                dailyGoal === d ? 'text-white border-transparent' : 'border-gray-200 text-gray-600'
              }`}
            >
              {d}지문
            </button>
          ))}
        </div>
        <p className={label}>독해 수준</p>
        <div className="grid grid-cols-3 gap-2">
          {READING_LEVELS.map((rl) => (
            <button
              key={rl}
              onClick={() => setReadingLevel(rl)}
              style={readingLevel === rl ? { backgroundColor: theme.accent, borderColor: theme.accent } : {}}
              className={`rounded-xl border px-2 py-2.5 text-[12px] font-semibold transition-all active:scale-95 ${
                readingLevel === rl ? 'text-white border-transparent' : 'border-gray-200 text-gray-600'
              }`}
            >
              {rl}
            </button>
          ))}
        </div>
        <p className={`${label} mt-4`}>훈련 목적</p>
        <div className="space-y-2">
          {PURPOSES.map((p) => (
            <button
              key={p.id}
              onClick={() => setPurpose(p.id)}
              style={purpose === p.id ? { backgroundColor: theme.accent, borderColor: theme.accent } : {}}
              className={`w-full rounded-xl border px-3 py-2.5 text-left transition-all active:scale-[0.99] ${
                purpose === p.id ? 'text-white border-transparent' : 'border-gray-200 text-gray-600'
              }`}
            >
              <span className="text-[13px] font-semibold">{p.label}</span>
              <span className={`block text-[11px] mt-0.5 ${purpose === p.id ? 'text-white/80' : 'text-gray-400'}`}>
                {p.desc}
              </span>
            </button>
          ))}
        </div>
        <p className={`${label} mt-4`}>학교 · 학년</p>
        <div className="grid grid-cols-2 gap-2 mb-2.5">
          {LEVELS.map((lv) => (
            <button
              key={lv}
              onClick={() => { setLevel(lv); setGrade(GRADES[lv][0]); }}
              style={level === lv ? { backgroundColor: theme.accent, borderColor: theme.accent } : {}}
              className={`rounded-xl border px-2 py-2.5 text-[13px] font-semibold transition-all active:scale-95 ${
                level === lv ? 'text-white border-transparent' : 'border-gray-200 text-gray-600'
              }`}
            >
              {lv}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {GRADES[level].map((g) => (
            <button
              key={g}
              onClick={() => setGrade(g)}
              style={grade === g ? { backgroundColor: theme.accent, borderColor: theme.accent } : {}}
              className={`rounded-xl border px-2 py-2 text-[12px] font-semibold transition-all active:scale-95 ${
                grade === g ? 'text-white border-transparent' : 'border-gray-200 text-gray-600'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-extrabold text-gray-900 mb-3">펫</h2>
        <div className="flex items-center gap-3 mb-4 rounded-2xl p-3" style={{ backgroundColor: previewTheme.tint }}>
          <div className="rounded-full bg-white p-1.5">
            <PetArt petId={petId} theme={previewTheme.id} size={54} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-400 mb-1">펫 이름</p>
            <input
              value={petName}
              onChange={(e) => setPetName(e.target.value)}
              maxLength={12}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold focus:border-[var(--accent)] outline-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {PET_DEFS.map((p) => {
            const t = getTheme(p.themeId as ThemeId);
            const selected = petId === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setPetId(p.id)}
                style={selected ? { borderColor: t.accent, backgroundColor: t.tint } : {}}
                className={`rounded-xl border-2 bg-white p-1.5 flex flex-col items-center transition-all active:scale-95 ${selected ? '' : 'border-gray-100'}`}
              >
                <PetArt petId={p.id} theme={t.id} size={40} />
                <span className="text-[10px] font-semibold text-gray-600 leading-tight text-center mt-0.5">{p.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <Palette size={16} style={{ color: theme.accent }} />
          <h2 className="text-sm font-extrabold text-gray-900">테마 색상</h2>
        </div>
        <p className="text-xs text-gray-400 mb-3">펫을 고르면 색이 자동으로 바뀌지만, 직접 고를 수도 있어요.</p>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => onChangeTheme(null)}
            style={!themeOverride ? { borderColor: theme.accent, backgroundColor: theme.tint } : {}}
            className={`rounded-xl border-2 p-2.5 flex flex-col items-center gap-1.5 transition-all active:scale-95 ${!themeOverride ? '' : 'border-gray-100'}`}
          >
            <span className="flex gap-1">
              {THEMES.map((t) => (
                <span key={t.id} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.accent }} />
              ))}
            </span>
            <span className="text-[11px] font-semibold text-gray-600">펫 색상 따라가기</span>
          </button>
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => onChangeTheme(t.id)}
              style={themeOverride === t.id ? { borderColor: t.accent, backgroundColor: t.tint } : {}}
              className={`rounded-xl border-2 p-2.5 flex flex-col items-center gap-1.5 transition-all active:scale-95 ${themeOverride === t.id ? '' : 'border-gray-100'}`}
            >
              <span className="w-5 h-5 rounded-full" style={{ backgroundColor: t.accent }} />
              <span className="text-[11px] font-semibold text-gray-600">{t.name}</span>
            </button>
          ))}
        </div>
      </section>

      <button
        onClick={save}
        disabled={!dirty}
        style={dirty ? { backgroundColor: theme.accent, boxShadow: `0 8px 20px ${theme.accent}44` } : {}}
        className={`w-full rounded-2xl py-4 text-[15px] font-bold text-white transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${
          dirty ? '' : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
        }`}
      >
        <Save size={17} />
        {saved ? '저장되었어요!' : '변경 사항 저장'}
      </button>

      <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-extrabold text-gray-900 mb-1">데이터 초기화</h2>
        <p className="text-xs text-gray-400 mb-3">
          저장된 프로필, 펫, 학습 기록, 게시글이 모두 지워지고 처음 화면으로 돌아갑니다.
        </p>
        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="w-full rounded-2xl border-2 border-red-100 bg-red-50 py-3 text-sm font-bold text-red-400 transition-all active:scale-[0.98]"
          >
            모든 데이터 초기화
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => setConfirmReset(false)}
              className="flex-1 rounded-2xl border border-gray-200 py-3 text-sm font-bold text-gray-500 active:scale-[0.98] transition-transform"
            >
              취소
            </button>
            <button
              onClick={onReset}
              className="flex-1 rounded-2xl bg-red-400 py-3 text-sm font-bold text-white active:scale-[0.98] transition-transform flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={15} />
              초기화합니다
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
