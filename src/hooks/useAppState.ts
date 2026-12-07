import { useCallback, useEffect, useState } from 'react';
import type {
  BoardPost,
  NoteItem,
  Passage,
  PetState,
  Profile,
  ThemeId,
} from '@/types';
import { getPet, getTheme } from '@/types';
import { SAMPLE_POSTS } from '@/data/posts';

const PREFIX = 'dokseo';

export const storage = {
  load<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(`${PREFIX}:${key}`);
      if (raw === null) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },
  save<T>(key: string, value: T) {
    try {
      localStorage.setItem(`${PREFIX}:${key}`, JSON.stringify(value));
    } catch {
      // storage unavailable
    }
  },
  remove(key: string) {
    try {
      localStorage.removeItem(`${PREFIX}:${key}`);
    } catch {
      // ignore
    }
  },
};

export const profileKey = 'profile';
export const petKey = 'pet';
export const solvedKey = 'solved';
export const noteKey = 'note';
export const postsKey = 'posts';
export const dailyKey = 'daily';
export const likedPostsKey = 'liked-posts';
export const myRepliesKey = 'my-replies';
export const generatedKey = 'generated-passages';

export interface SolvedRecord {
  passageId: string;
  usedHint: boolean;
  wrongAttempts: number;
  solvedAt: number;
}

export interface DailyRecord {
  date: string;
  count: number;
  celebrated: boolean;
}

export const todayStr = () => new Date().toISOString().slice(0, 10);

export const EXP_PER_LEVEL = 100;

