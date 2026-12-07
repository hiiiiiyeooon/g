# Project memory

## Product intent & audience

- Korean-language reading/learning app for children, combining reading comprehension practice with a friendly pet-based motivational system.
- Core features: onboarding survey (12 pet choices), home dashboard with goal banner + pet card, Korean reading passages (30 built-in, fact-checked, e.g. children's rights) with sequential 3-question flow and a two-step hint system, a worry-sharing board (posts + comments with sample data), a vocabulary/incorrect-answer notebook, settings with theme switching.
- Study tab separates passages into 미완료 / 수행 완료 sub-tabs with counts; built-in passages matching the user's learning purpose are sorted to the top.
- Lightweight live passage generator (`src/utils/academicGenerator.ts`) pulls from free Korean Wikipedia (`origin=*`) and OpenAlex academic APIs. Personalization is on three axes: grade/age × level (length/depth — 중학생 ~550 chars guided; 고등학생·일반인 + 심화 ~850–1,000 char 수능 비문학 with `<보기>` application questions) and purpose (topic domain/question style: 성적 향상 → 수능 추론·<보기>; 시사·사회 → 경제·법·사회 현상 분석; 미디어 판별력 → 사실 vs. 의견·편향성·논리 오류 팩트체크).
- Purpose chosen at onboarding, editable in 내 설정; existing profiles migrated with default purpose (성적 향상).
- Answer positions for all 4-choice questions (built-in and generated) are deterministically rotated per question order so correct answers spread evenly across 1–4; rotation applied at question load. Hints describe answers by content, never by position, so rotation can't leak.
- Home shows "현재 학습 가능한 지문: 30개 + 무한 생성 가능".
- All user progress persists in the browser (localStorage) across sessions.

## Brand personality & voice

- Encouraging, child-friendly, warm tone; UI text in Korean.

## Visual design & UX direction

- Theme switching supported (at least light/dark) via settings.
- Dashboard layout: goal banner + pet card as primary home elements.
- Daily goal completion toast ("오늘의 목표 달성!") auto-fades after exactly 2 seconds rather than persisting.
- Two-step hint pattern: first hint nudges attention to a phrase; second gives more direct comparison guidance.
- Uses `lucide-react` for icons, Tailwind CSS for styling, `@/` path alias for imports.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind CSS.
- Central app state via `src/hooks/useAppState.ts`; passages data in `src/data/passages.ts`; reading UI in `src/components/Reading.tsx` (has had `.map()` crash risks — lists defensively guarded).
- Generated passages persisted via `addGenerated` (dedupes, caps at latest 100); `removeFromNote` handles notebook deletions.
- Answer shuffling is deterministic (based on question order), not random, for reproducibility.
- **Korean hint strings in TS files must escape single quotes inside single-quoted strings** (e.g. `'~만 보지 않고'` breaks the literal; caused a production build failure). Prefer double-quoted strings or template literals for Korean text containing apostrophes.
- Type imports must come from the correct module (`CommunityPost` type typo, daily-goal data type mismatch historically failed `tsc`).
- No extra UI/icon packages beyond `lucide-react` unless explicitly requested.
- External APIs chosen are free/no-key (Wikipedia `origin=*`, OpenAlex).

## Open questions & assumptions

- Exact theme system implementation (Tailwind class strategy vs. CSS variables) not yet confirmed from code.
- Full component/file structure not fully mapped; inferred from feature descriptions.
- Deployment target unknown; only that a production build (`vite build`) is used.
- Filtering/rating quality controls for generated (Wikipedia/OpenAlex) content remain unresolved.