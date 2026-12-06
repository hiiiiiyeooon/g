import { useMemo } from 'react';
import { ArrowRight, BookOpen, Target, Trophy } from 'lucide-react';
import type { ThemeDef } from '@/types';
import { getPet } from '@/types';
import type { PetState, Profile, SolvedRecord } from '@/types';
import type { DailyRecord } from '@/hooks/useAppState';
import { EXP_PER_LEVEL } from '@/hooks/useAppState';
import { BUILTIN_COUNT } from '@/data/passages';
import { PetArt } from '@/components/PetArt';

interface Props {
  theme: ThemeDef;
  profile: Profile;
  pet: PetState;
  daily: DailyRecord;
  solved: SolvedRecord[];
  generatedCount: number;
  onStart: () => void;
}

const PET_SPEECH: Record<'idle' | 'progress' | 'done', string[]> = {
  idle: ['오늘도 같이 읽어 볼까?', '새로운 지문이 기다려!', '조금씩, 꾸준히가 비결이야!'],
  progress: ['좋아요, 이 기세로 더!', '벌써 이만큼 읽었어!', '오늘 목표까지 조금 남았어!'],
  done: ['오늘 목표 완료! 정말 대단해!', '너 때문에 오늘도 멋진 하루!', '목표 달성! 내일도 기대된다!'],
};

export function Home({ theme, profile, pet, daily, solved, generatedCount, onStart }: Props) {
  const petDef = getPet(profile.petId);
  const percent = Math.min(100, Math.round((daily.count / profile.dailyGoal) * 100));
  const mood = daily.count === 0 ? 'idle' : percent >= 100 ? 'done' : 'progress';
  const speech = useMemo(
    () => PET_SPEECH[mood][pet.level % PET_SPEECH[mood].length],
    [mood, pet.level]
  );
  const expPct = Math.round((pet.exp / EXP_PER_LEVEL) * 100);
  const totalSolved = solved.length;

  const ringStyle = useMemo(() => {
    const angle = Math.round(360 * (percent / 100));
    return {
      background: `conic-gradient(${theme.accent} ${angle}deg, ${theme.accentSoft} ${angle}deg)`,
    };
  }, [percent, theme]);

  return (
    <div className="space-y-4 pb-4">
      <div
        className="rounded-2xl border p-4 flex items-start gap-3"
        style={{ backgroundColor: theme.tint, borderColor: theme.ring }}
      >
        <div
          className="rounded-xl p-2 shrink-0"
          style={{ backgroundColor: theme.accent }}
        >
          <Target size={18} color="#fff" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold" style={{ color: theme.accentDark }}>
            최종 목표
          </p>
          <p className="text-[15px] font-bold text-gray-900 leading-snug break-keep">
            {profile.ultimateGoal}
          </p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-gray-600 border border-gray-100">
              {profile.level} {profile.grade}
            </span>
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-gray-600 border border-gray-100">
              {profile.readingLevel}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div
            className="rounded-3xl p-2 transition-transform duration-300 active:scale-95 cursor-pointer select-none"
            style={{ backgroundColor: theme.tint }}
          >
            <PetArt petId={profile.petId} theme={theme.id} size={104} evolved={pet.level >= 5} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-extrabold text-gray-900 truncate">{profile.petName}</h2>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shrink-0"
                style={{ backgroundColor: theme.accent }}
              >
                Lv.{pet.level}
              </span>
            </div>
            <p className="text-xs text-gray-400 mb-2.5">
              {petDef.species} · {petDef.name}
              {pet.level >= 5 && ' · 성장형'}
            </p>
            <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: theme.accentSoft }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${expPct}%`, backgroundColor: theme.accent }}
              />
            </div>
            <p className="mt-1 text-[11px] font-medium text-gray-400">
              EXP {pet.exp} / {EXP_PER_LEVEL}
            </p>
          </div>
        </div>
        <div className="mt-4 rounded-2xl px-4 py-3 text-sm font-medium text-gray-700 relative"
          style={{ backgroundColor: theme.tint }}
        >
          <span className="text-[13px]">"{speech}"</span>
          <span
            className="absolute -top-1.5 left-6 w-3 h-3 rotate-45"
            style={{ backgroundColor: theme.tint }}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm flex items-center gap-5">
        <div className="relative shrink-0" style={ringStyle}>
          <div className="w-[92px] h-[92px] rounded-full flex items-center justify-center">
            <div className="w-[68px] h-[68px] rounded-full bg-white flex flex-col items-center justify-center">
              <span className="text-lg font-extrabold text-gray-900">{daily.count}</span>
              <span className="text-[10px] font-semibold text-gray-400">/ {profile.dailyGoal}지문</span>
            </div>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-gray-800">오늘의 목표</p>
          <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">
            {percent >= 100
              ? '오늘 목표를 모두 달성했어요! 보너스 EXP를 받았습니다.'
              : `${profile.dailyGoal - daily.count}지문 남았어요. 조금만 더 화이팅!`}
          </p>
          <div className="flex items-center gap-1.5 mt-2.5 text-[11px] font-semibold text-gray-500">
            <BookOpen size={13} style={{ color: theme.accent }} />
            누적 {totalSolved}지문 완료
          </div>
          <div className="mt-2 rounded-xl px-3 py-2 text-[11px] font-semibold" style={{ backgroundColor: theme.tint, color: theme.accentDark }}>
            현재 학습 가능한 지문: {BUILTIN_COUNT + generatedCount}개 + 무한 생성 가능
          </div>
        </div>
      </div>

      <button
        onClick={onStart}
        style={{ backgroundColor: theme.accent, boxShadow: `0 10px 24px ${theme.accent}44` }}
        className="w-full rounded-2xl py-4 text-white font-bold text-[15px] flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98]"
      >
        오늘의 시사·과학·비문학 훈련 시작하기
        <ArrowRight size={18} />
      </button>

      {percent >= 100 && (
        <div
          className="rounded-2xl border p-4 flex items-center gap-3 animate-fadeIn"
          style={{ backgroundColor: theme.tint, borderColor: theme.ring }}
        >
          <Trophy size={20} style={{ color: theme.accent }} />
          <p className="text-sm font-semibold text-gray-700">
            오늘의 목표 달성! <span style={{ color: theme.accentDark }}>보너스 EXP 20점</span>을 받았어요.
          </p>
        </div>
      )}
    </div>
  );
}
