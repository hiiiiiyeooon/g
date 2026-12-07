import { useEffect, useMemo, useState } from 'react';
import { BookOpen, HeartHandshake, Home as HomeIcon, Notebook, Settings as SettingsIcon } from 'lucide-react';
import type { ThemeId } from '@/types';
import { getPet } from '@/types';
import { useAppState } from '@/hooks/useAppState';
import { Onboarding } from '@/components/Onboarding';
import { Home } from '@/components/Home';
import { Reading } from '@/components/Reading';
import { Board } from '@/components/Board';
import { Notes } from '@/components/Notes';
import { Settings } from '@/components/Settings';
import { PetArt } from '@/components/PetArt';

type Tab = 'home' | 'notes' | 'board' | 'settings';
type View = { screen: 'tabs'; tab: Tab } | { screen: 'reading' };

const DAILY_BONUS_EXP = 20;

export default function App() {
  const state = useAppState();
  const [view, setView] = useState<View>({ screen: 'tabs', tab: 'home' });
  const [toastVisible, setToastVisible] = useState(true);
  const [lastDailyCount, setLastDailyCount] = useState(0);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', state.theme.accent);
    document.body.style.backgroundColor = state.theme.tint;
  }, [state.theme]);

  useEffect(() => {
    const { daily, profile, markCelebrated, addExp } = state;
    if (!profile) return;
    if (daily.count >= profile.dailyGoal && !daily.celebrated) {
      markCelebrated();
      addExp(DAILY_BONUS_EXP);
    }
    if (daily.count !== lastDailyCount) setLastDailyCount(daily.count);
  }, [state, lastDailyCount]);

  const { profile, theme } = state;

  const showCelebration = useMemo(() => {
    if (!profile) return false;
    return state.daily.count >= profile.dailyGoal;
  }, [profile, state.daily.count]);

  // Auto-dismiss the celebration toast 2s after it appears, with a fade-out.
  useEffect(() => {
    if (!showCelebration) {
      setToastVisible(true);
      return;
    }
    const timer = setTimeout(() => setToastVisible(false), 2000);
    return () => clearTimeout(timer);
  }, [showCelebration]);

  if (!profile) {
    return <Onboarding theme={theme} onComplete={state.completeProfile} />;
  }

  const tab: Tab = view.screen === 'reading' ? 'home' : view.tab;

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: '홈', icon: <HomeIcon size={20} /> },
    { id: 'notes', label: '오답·어휘 노트', icon: <Notebook size={20} /> },
    { id: 'board', label: '고민 나눔', icon: <HeartHandshake size={20} /> },
    { id: 'settings', label: '내 설정', icon: <SettingsIcon size={20} /> },
  ];

  return (
    <div className="min-h-screen flex justify-center" style={{ backgroundColor: theme.tint }}>
      <div className="w-full max-w-[480px] bg-white min-h-screen shadow-[0_0_40px_rgba(0,0,0,0.04)] relative">
        <main className="px-5 pt-6 pb-28">
          {view.screen === 'reading' ? (
            <Reading
              theme={theme}
              profile={profile}
              solvedIds={state.solved.map((s) => s.passageId)}
              generated={state.generated}
              onSolved={(pid, usedHint, wrong) => {
                state.recordSolved(pid, usedHint, wrong, usedHint || wrong > 0 ? 10 : 20);
              }}
              onSaveToNote={state.addToNote}
              onGenerated={state.addGenerated}
              onBack={() => setView({ screen: 'tabs', tab: 'home' })}
            />
          ) : view.tab === 'home' ? (
            <Home
              theme={theme}
              profile={profile}
              pet={state.pet}
              daily={state.daily}
              solved={state.solved}
              generatedCount={state.generated.length}
              onStart={() => setView({ screen: 'reading' })}
            />
          ) : view.tab === 'notes' ? (
            <Notes theme={theme} notes={state.notes} solved={state.solved} onRemove={state.removeFromNote} />
          ) : view.tab === 'board' ? (
            <Board
              theme={theme}
              profile={profile}
              posts={state.posts}
              onAddPost={state.addPost}
              onToggleLike={state.toggleLike}
              onAddReply={state.addReply}
            />
          ) : (
            <Settings
              theme={theme}
              profile={profile}
              themeOverride={state.themeOverride}
              onChangeTheme={state.setThemeOverride}
              onUpdateProfile={state.completeProfile}
              onReset={state.resetAll}
            />
          )}
        </main>

        {showCelebration && (
          <div
            className={`pointer-events-none fixed inset-0 z-40 flex items-start justify-center pt-20 px-6 transition-opacity duration-500 ${
              toastVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div
              className="rounded-2xl px-5 py-3.5 shadow-lg flex items-center gap-2.5 animate-slideDown"
              style={{ backgroundColor: theme.accent }}
            >
              <div className="rounded-full bg-white/25 p-1">
                <PetArt petId={getPet(profile.petId).id} theme={theme.id} size={30} />
              </div>
              <p className="text-white text-sm font-bold">
                오늘의 목표 달성! +{DAILY_BONUS_EXP} EXP
              </p>
            </div>
          </div>
        )}

        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white/95 backdrop-blur border-t border-gray-100 z-30">
          <div className="grid grid-cols-4">
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setView({ screen: 'tabs', tab: t.id })}
                  className="flex flex-col items-center gap-0.5 py-2.5 transition-colors"
                  style={{ color: active ? theme.accent : '#B4AEB2' }}
                >
                  <span className={`transition-transform duration-200 ${active ? 'scale-110' : ''}`}>{t.icon}</span>
                  <span className="text-[10px] font-semibold">{t.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
