import { Trash2, X } from 'lucide-react';
import type { ThemeDef } from '@/types';
import { getPet } from '@/types';
import type { NoteItem, SolvedRecord } from '@/types';
import { PASSAGES } from '@/data/passages';
import { PetArt } from '@/components/PetArt';

interface Props {
  theme: ThemeDef;
  notes: NoteItem[];
  solved: SolvedRecord[];
  onRemove: (passageId: string) => void;
}

export function Notes({ theme, notes, solved, onRemove }: Props) {
  const items = notes.map((n) => {
    const passage = PASSAGES.find((p) => p.id === n.passageId);
    const record = solved.find((s) => s.passageId === n.passageId);
    return { note: n, passage, record };
  }).filter((it) => it.passage);

  return (
    <div className="space-y-4 pb-4">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900">오답·어휘 노트</h1>
        <p className="text-xs text-gray-400 mt-0.5">
          힌트를 받았거나 틀렸던 지문의 핵심 어휘를 모아 복습하세요
        </p>
      </div>

      {items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center">
          <div className="flex justify-center mb-3">
            <PetArt petId="chick" theme={theme.id} size={72} />
          </div>
          <p className="text-sm font-bold text-gray-700">아직 저장된 노트가 없어요</p>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed">
            독해 훈련에서 막히는 순간이 생기면<br />핵심 요약과 어휘가 자동으로 기록됩니다.
          </p>
        </div>
      )}

      {items.map(({ note, passage, record }) => (
        <div key={note.passageId} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span
                className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold mb-1.5"
                style={{ backgroundColor: theme.accentSoft, color: theme.accentDark }}
              >
                {passage!.category} · {passage!.subjectLabel}
              </span>
              <p className="text-[15px] font-bold text-gray-900 leading-snug">{passage!.title}</p>
              {record && (
                <p className="text-[11px] text-gray-400 mt-1">
                  {record.usedHint ? '힌트 1번 받고 해결' : '틀린 뒤 다시 도전해서 해결'} · 시도 {record.wrongAttempts}회
                </p>
              )}
            </div>
            <button
              onClick={() => onRemove(note.passageId)}
              className="shrink-0 rounded-xl border border-gray-100 p-2 text-gray-300 hover:text-red-400 hover:border-red-100 transition-colors active:scale-90"
              aria-label="노트에서 삭제"
            >
              <Trash2 size={15} />
            </button>
          </div>

          <div className="mt-3 rounded-xl px-3.5 py-3" style={{ backgroundColor: theme.tint }}>
            <p className="text-[12px] font-bold mb-1" style={{ color: theme.accentDark }}>핵심 요약</p>
            <p className="text-[13px] text-gray-700 leading-relaxed">{passage!.summary}</p>
          </div>

          <div className="mt-2.5 space-y-1.5">
            {passage!.vocab.map((v) => (
              <div key={v.word} className="rounded-xl bg-gray-50 px-3.5 py-2.5 flex items-baseline gap-2.5">
                <p className="text-[13px] font-bold text-gray-800 shrink-0">{v.word}</p>
                <p className="text-[12px] text-gray-500">{v.meaning}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
