import { useMemo, useState } from 'react';
import { Heart, MessageCircle, PenLine, X } from 'lucide-react';
import type { BoardPost, ThemeDef } from '@/types';
import { getPet } from '@/types';
import type { Profile } from '@/types';
import { PetArt } from '@/components/PetArt';

interface Props {
  theme: ThemeDef;
  profile: Profile;
  posts: BoardPost[];
  onAddPost: (post: BoardPost) => void;
  onToggleLike: (postId: string) => void;
  onAddReply: (postId: string, reply: BoardPost['replies'][number]) => void;
}

const CATEGORIES: BoardPost['category'][] = ['독해/공부 고민', '사회·과학 탐구', '진로/응원'];

export function Board({ theme, profile, posts, onAddPost, onToggleLike, onAddReply }: Props) {
  const [category, setCategory] = useState<BoardPost['category'] | '전체'>('전체');
  const [showWrite, setShowWrite] = useState(false);
  const [wCategory, setWCategory] = useState<BoardPost['category']>('독해/공부 고민');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [openPostId, setOpenPostId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const list = useMemo(
    () =>
      [...posts]
        .filter((p) => category === '전체' || p.category === category)
        .sort((a, b) => b.createdAt - a.createdAt),
    [posts, category]
  );

  const openPost = openPostId ? posts.find((p) => p.id === openPostId) ?? null : null;

  const submit = () => {
    if (!title.trim() || !content.trim()) return;
    onAddPost({
      id: `my-${Date.now()}`,
      category: wCategory,
      title: title.trim(),
      content: content.trim(),
      authorName: profile.petName,
      authorGrade: `${profile.level} ${profile.grade}`,
      petId: profile.petId,
      likes: 0,
      likedByMe: false,
      replies: [],
      createdAt: Date.now(),
    });
    setTitle('');
    setContent('');
    setShowWrite(false);
  };

  const submitReply = () => {
    if (!openPost || !replyText.trim()) return;
    onAddReply(openPost.id, {
      id: `r-${Date.now()}`,
      authorName: profile.petName,
      authorGrade: `${profile.level} ${profile.grade}`,
      petId: profile.petId,
      content: replyText.trim(),
      createdAt: Date.now(),
    });
    setReplyText('');
  };

  const timeAgo = (ts: number) => {
    const diff = Date.now() - ts;
    const m = Math.floor(diff / 60000);
    if (m < 1) return '방금 전';
    if (m < 60) return `${m}분 전`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}시간 전`;
    return `${Math.floor(h / 24)}일 전`;
  };

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900">고민 나눔 게시판</h1>
          <p className="text-xs text-gray-400 mt-0.5">함께 읽고, 함께 견디는 공부 이야기</p>
        </div>
        <button
          onClick={() => setShowWrite(true)}
          className="rounded-2xl px-4 py-2.5 text-white text-[13px] font-bold flex items-center gap-1.5 transition-all active:scale-95"
          style={{ backgroundColor: theme.accent, boxShadow: `0 6px 16px ${theme.accent}44` }}
        >
          <PenLine size={15} />
          글쓰기
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
        {(['전체', ...CATEGORIES] as const).map((c) => (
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
        {list.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center">
            <p className="text-sm text-gray-400">아직 글이 없어요. 첫 번째 이야기를 남겨보세요!</p>
          </div>
        )}
        {list.map((post) => {
          const pet = getPet(post.petId);
          const isExpanded = expanded === post.id;
          return (
            <div key={post.id} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2.5 mb-2.5">
                <div className="rounded-full p-1" style={{ backgroundColor: theme.tint }}>
                  <PetArt petId={post.petId} theme={theme.id} size={30} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-bold text-gray-800 truncate">{post.authorName}</p>
                  <p className="text-[11px] text-gray-400">{post.authorGrade} · {timeAgo(post.createdAt)}</p>
                </div>
                <span
                  className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold"
                  style={{ backgroundColor: theme.accentSoft, color: theme.accentDark }}
                >
                  {post.category}
                </span>
              </div>
              <button
                onClick={() => setExpanded(isExpanded ? null : post.id)}
                className="w-full text-left"
              >
                <p className="text-[15px] font-bold text-gray-900">{post.title}</p>
                <p className={`text-[13px] text-gray-600 mt-1 leading-relaxed ${isExpanded ? '' : 'line-clamp-2'}`}>
                  {post.content}
                </p>
              </button>
              <div className="flex items-center gap-4 mt-3">
                <button
                  onClick={() => onToggleLike(post.id)}
                  className="flex items-center gap-1.5 text-[13px] font-semibold transition-transform active:scale-110"
                  style={{ color: post.likedByMe ? '#F25C7C' : '#9A9398' }}
                >
                  <Heart size={16} fill={post.likedByMe ? '#F25C7C' : 'none'} />
                  공감 {post.likes}
                </button>
                <button
                  onClick={() => setOpenPostId(post.id)}
                  className="flex items-center gap-1.5 text-[13px] font-semibold text-gray-400"
                >
                  <MessageCircle size={16} />
                  댓글 {post.replies.length}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {showWrite && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 animate-fadeIn">
          <div className="w-full max-w-[480px] rounded-t-3xl bg-white p-5 pb-8 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-gray-900">글쓰기</h2>
              <button onClick={() => setShowWrite(false)} className="p-2 text-gray-400" aria-label="닫기">
                <X size={20} />
              </button>
            </div>
            <div className="flex items-center gap-2.5 mb-4 rounded-2xl p-3" style={{ backgroundColor: theme.tint }}>
              <div className="rounded-full bg-white p-1">
                <PetArt petId={profile.petId} theme={theme.id} size={34} />
              </div>
              <div>
                <p className="text-[13px] font-bold text-gray-800">{profile.petName}</p>
                <p className="text-[11px] text-gray-400">{profile.level} {profile.grade}</p>
              </div>
            </div>
            <p className="text-xs font-semibold text-gray-500 mb-2">카테고리</p>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setWCategory(c)}
                  style={c === wCategory ? { backgroundColor: theme.accent, borderColor: theme.accent } : {}}
                  className={`rounded-xl border px-2 py-2 text-[12px] font-semibold transition-all active:scale-95 ${
                    c === wCategory ? 'text-white border-transparent' : 'border-gray-200 bg-white text-gray-600'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={40}
              placeholder="제목을 입력하세요"
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm font-semibold mb-2.5 focus:border-[var(--accent)] outline-none"
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={600}
              rows={5}
              placeholder="고민이나 이야기를 자유롭게 나눠보세요. 따뜻한 공간이 되도록 서로 존중해 주세요."
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm resize-none focus:border-[var(--accent)] outline-none"
            />
            <button
              onClick={submit}
              disabled={!title.trim() || !content.trim()}
              className={`w-full rounded-2xl py-3.5 text-sm font-bold mt-3 transition-all active:scale-[0.98] ${
                title.trim() && content.trim() ? 'text-white' : 'bg-gray-100 text-gray-300 cursor-not-allowed'
              }`}
              style={title.trim() && content.trim() ? { backgroundColor: theme.accent } : {}}
            >
              올리기
            </button>
          </div>
        </div>
      )}

      {openPost && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 animate-fadeIn">
          <div className="w-full max-w-[480px] rounded-t-3xl bg-white p-5 pb-8 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <span
                className="rounded-full px-2.5 py-1 text-[11px] font-bold"
                style={{ backgroundColor: theme.accentSoft, color: theme.accentDark }}
              >
                {openPost.category}
              </span>
              <button onClick={() => setOpenPostId(null)} className="p-2 text-gray-400" aria-label="닫기">
                <X size={20} />
              </button>
            </div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="rounded-full p-1" style={{ backgroundColor: theme.tint }}>
                <PetArt petId={openPost.petId} theme={theme.id} size={34} />
              </div>
              <div>
                <p className="text-[13px] font-bold text-gray-800">{openPost.authorName}</p>
                <p className="text-[11px] text-gray-400">{openPost.authorGrade} · {timeAgo(openPost.createdAt)}</p>
              </div>
            </div>
            <h2 className="text-lg font-extrabold text-gray-900">{openPost.title}</h2>
            <p className="text-[14px] text-gray-700 mt-2 leading-relaxed whitespace-pre-line">{openPost.content}</p>
            <button
              onClick={() => onToggleLike(openPost.id)}
              className="mt-4 flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-bold transition-transform active:scale-105"
              style={{
                borderColor: openPost.likedByMe ? '#F25C7C' : '#E5E2E4',
                color: openPost.likedByMe ? '#F25C7C' : '#6B656A',
              }}
            >
              <Heart size={16} fill={openPost.likedByMe ? '#F25C7C' : 'none'} />
              공감 {openPost.likes}
            </button>

            <div className="mt-5 border-t border-gray-100 pt-4">
              <p className="text-[13px] font-bold text-gray-800 mb-3">
                댓글 {openPost.replies.length}
              </p>
              <div className="space-y-3">
                {openPost.replies.length === 0 && (
                  <p className="text-[13px] text-gray-400">첫 댓글의 주인공이 되어주세요!</p>
                )}
                {openPost.replies.map((r) => (
                  <div key={r.id} className="rounded-2xl bg-gray-50 px-3.5 py-3">
                    <div className="flex items-center gap-2 mb-1">
                      <PetArt petId={r.petId} theme={theme.id} size={22} />
                      <p className="text-[12px] font-bold text-gray-700">{r.authorName}</p>
                      <p className="text-[11px] text-gray-400">{r.authorGrade}</p>
                      <p className="text-[11px] text-gray-300 ml-auto">{timeAgo(r.createdAt)}</p>
                    </div>
                    <p className="text-[13px] text-gray-600 leading-relaxed">{r.content}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 mt-4">
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && submitReply()}
                  maxLength={200}
                  placeholder="따뜻한 응원을 남겨주세요"
                  className="flex-1 rounded-2xl border border-gray-200 px-4 py-3 text-sm focus:border-[var(--accent)] outline-none"
                />
                <button
                  onClick={submitReply}
                  disabled={!replyText.trim()}
                  className={`rounded-2xl px-5 text-sm font-bold transition-all active:scale-95 ${
                    replyText.trim() ? 'text-white' : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                  }`}
                  style={replyText.trim() ? { backgroundColor: theme.accent } : {}}
                >
                  등록
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
