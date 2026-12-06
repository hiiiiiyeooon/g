# Project memory

## Product intent & audience

- Korean-language reading/learning app for children, combining reading comprehension practice with a friendly pet-based motivational system.
- Core features: onboarding survey (12 pet choices), home dashboard with goal banner + pet card, Korean reading passages (30 built-in, fact-checked, topics like children's rights) with sequential 3-question flow and a two-step hint system, a worry-sharing board (posts + comments with sample data), a vocabulary/incorrect-answer notebook, settings with theme switching.
- Study tab separates passages into 미완료 / 수행 완료 sub-tabs with counts.
- Lightweight live passage generator (`src/utils/academicGenerator.ts`) pulls from free Korean Wikipedia (`origin=*`) and OpenAlex academic APIs, tailored to the user's grade and level. Home shows "현재 학습 가능한 지문: 30개 + 무한 생성 가능" counting generated passages.
- All user progress persists in the browser (localStorage) across sessions.

## Brand personality & voice

- Encouraging, child-friendly, warm tone; UI text in Korean.

## Visual design & UX direction

- Theme switching supported (at least light/dark) via settings.
- Dashboard layout: goal banner + pet card as primary home elements.
- Two-step hint pattern: first hint nudges attention to a phrase; second gives more direct comparison guidance.
- Uses `lucide-react` for icons, Tailwind CSS for styling, `@/` path alias for imports.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind CSS.
- Central app state via `src/hooks/useAppState.ts`; passages data in `src/data/passages.ts`; reading UI in `src/components/Reading.tsx`.
- Generated passages are persisted via `addGenerated` (dedupes, caps at latest 100); `removeFromNote` handles notebook deletions.
- **Korean hint strings in TS files must escape single quotes inside single-quoted strings** (e.g. `'~만 보지 않고'` breaks the string literal; caused a production build failure). Prefer double-quoted strings or template literals for Korean text containing apostrophes.
- Type imports must come from the correct module (`CommunityPost` type had a typo; daily-goal data type mismatch) — mismatches fail `tsc`.
- No extra UI/icon packages beyond `lucide-react` unless explicitly requested.
- External APIs chosen are free/no-key (Wikipedia `origin=*`, OpenAlex).

## Open questions & assumptions

- Exact theme system implementation (Tailwind class strategy vs. CSS variables) not yet confirmed from code.
- Full component/file structure not fully mapped; inferred from feature descriptions.
- Deployment target unknown; only that a production build (`vite build`) is used.
- Assumed Wikipedia/OpenAlex content quality controls for generated passages are minimal; filtering/rating of generated content is unresolved.