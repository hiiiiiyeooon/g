# Project memory

## Product intent & audience

- Korean-language reading/learning app for children, combining reading comprehension practice with a friendly pet-based motivational system.
- Core features: onboarding survey (12 pet choices), home dashboard with goal banner + pet card, 10 fact-checked Korean reading passages with a two-step hint system, a worry-sharing board (posts + comments with sample data), a vocabulary/incorrect-answer notebook, and settings with theme switching.
- All user progress persists in the browser (localStorage) across sessions.

## Brand personality & voice

- Encouraging, child-friendly, warm tone.
- UI text in Korean; reading passages cover topics like children's rights (UN Convention on the Rights of the Child).

## Visual design & UX direction

- Theme switching supported (at least light/dark) via settings.
- Dashboard layout: goal banner + pet card as primary home elements.
- Two-step hint pattern for passages: first hint nudges attention to a phrase; second hint gives more direct comparison guidance.
- Uses `lucide-react` for icons, Tailwind CSS for styling, `@/` path alias for imports.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind CSS.
- Central app state managed via `src/hooks/useAppState.ts`.
- Passage data centralized in `src/data/passages.ts`.
- **Korean hint strings in TS files must escape single quotes inside single-quoted strings** (e.g. `'~만 보지 않고'` breaks the string literal). This caused a production build failure; all such instances were fixed. Prefer double-quoted strings or template literals for Korean text containing single quotes/apostrophes.
- Type imports must come from the correct module — mismatched type imports were fixed to pass `tsc`.
- No extra UI/icon packages beyond `lucide-react` unless explicitly requested.

## Open questions & assumptions

- Exact theme system implementation (Tailwind class strategy vs. CSS variables) not yet confirmed from code.
- Full component list and file structure not fully mapped; inferred from feature descriptions.
- Deployment target is unknown; only that a production build (`vite build`) is used.