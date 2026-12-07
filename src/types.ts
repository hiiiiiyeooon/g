export type SchoolLevel = '초등학생' | '중학생' | '고등학생' | '대학생 / 일반인';
export type ReadingLevel = '기초 다지기' | '실전 독해' | '심화 비판적 읽기';
export type DailyGoal = 3 | 5 | 7;
export type PurposeId = 'csat' | 'insight' | 'media';

export interface PurposeDef {
  id: PurposeId;
  label: string;
  desc: string;
  categories: SubjectCategory[];
}

export const PURPOSES: PurposeDef[] = [
  {
    id: 'csat',
    label: '국어 비문학 성적 향상',
    desc: '수능형 논지 전개·추론·<보기> 적용 문항 훈련',
    categories: ['사회·경제', '법·미디어 리터러시', '과학·기술'],
  },
  {
    id: 'insight',
    label: '시사·사회 상식',
    desc: '경제·법·사회 현상의 심층 분석 지문',
    categories: ['사회·경제', '법·미디어 리터러시'],
  },
  {
    id: 'media',
    label: '가짜뉴스/미디어 판별력',
    desc: '사실 vs. 의견 구분, 논리적 오류·편향 팩트체크',
    categories: ['법·미디어 리터러시', '사회·경제'],
  },
];

export const getPurpose = (id: PurposeId): PurposeDef =>
  PURPOSES.find((p) => p.id === id) ?? PURPOSES[0];

export interface Profile {
  level: SchoolLevel;
  grade: string;
  readingLevel: ReadingLevel;
  purpose: PurposeId;
  dailyGoal: DailyGoal;
  ultimateGoal: string;
  petId: string;
  petName: string;
  createdAt: number;
}

export type PetCategory = '강아지' | '고양이' | '작은 동물' | '식물';

export interface PetDef {
  id: string;
  name: string;
  species: PetCategory;
  themeId: string;
}

export type ThemeId =
  | 'pink'
  | 'mint'
  | 'cream'
  | 'lavender'
  | 'peach'
  | 'sky';

export interface ThemeDef {
  id: ThemeId;
  name: string;
  accent: string;
  accentDark: string;
  accentSoft: string;
  tint: string;
  ring: string;
}

export const THEMES: ThemeDef[] = [
  { id: 'pink', name: '파스텔 핑크', accent: '#FF85A1', accentDark: '#E56A88', accentSoft: '#FFD9E2', tint: '#FFF5F7', ring: '#FFC2D1' },
  { id: 'mint', name: '민트 그린', accent: '#4ECB8D', accentDark: '#38AE73', accentSoft: '#CFF5E3', tint: '#F2FBF7', ring: '#A9E8C9' },
  { id: 'cream', name: '웜 크림 옐로', accent: '#EFA94A', accentDark: '#D08A2E', accentSoft: '#FCE8CC', tint: '#FFFBF3', ring: '#F6D5A4' },
  { id: 'lavender', name: '라벤더', accent: '#9D8DF1', accentDark: '#7F6EDE', accentSoft: '#E5DFFB', tint: '#F8F6FF', ring: '#CFC5F7' },
  { id: 'peach', name: '피치', accent: '#FF9B76', accentDark: '#EE7F57', accentSoft: '#FFE1D4', tint: '#FFF8F4', ring: '#FFC9B3' },
  { id: 'sky', name: '스카이 파스텔', accent: '#5FB4E8', accentDark: '#4198CE', accentSoft: '#D3ECFA', tint: '#F4FAFE', ring: '#B0DCF4' },
];

export const getTheme = (id: ThemeId): ThemeDef =>
  THEMES.find((t) => t.id === id) ?? THEMES[0];

export interface PetState {
  exp: number;
  level: number;
}

export type SubjectCategory = '사회·경제' | '법·미디어 리터러시' | '과학·기술';

export interface Question {
  text: string;
  options: string[];
  answerIndex: number;
  hint1: string;
  hint2: string;
  kind: '이해' | '추론' | '어휘' | '논리' | '보기';
}

export interface Passage {
  id: string;
  category: SubjectCategory;
  title: string;
  subjectLabel: string;
  difficulty: ReadingLevel;
  passage: string;
  questions: Question[];
  summary: string;
  vocab: { word: string; meaning: string }[];
  source?: 'builtin' | 'wikipedia';
}

export interface SolvedRecord {
  passageId: string;
  usedHint: boolean;
  wrongAttempts: number;
  solvedAt: number;
}

export interface NoteItem {
  passageId: string;
  addedAt: number;
}

export interface BoardReply {
  id: string;
  authorName: string;
  authorGrade: string;
  petId: string;
  content: string;
  createdAt: number;
}

export interface BoardPost {
  id: string;
  category: '독해/공부 고민' | '사회·과학 탐구' | '진로/응원';
  title: string;
  content: string;
  authorName: string;
  authorGrade: string;
  petId: string;
  likes: number;
  likedByMe: boolean;
  replies: BoardReply[];
  createdAt: number;
  isSample?: boolean;
}

export const PET_DEFS: PetDef[] = [
  { id: 'poodle', name: '푸들', species: '강아지', themeId: 'pink' },
  { id: 'golden', name: '골든 리트리버', species: '강아지', themeId: 'cream' },
  { id: 'shiba', name: '시바견', species: '강아지', themeId: 'peach' },
  { id: 'cheese-cat', name: '치즈 태비 고양이', species: '고양이', themeId: 'cream' },
  { id: 'russian-blue', name: '러시안 블루', species: '고양이', themeId: 'sky' },
  { id: 'calico', name: '삼색 고양이', species: '고양이', themeId: 'peach' },
  { id: 'frog', name: '초록 개구리', species: '작은 동물', themeId: 'mint' },
  { id: 'rabbit', name: '복슬 토끼', species: '작은 동물', themeId: 'lavender' },
  { id: 'chick', name: '병아리 & 닭', species: '작은 동물', themeId: 'cream' },
  { id: 'duck', name: '아기 오리', species: '작은 동물', themeId: 'sky' },
  { id: 'tulip', name: '핑크 튤립 꽃', species: '식물', themeId: 'pink' },
  { id: 'sunflower', name: '해바라기 새싹', species: '식물', themeId: 'cream' },
];

export const getPet = (id: string): PetDef =>
  PET_DEFS.find((p) => p.id === id) ?? PET_DEFS[0];