export function useAppState() {
  const [profile, setProfile] = useState<Profile | null>(() => {
    const loaded = storage.load<Profile | null>(profileKey, null);
    // Migrate profiles saved before the learning-purpose axis existed.
    return loaded && !loaded.purpose ? { ...loaded, purpose: 'csat' as const } : loaded;
  });
  const [themeOverride, setThemeOverride] = useState<ThemeId | null>(() =>
    storage.load<ThemeId | null>('theme-override', null)
  );
  const [pet, setPet] = useState<PetState>(() =>
    storage.load<PetState>(petKey, { exp: 0, level: 1 })
  );
  const [solved, setSolved] = useState<SolvedRecord[]>(() =>
    storage.load<SolvedRecord[]>(solvedKey, [])
  );
  const [notes, setNotes] = useState<NoteItem[]>(() =>
    storage.load<NoteItem[]>(noteKey, [])
  );
  const [posts, setPosts] = useState<BoardPost[]>(() => {
    const mine = storage.load<BoardPost[]>(postsKey, []);
    return [...mine, ...SAMPLE_POSTS];
  });
  const [likedPosts, setLikedPosts] = useState<string[]>(() =>
    storage.load<string[]>(likedPostsKey, [])
  );
  const [daily, setDaily] = useState<DailyRecord>(() => {
    const rec = storage.load<DailyRecord>(dailyKey, {
      date: todayStr(),
      count: 0,
      celebrated: false,
    });
    return rec.date === todayStr() ? rec : { date: todayStr(), count: 0, celebrated: false };
  });
  const [generated, setGenerated] = useState<Passage[]>(() =>
    storage.load<Passage[]>(generatedKey, [])
  );

  useEffect(() => {
    if (profile) storage.save(profileKey, profile);
  }, [profile]);
  useEffect(() => storage.save('theme-override', themeOverride), [themeOverride]);
  useEffect(() => storage.save(petKey, pet), [pet]);
  useEffect(() => storage.save(solvedKey, solved), [solved]);
  useEffect(() => storage.save(noteKey, notes), [notes]);
  useEffect(() => storage.save(dailyKey, daily), [daily]);
  useEffect(() => storage.save(likedPostsKey, likedPosts), [likedPosts]);
  useEffect(() => storage.save(generatedKey, generated), [generated]);

  const saveMyPosts = useCallback((mine: BoardPost[]) => storage.save(postsKey, mine), []);

  const themeId: ThemeId = themeOverride ?? getPet(profile?.petId ?? 'poodle').themeId as ThemeId;
  const theme = getTheme(themeId);

  const completeProfile = useCallback((p: Profile) => {
    setProfile(p);
    storage.save(profileKey, p);
  }, []);

  const addExp = useCallback((amount: number) => {
    setPet((prev) => {
      let exp = prev.exp + amount;
      let level = prev.level;
      while (exp >= EXP_PER_LEVEL && level < 10) {
        exp -= EXP_PER_LEVEL;
        level += 1;
      }
      if (level >= 10) exp = Math.min(exp, EXP_PER_LEVEL - 1);
      return { exp, level };
    });
  }, []);

  const recordSolved = useCallback(
    (passageId: string, usedHint: boolean, wrongAttempts: number, exp: number) => {
      setSolved((prev) => [
        { passageId, usedHint, wrongAttempts, solvedAt: Date.now() },
        ...prev.filter((s) => s.passageId !== passageId),
      ]);
      setDaily((prev) => {
        const base = prev.date === todayStr() ? prev : { date: todayStr(), count: 0, celebrated: false };
        return { ...base, count: base.count + 1 };
      });
      addExp(exp);
    },
    [addExp]
  );

  const markCelebrated = useCallback(() => {
    setDaily((prev) => (prev.date === todayStr() ? { ...prev, celebrated: true } : prev));
  }, []);

  const addToNote = useCallback((passageId: string) => {
    setNotes((prev) =>
      prev.some((n) => n.passageId === passageId)
        ? prev
        : [{ passageId, addedAt: Date.now() }, ...prev]
    );
  }, []);

  const addGenerated = useCallback((p: Passage) => {
    setGenerated((prev) =>
      prev.some((g) => g.id === p.id) || prev.some((g) => g.title === p.title)
        ? prev
        : [p, ...prev].slice(0, 100)
    );
  }, []);

  const removeFromNote = useCallback((passageId: string) => {
    setNotes((prev) => prev.filter((n) => n.passageId !== passageId));
  }, []);

  const addPost = useCallback(
    (post: BoardPost) => {
      setPosts((prev) => {
        const mine = [post, ...prev.filter((p) => !p.isSample)];
        saveMyPosts(mine);
        return [post, ...prev];
      });
    },
    [saveMyPosts]
  );

  const toggleLike = useCallback(
    (postId: string) => {
      setLikedPosts((prevLiked) => {
        const liked = prevLiked.includes(postId);
        const nextLiked = liked ? prevLiked.filter((id) => id !== postId) : [...prevLiked, postId];
        setPosts((prev) => {
          const next = prev.map((p) =>
            p.id === postId
              ? { ...p, likes: p.likes + (liked ? -1 : 1), likedByMe: !liked }
              : p
          );
          saveMyPosts(next.filter((p) => !p.isSample));
          return next;
        });
        return nextLiked;
      });
    },
    [saveMyPosts]
  );

  const addReply = useCallback(
    (postId: string, reply: BoardPost['replies'][number]) => {
      setPosts((prev) => {
        const next = prev.map((p) =>
          p.id === postId ? { ...p, replies: [...p.replies, reply] } : p
        );
        saveMyPosts(next.filter((p) => !p.isSample));
        return next;
      });
    },
    [saveMyPosts]
  );

  const resetAll = useCallback(() => {
    [profileKey, petKey, solvedKey, noteKey, postsKey, dailyKey, likedPostsKey, 'theme-override', generatedKey].forEach(
      (k) => storage.remove(k)
    );
    setProfile(null);
    setThemeOverride(null);
    setPet({ exp: 0, level: 1 });
    setSolved([]);
    setNotes([]);
    setPosts(SAMPLE_POSTS);
    setLikedPosts([]);
    setGenerated([]);
    setDaily({ date: todayStr(), count: 0, celebrated: false });
  }, []);

  return {
    profile,
    theme,
    themeOverride,
    setThemeOverride,
    pet,
    solved,
    notes,
    posts,
    daily,
    generated,
    completeProfile,
    addGenerated,
    recordSolved,
    markCelebrated,
    addToNote,
    removeFromNote,
    addPost,
    toggleLike,
    addReply,
    addExp,
    resetAll,
  };
}
